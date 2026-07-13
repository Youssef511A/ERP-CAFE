const express = require('express');
const router = express.Router();
const {
  getSales,
  getDailySales,
  getWeeklySales,
  getMonthlySales,
  getBestSellers,
  getDashboardStats,
} = require('../controllers/salesController');
const { protect, authorize } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

// Dashboard is accessible to all authenticated users
router.get('/dashboard', getDashboardStats);

// Sales reports restricted to admin and manager
router.get('/', authorize('admin', 'manager'), getSales);
router.get('/daily', authorize('admin', 'manager'), getDailySales);
router.get('/weekly', authorize('admin', 'manager'), getWeeklySales);
router.get('/monthly', authorize('admin', 'manager'), getMonthlySales);
router.get('/best-sellers', authorize('admin', 'manager'), getBestSellers);

module.exports = router;
