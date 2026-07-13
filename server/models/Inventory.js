const mongoose = require('mongoose');

const InventorySchema = new mongoose.Schema({
  itemName: {
    type: String,
    required: [true, 'Please add an item name'],
    trim: true,
    maxlength: [100, 'Item name cannot be more than 100 characters'],
  },
  category: {
    type: String,
    trim: true,
  },
  quantity: {
    type: Number,
    required: [true, 'Please add a quantity'],
    min: [0, 'Quantity cannot be negative'],
  },
  unit: {
    type: String,
    trim: true,
  },
  minimumStock: {
    type: Number,
    required: [true, 'Please add minimum stock level'],
    min: [0, 'Minimum stock cannot be negative'],
  },
  supplier: {
    type: String,
    trim: true,
  },
  lastRestocked: {
    type: Date,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Virtual for low stock check
InventorySchema.virtual('isLowStock').get(function () {
  return this.quantity <= this.minimumStock;
});

// Ensure virtuals are included in JSON and Object output
InventorySchema.set('toJSON', { virtuals: true });
InventorySchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Inventory', InventorySchema);
