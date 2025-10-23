const mockSeed = require('../constants/mockSeed.json');

class LocationSimulator {
  constructor(io) {
    this.io = io;
    this.activeOrders = new Map();
    this.updateInterval = 5000; // 5 seconds
  }

  // Initialize tracking for all active orders
  startSimulation() {
    // Get orders that are in transit or picked up
    const activeOrders = mockSeed.filter(order => 
      ['in_transit', 'picked_up'].includes(order.status)
    );

    activeOrders.forEach(order => {
      this.startOrderSimulation(order);
    });
  }

  // Start simulating movement for a specific order
  startOrderSimulation(order) {
    if (this.activeOrders.has(order.code)) return;

    const interval = setInterval(() => {
      // Simulate movement by slightly adjusting coordinates
      const lat = order.lat + (Math.random() - 0.5) * 0.001; // Approx ±50m
      const lng = order.lng + (Math.random() - 0.5) * 0.001;

      // Update the order's position
      order.lat = lat;
      order.lng = lng;

      // Emit the update to all clients tracking this order
      this.io.to(order.code).emit('locationUpdate', {
        code: order.code,
        lat,
        lng,
        status: order.status
      });
    }, this.updateInterval);

    this.activeOrders.set(order.code, {
      interval,
      order
    });
  }

  // Stop simulating movement for an order
  stopOrderSimulation(orderCode) {
    const simulation = this.activeOrders.get(orderCode);
    if (simulation) {
      clearInterval(simulation.interval);
      this.activeOrders.delete(orderCode);
    }
  }

  // Stop all simulations
  stopAllSimulations() {
    for (const [orderCode] of this.activeOrders) {
      this.stopOrderSimulation(orderCode);
    }
  }

  // Update order status and handle simulation accordingly
  updateOrderStatus(orderCode, newStatus) {
    const simulation = this.activeOrders.get(orderCode);
    
    if (['in_transit', 'picked_up'].includes(newStatus)) {
      // Start simulation if order becomes active
      const order = mockSeed.find(o => o.code === orderCode);
      if (order && !simulation) {
        order.status = newStatus;
        this.startOrderSimulation(order);
      }
    } else {
      // Stop simulation if order becomes inactive
      this.stopOrderSimulation(orderCode);
    }
  }
}

module.exports = LocationSimulator;