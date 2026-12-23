const mongoose = require('mongoose');
const Event = require('../models/Event');
const asyncHandler = require('../utils/asyncHandler');

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const validId = (id) => mongoose.Types.ObjectId.isValid(id);

exports.getEvents = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.search) {
    const regex = new RegExp(escapeRegex(String(req.query.search).trim()), 'i');
    filter.$or = [{ title: regex }, { artistOrHost: regex }];
  }
  if (req.query.city) filter.city = new RegExp(`^${escapeRegex(String(req.query.city).trim())}$`, 'i');
  if (req.query.category) {
    const allowed = ['Concert', 'Tech', 'Comedy', 'Theater', 'Sports'];
    if (!allowed.includes(req.query.category)) {
      return res.status(400).json({ success: false, message: 'Invalid event category' });
    }
    if (String(req.query.availableOnly).toLowerCase() === 'true') {
      filter.availableSeats = { $gt: 0 };
    }
    if (String(req.query.upcomingOnly).toLowerCase() === 'true') {
      filter.eventDate = { $gte: new Date() };
    }
    filter.category = req.query.category;
  }
  if (req.query.minPrice !== undefined || req.query.maxPrice !== undefined) {
    filter.price = {};
    for (const [key, queryKey] of [['$gte', 'minPrice'], ['$lte', 'maxPrice']]) {
      if (req.query[queryKey] !== undefined) {
        const value = Number(req.query[queryKey]);
        if (!Number.isFinite(value) || value < 0) {
          return res.status(400).json({ success: false, message: `${queryKey} must be a non-negative number` });
        }
        filter.price[key] = value;
      }
    }
  }

  const sortOptions = {
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    date_asc: { eventDate: 1 },
    date_desc: { eventDate: -1 }
  };
  const sort = sortOptions[req.query.sort] || { eventDate: 1 };

  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
  const total = await Event.countDocuments(filter);
  const events = await Event.find(filter).sort(sort).skip((page - 1) * limit).limit(limit);

  const response = { success: true, data: events };
  if (req.query.page !== undefined || req.query.limit !== undefined) {
    response.meta = { total, page, limit, totalPages: Math.ceil(total / limit) };
  }
  res.status(200).json(response);
});

exports.getEvent = asyncHandler(async (req, res) => {
  if (!validId(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Invalid ID format' });
  }
  const event = await Event.findById(req.params.id);
  if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
  res.status(200).json({ success: true, data: event });
});

exports.createEvent = asyncHandler(async (req, res) => {
  const payload = { ...req.body };
  if (payload.price !== undefined && (typeof payload.price !== 'number' || payload.price < 0)) {
    return res.status(400).json({ success: false, message: 'price must be a non-negative number' });
  }
  if (payload.totalSeats !== undefined && (!Number.isInteger(payload.totalSeats) || payload.totalSeats < 1)) {
    return res.status(400).json({ success: false, message: 'totalSeats must be an integer of at least 1' });
  }
  if (payload.availableSeats === undefined) payload.availableSeats = payload.totalSeats;
  if (payload.availableSeats !== undefined && payload.availableSeats > payload.totalSeats) {
    return res.status(400).json({ success: false, message: 'availableSeats cannot exceed totalSeats' });
  }
  const event = await Event.create(payload);
  res.status(201).json({ success: true, data: event, message: 'Event created' });
});

exports.updateEvent = asyncHandler(async (req, res) => {
  if (!validId(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Invalid ID format' });
  }
  const existing = await Event.findById(req.params.id);
  if (!existing) return res.status(404).json({ success: false, message: 'Event not found' });
  const allowed = ['title', 'artistOrHost', 'category', 'city', 'venue', 'eventDate',
    'price', 'description', 'totalSeats', 'availableSeats', 'poster'];
  const update = {};
  for (const key of allowed) {
    if (Object.prototype.hasOwnProperty.call(req.body, key)) update[key] = req.body[key];
  }
  const totalSeats = update.totalSeats !== undefined ? update.totalSeats : existing.totalSeats;
  const availableSeats = update.availableSeats !== undefined ? update.availableSeats : existing.availableSeats;
  if (update.price !== undefined && (typeof update.price !== 'number' || update.price < 0)) {
    return res.status(400).json({ success: false, message: 'price must be a non-negative number' });
  }
  if (update.totalSeats !== undefined && (!Number.isInteger(update.totalSeats) || update.totalSeats < 1)) {
    return res.status(400).json({ success: false, message: 'totalSeats must be an integer of at least 1' });
  }
  if (availableSeats > totalSeats) {
    return res.status(400).json({ success: false, message: 'availableSeats cannot exceed totalSeats' });
  }
  const event = await Event.findByIdAndUpdate(req.params.id, update, {
    returnDocument: 'after',
    runValidators: true
  });
  if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
  res.status(200).json({ success: true, data: event, message: 'Event updated' });
});

exports.deleteEvent = asyncHandler(async (req, res) => {
  if (!validId(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Invalid ID format' });
  }
  const event = await Event.findByIdAndDelete(req.params.id);
  if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
  res.status(200).json({ success: true, data: { _id: event._id }, message: 'Event deleted' });
});
