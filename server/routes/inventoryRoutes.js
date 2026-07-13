const express = require('express');
const router = express.Router();
const {
  getInventory,
  addInventoryItem,
  updateInventoryItem,
  deleteInventoryItem,
  restockItem,
} = require('../controllers/inventoryController');
const { protect, authorize } = require('../middleware/auth');

// All routes require authentication and admin/manager role
router.use(protect);
router.use(authorize('admin', 'manager'));

router.route('/').get(getInventory).post(addInventoryItem);

router
  .route('/:id')
  .put(updateInventoryItem)
  .delete(deleteInventoryItem);

router.patch('/:id/restock', restockItem);

module.exports = router;
