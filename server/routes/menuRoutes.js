const express = require('express');
const router = express.Router();
const {
  getMenuItems,
  getMenuItem,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
  toggleAvailability,
} = require('../controllers/menuController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

// All routes require authentication
router.use(protect);

router
  .route('/')
  .get(getMenuItems)
  .post(authorize('admin', 'manager'), upload.single('image'), createMenuItem);

router
  .route('/:id')
  .get(getMenuItem)
  .put(authorize('admin', 'manager'), upload.single('image'), updateMenuItem)
  .delete(authorize('admin', 'manager'), deleteMenuItem);

router.patch(
  '/:id/toggle',
  authorize('admin', 'manager'),
  toggleAvailability
);

module.exports = router;
