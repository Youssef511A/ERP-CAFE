const mongoose = require('mongoose');

const SaleItemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: false }
);

const SaleSchema = new mongoose.Schema({
  orderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: [true, 'Sale must be linked to an order'],
  },
  items: {
    type: [SaleItemSchema],
    required: true,
  },
  total: {
    type: Number,
    required: [true, 'Please add sale total'],
    min: [0, 'Total cannot be negative'],
  },
  paymentMethod: {
    type: String,
  },
  date: {
    type: Date,
    default: Date.now,
  },
});

SaleSchema.index({ date: -1 });

module.exports = mongoose.model('Sale', SaleSchema);
