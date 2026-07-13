const mongoose = require('mongoose');

const MenuItemSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a menu item name'],
    trim: true,
    maxlength: [100, 'Name cannot be more than 100 characters'],
  },
  category: {
    type: String,
    required: [true, 'Please add a category'],
    enum: {
      values: ['coffee', 'tea', 'desserts', 'sandwiches'],
      message: '{VALUE} is not a valid category',
    },
  },
  price: {
    type: Number,
    required: [true, 'Please add a price'],
    min: [0, 'Price cannot be negative'],
  },
  image: {
    type: String,
    default: 'default-menu.jpg',
  },
  available: {
    type: Boolean,
    default: true,
  },
  description: {
    type: String,
    maxlength: [500, 'Description cannot be more than 500 characters'],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

MenuItemSchema.index({ category: 1 });

module.exports = mongoose.model('MenuItem', MenuItemSchema);
