const express = require('express');
const router = express.Router();
const {
  getTables,
  createTable,
  updateTableStatus,
  deleteTable,
} = require('../controllers/tableController');
const { protect, authorize } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

router
  .route('/')
  .get(getTables)
  .post(authorize('admin'), createTable);

router.patch('/:id/status', updateTableStatus);
router.delete('/:id', authorize('admin'), deleteTable);

module.exports = router;
