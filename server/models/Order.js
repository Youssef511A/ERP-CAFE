const mongoose = require('mongoose');

const OrderItemSchema = new mongoose.Schema(
  {
    menuItem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MenuItem',
    },
    name: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
    },
    quantity: {
      type: Number,
      default: 1,
      min: [1, 'Quantity must be at least 1'],
    },
  },
  { _id: false }
);

const OrderSchema = new mongoose.Schema({
  items: {
    type: [OrderItemSchema],
    required: [true, 'Order must have at least one item'],
    validate: {
      validator: function (v) {
        return v && v.length > 0;
      },
      message: 'Order must have at least one item',
    },
  },
  total: {
    type: Number,
    required: [true, 'Please add order total'],
    min: [0, 'Total cannot be negative'],
  },
  tableNumber: {
    type: Number,
  },
  orderType: {
    type: String,
    required: [true, 'Please specify order type'],
    enum: {
      values: ['dine-in', 'takeaway', 'delivery'],
      message: '{VALUE} is not a valid order type',
    },
  },
  status: {
    type: String,
    enum: ['pending', 'preparing', 'ready', 'completed', 'cancelled'],
    default: 'pending',
  },
  paymentMethod: {
    type: String,
    enum: {
      values: ['cash', 'card', 'mobile'],
      message: '{VALUE} is not a valid payment method',
    },
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid'],
    default: 'pending',
  },
  customerName: {
    type: String,
    trim: true,
  },
  deliveryAddress: {
    type: String,
    trim: true,
  },
  customerPhone: {
    type: String,
    trim: true,
  },
  notes: {
    type: String,
    maxlength: [500, 'Notes cannot be more than 500 characters'],
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

OrderSchema.index({ status: 1 });
OrderSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Order', OrderSchema);
