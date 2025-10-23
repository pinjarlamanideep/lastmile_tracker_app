require('dotenv').config();
const mongoose = require('mongoose');
const Order = require('../src/models/Order');

async function listOrders() {
  try {
    const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/lastmile';
    await mongoose.connect(uri);
    console.log('Connected to MongoDB');

    const orders = await Order.find({}).sort({ createdAt: -1 });
    console.log('\nTotal orders:', orders.length);
    console.log('\nOrder details:');
    orders.forEach(order => {
      console.log(`\nCode: ${order.code}`);
      console.log(`Status: ${order.status}`);
      console.log(`Customer: ${order.customerName}`);
      console.log(`Delivery Address: ${order.deliveryAddress}`);
      console.log(`Pickup Address: ${order.pickupAddress}`);
      console.log(`Items: ${order.items}`);
      console.log(`Location: ${order.lat}, ${order.lng}`);
      console.log('----------------------------------------');
    });
  } catch (err) {
    console.error('Error:', err);
  } finally {
    await mongoose.disconnect();
  }
}

listOrders();