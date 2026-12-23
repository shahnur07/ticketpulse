const express = require('express');
const { register, login, me, updateMe, changePassword, getUsers } = require('../controllers/authController');
const { protect, admin } = require('../middleware/auth');

const router = express.Router();
router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, me);
router.put('/me', protect, updateMe);
router.put('/change-password', protect, changePassword);
router.get('/users', protect, admin, getUsers);

module.exports = router;
