const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    artistOrHost: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: ['Concert', 'Tech', 'Comedy', 'Theater', 'Sports']
    },
    city: { type: String, required: true, trim: true },
    venue: { type: String, required: true, trim: true },
    eventDate: { type: Date, required: true },
    price: { type: Number, required: true, min: 0 },
    description: { type: String, required: true },
    totalSeats: { type: Number, required: true, min: 1 },
    availableSeats: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: function (value) { return value <= this.totalSeats; },
        message: 'availableSeats cannot exceed totalSeats'
      }
    },
    poster: { type: String, required: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Event', eventSchema);
