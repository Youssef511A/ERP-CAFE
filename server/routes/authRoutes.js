const express = require('express');
const router = express.Router();
const {
  register,
  login,
  getMe,
  registerValidation,
  loginValidation,
} = require('../controllers/authController');
const { protect, authorize } = require('../middleware/auth');

// Public route
router.post('/login', loginValidation, login);

// Protected routes
router.post('/register', protect, authorize('admin'), registerValidation, register);
router.get('/me', protect, getMe);

module.exports = router;
