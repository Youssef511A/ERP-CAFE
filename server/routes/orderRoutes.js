const express = require('express');
const router = express.Router();
const {
  getOrders,
  getOrder,
  createOrder,
  updateOrder,
  updateOrderStatus,
  cancelOrder,
} = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

router.route('/').get(getOrders).post(createOrder);

router.route('/:id').get(getOrder).put(updateOrder);

router.patch('/:id/status', updateOrderStatus);
router.patch('/:id/cancel', authorize('admin', 'manager'), cancelOrder);

module.exports = router;
