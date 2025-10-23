const { Types } = require('mongoose');
const Order = require('../models/Order');

describe('Order Routes', () => {
  let authToken;
  let userId;

  beforeEach(async () => {
    // Create a test user and get auth token
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
        phone: '+1234567890'
      });

    authToken = res.body.token;
    userId = res.body.user._id;
  });

  describe('GET /api/orders/code/:code', () => {
    it('should return order details for valid code', async () => {
      // Create a test order first
      const testOrder = await Order.create({
        code: 'TEST123',
        customerName: 'Test Customer',
        customerPhone: '+1234567890',
        deliveryAddress: 'Test Delivery Address',
        pickupAddress: 'Test Pickup Address',
        status: 'pending',
        items: 'Test Items',
        weight: '1kg',
        lat: 17.7443,
        lng: 83.3361
      });

      const res = await request(app)
        .get('/api/orders/code/TEST123');

      expect(res.status).toBe(200);
      expect(res.body.order).toHaveProperty('code', 'TEST123');
      expect(res.body.order).toHaveProperty('status', 'pending');
    });

    it('should return 404 for invalid code', async () => {
      const res = await request(app)
        .get('/api/orders/code/INVALID');

      expect(res.status).toBe(404);
    });
  });

  describe('GET /api/orders', () => {
    it('should return all orders for authenticated user', async () => {
      // Create test orders
      await Order.create([
        {
          code: 'TEST1',
          customerName: 'Customer 1',
          customerPhone: '+1234567890',
          deliveryAddress: 'Address 1',
          pickupAddress: 'Pickup 1',
          status: 'pending',
          userId: new Types.ObjectId(userId)
        },
        {
          code: 'TEST2',
          customerName: 'Customer 2',
          customerPhone: '+0987654321',
          deliveryAddress: 'Address 2',
          pickupAddress: 'Pickup 2',
          status: 'in_transit',
          userId: new Types.ObjectId(userId)
        }
      ]);

      const res = await request(app)
        .get('/api/orders')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.orders)).toBe(true);
      expect(res.body.orders).toHaveLength(2);
    });

    it('should require authentication', async () => {
      const res = await request(app)
        .get('/api/orders');

      expect(res.status).toBe(401);
    });
  });

  describe('PATCH /api/orders/:id/status', () => {
    it('should update order status', async () => {
      const order = await Order.create({
        code: 'TEST123',
        customerName: 'Test Customer',
        customerPhone: '+1234567890',
        deliveryAddress: 'Test Address',
        pickupAddress: 'Test Pickup',
        status: 'pending',
        userId: new Types.ObjectId(userId)
      });

      const res = await request(app)
        .patch(`/api/orders/${order._id}/status`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ status: 'in_transit' });

      expect(res.status).toBe(200);
      expect(res.body.order.status).toBe('in_transit');

      // Verify database update
      const updatedOrder = await Order.findById(order._id);
      expect(updatedOrder.status).toBe('in_transit');
    });
  });
});