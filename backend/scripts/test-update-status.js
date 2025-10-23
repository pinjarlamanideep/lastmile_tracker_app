const mongoose = require('mongoose');
const connectDB = require('../src/config/db');
const Order = require('../src/models/Order');

async function run() {
  try {
    await connectDB();
    const order = await Order.findOne();
    if (!order) {
      console.log('No orders found in DB');
      process.exit(1);
    }
    console.log('Found order', order._id.toString(), 'current status', order.status);
    order.status = 'on_the_way';
    order.statusHistory.push({ status: 'on_the_way', timestamp: new Date().toLocaleString(), icon: 'truck' });
    await order.save();
    console.log('Order updated successfully to', order.status);
    process.exit(0);
  } catch (err) {
    console.error('Test update failed', err);
    process.exit(1);
  }
}

run();
