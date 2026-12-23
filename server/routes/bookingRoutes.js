const express = require('express');
const {
  createBooking,
  getMyBookings,
  getBooking,
  getBookingByCode,
  getBookingStats,
  updateBookingStatus,
  cancelBooking,
  getAllBookings
} = require('../controllers/bookingController');
const { protect, admin } = require('../middleware/auth');

const router = express.Router();
router.post('/', protect, createBooking);
router.get('/my', protect, getMyBookings);
router.get('/stats', protect, admin, getBookingStats);
router.get('/code/:ticketCode', protect, getBookingByCode);
router.get('/', protect, admin, getAllBookings);
router.get('/:id', protect, getBooking);
router.patch('/:id/cancel', protect, cancelBooking);
router.patch('/:id/status', protect, admin, updateBookingStatus);

module.exports = router;
