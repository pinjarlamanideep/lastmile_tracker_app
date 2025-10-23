const mongoose = require('mongoose');

const statusUpdateSchema = new mongoose.Schema({
  status: String,
  timestamp: String,
  icon: String,
});

const orderSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true },
    customerName: String,
    customerPhone: String,
    deliveryAddress: String,
    pickupAddress: String,
  // allow both legacy 'in_transit' and frontend 'on_the_way' to avoid validation errors
  status: { type: String, enum: ['pending', 'picked_up', 'on_the_way', 'in_transit', 'delivered'], default: 'pending' },
    eta: String,
    deliveryBoyName: String,
    deliveryBoyPhone: String,
    items: String,
    weight: String,
    instructions: String,
    lat: { type: Number, default: 17.7443 }, // Default to Visakhapatnam coordinates
    lng: { type: Number, default: 83.3361 },
    statusHistory: [statusUpdateSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
