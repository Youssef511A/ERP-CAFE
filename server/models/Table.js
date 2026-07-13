const mongoose = require('mongoose');

const TableSchema = new mongoose.Schema({
  number: {
    type: Number,
    required: [true, 'Please add a table number'],
    unique: true,
  },
  capacity: {
    type: Number,
    default: 4,
    min: [1, 'Capacity must be at least 1'],
  },
  status: {
    type: String,
    enum: {
      values: ['available', 'occupied', 'reserved'],
      message: '{VALUE} is not a valid table status',
    },
    default: 'available',
  },
});

module.exports = mongoose.model('Table', TableSchema);
