require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');
const http = require('http');
const socketIo = require('socket.io');
const LocationSimulator = require('./utils/locationSimulator');

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    const server = http.createServer(app);
    const io = socketIo(server, {
      cors: {
        origin: "*",
        methods: ["GET", "POST"]
      }
    });

    // Store io instance for use in routes
    app.set('io', io);

    // Initialize location simulator
    const simulator = new LocationSimulator(io);
    app.set('simulator', simulator);

    io.on('connection', (socket) => {
      console.log('New client connected:', socket.id);

      socket.on('joinOrder', (orderCode) => {
        socket.join(orderCode);
        console.log(`Client ${socket.id} joined order ${orderCode}`);
      });

      socket.on('leaveOrder', (orderCode) => {
        socket.leave(orderCode);
        console.log(`Client ${socket.id} left order ${orderCode}`);
      });

      socket.on('disconnect', () => {
        console.log('Client disconnected:', socket.id);
      });
    });

    // Start location simulation for development
    if (process.env.NODE_ENV !== 'production') {
      simulator.startSimulation();
      console.log('Location simulation started in development mode');
    }

    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to connect to DB', err);
    process.exit(1);
  });
