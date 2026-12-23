const mongoose = require('mongoose');
const crypto = require('crypto');
const Booking = require('../models/Booking');
const Event = require('../models/Event');
const asyncHandler = require('../utils/asyncHandler');

const validId = (id) => mongoose.Types.ObjectId.isValid(id);
const generateTicketCode = () => `TP-${crypto.randomBytes(6).toString('hex').toUpperCase()}`;

exports.createBooking = asyncHandler(async (req, res) => {
  const { items } = req.body;
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ success: false, message: 'Items are required' });
  }

  const merged = new Map();
  for (const item of items) {
    if (!item || !item.eventId) {
      return res.status(400).json({ success: false, message: 'Every item requires eventId' });
    }
    if (!validId(item.eventId)) {
      return res.status(400).json({ success: false, message: 'Invalid ID format' });
    }
    if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
      return res.status(400).json({ success: false, message: 'Quantity must be a positive integer' });
    }
    const key = item.eventId.toString();
    merged.set(key, (merged.get(key) || 0) + item.quantity);
  }

  const resolved = [];
  for (const [eventId, quantity] of merged.entries()) {
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ success: false, message: `Event ${eventId} not found` });
    }
    if (event.availableSeats < quantity) {
      return res.status(400).json({
        success: false,
        message: `Only ${event.availableSeats} seats remaining for ${event.title}`
      });
    }
    resolved.push({ event, quantity });
  }

  const bookingItems = resolved.map(({ event, quantity }) => ({
    event: event._id,
    quantity,
    price: event.price
  }));
  const total = bookingItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const decremented = [];
  for (const entry of resolved) {
    const updated = await Event.findOneAndUpdate(
      { _id: entry.event._id, availableSeats: { $gte: entry.quantity } },
      { $inc: { availableSeats: -entry.quantity } },
      { returnDocument: 'after' }
    );
    if (!updated) {
      for (const reversed of decremented) {
        await Event.findByIdAndUpdate(reversed.eventId, { $inc: { availableSeats: reversed.quantity } });
      }
      return res.status(400).json({ success: false, message: `Insufficient seats for ${entry.event.title}` });
    }
    decremented.push({ eventId: entry.event._id, quantity: entry.quantity });
  }

  let booking;
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      booking = await Booking.create({
        user: req.user._id,
        items: bookingItems,
        total,
        status: 'confirmed',
        ticketCode: generateTicketCode()
      });
      break;
    } catch (error) {
      if (error.code !== 11000) {
        for (const reversed of decremented) {
          await Event.findByIdAndUpdate(reversed.eventId, { $inc: { availableSeats: reversed.quantity } });
        }
        throw error;
      }
    }
  }
  if (!booking) {
    for (const reversed of decremented) {
      await Event.findByIdAndUpdate(reversed.eventId, { $inc: { availableSeats: reversed.quantity } });
    }
    return res.status(500).json({ success: false, message: 'Unable to generate unique ticket code' });
  }

  const populated = await Booking.findById(booking._id)
    .populate('items.event', 'title city venue eventDate poster price');
  res.status(201).json({ success: true, data: populated, message: 'Booking confirmed' });
});

exports.getMyBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ user: req.user._id })
    .populate('items.event', 'title city venue eventDate poster')
    .sort({ createdAt: -1 });
  res.status(200).json({ success: true, data: bookings });
});

exports.getBooking = asyncHandler(async (req, res) => {
  if (!validId(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Invalid ID format' });
  }
  const booking = await Booking.findById(req.params.id)
    .populate('items.event', 'title city venue eventDate poster price');
  if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
  if (req.user.role !== 'admin' && booking.user.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'Forbidden: you cannot view this booking' });
  }
  res.status(200).json({ success: true, data: booking });
});

exports.cancelBooking = asyncHandler(async (req, res) => {
  if (!validId(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Invalid ID format' });
  }
  const booking = await Booking.findById(req.params.id);
  if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
  if (req.user.role !== 'admin' && booking.user.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'Forbidden: you cannot cancel this booking' });
  }
  if (booking.status === 'cancelled') {
    return res.status(400).json({ success: false, message: 'Booking is already cancelled' });
  }
  if (booking.status === 'checked_in') {
    return res.status(400).json({ success: false, message: 'Booking cannot be cancelled' });
  }

  booking.status = 'cancelled';
  await booking.save();
  for (const item of booking.items) {
    const event = await Event.findById(item.event);
    if (event) {
      event.availableSeats = Math.min(event.totalSeats, event.availableSeats + item.quantity);
      await event.save();
    }
  }

  const populated = await Booking.findById(booking._id)
    .populate('items.event', 'title city venue eventDate poster price');
  res.status(200).json({ success: true, data: populated, message: 'Booking cancelled' });
});

exports.getAllBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({})
    .populate('user', 'name email role')
    .populate('items.event', 'title eventDate')
    .sort({ createdAt: -1 });
  res.status(200).json({ success: true, data: bookings });
});

exports.getBookingByCode = asyncHandler(async (req, res) => {
  const booking = await Booking.findOne({
    ticketCode: { $regex: `^${req.params.ticketCode.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' }
  }).populate('items.event', 'title city venue eventDate poster price');
  if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
  if (req.user.role !== 'admin' && booking.user.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'Forbidden: you cannot view this booking' });
  }
  res.status(200).json({ success: true, data: booking });
});

exports.getBookingStats = asyncHandler(async (req, res) => {
  const [statusCounts, totals, topEvents] = await Promise.all([
    Booking.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]),
    Booking.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $unwind: '$items' },
      { $group: {
        _id: null,
        totalTicketsSold: { $sum: '$items.quantity' },
        totalRevenue: { $sum: { $multiply: ['$items.quantity', '$items.price'] } }
      } }
    ]),
    Booking.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $unwind: '$items' },
      { $group: { _id: '$items.event', ticketsSold: { $sum: '$items.quantity' }, revenue: { $sum: { $multiply: ['$items.quantity', '$items.price'] } } } },
      { $sort: { ticketsSold: -1 } },
      { $limit: 5 },
      { $lookup: { from: 'events', localField: '_id', foreignField: '_id', as: 'event' } },
      { $unwind: { path: '$event', preserveNullAndEmptyArrays: true } },
      { $project: { _id: 0, eventId: '$_id', title: '$event.title', ticketsSold: 1, revenue: 1 } }
    ])
  ]);
  const counts = { confirmed: 0, cancelled: 0, checked_in: 0 };
  for (const entry of statusCounts) counts[entry._id] = entry.count;
  const total = totals[0] || { totalTicketsSold: 0, totalRevenue: 0 };
  res.status(200).json({
    success: true,
    data: {
      bookingCountsByStatus: counts,
      totalTicketsSold: total.totalTicketsSold,
      totalRevenue: total.totalRevenue,
      topEvents
    }
  });
});

exports.updateBookingStatus = asyncHandler(async (req, res) => {
  if (!validId(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Invalid ID format' });
  }
  const { status } = req.body;
  if (!['confirmed', 'cancelled', 'checked_in'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid booking status' });
  }
  const booking = await Booking.findById(req.params.id);
  if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
  if (booking.status === 'cancelled') {
    return res.status(400).json({ success: false, message: 'A cancelled booking cannot change status' });
  }
  if (status === 'confirmed' && booking.status === 'checked_in') {
    return res.status(400).json({ success: false, message: 'Invalid booking status transition' });
  }

  if (status === 'cancelled') {
    booking.status = 'cancelled';
    await booking.save();
    for (const item of booking.items) {
      const event = await Event.findById(item.event);
      if (event) {
        event.availableSeats = Math.min(event.totalSeats, event.availableSeats + item.quantity);
        await event.save();
      }
    }
  } else {
    booking.status = status;
    await booking.save();
  }

  const populated = await Booking.findById(booking._id).populate('items.event', 'title city venue eventDate poster price');
  res.status(200).json({ success: true, data: populated, message: 'Booking status updated' });
});
