const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [
      {
        event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
        quantity: { type: Number, required: true, min: 1 },
        price: { type: Number, required: true }
      }
    ],
    total: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ['confirmed', 'cancelled', 'checked_in'], default: 'confirmed' },
    ticketCode: { type: String, required: true, unique: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Booking', bookingSchema);
