require('dotenv').config();
console.log("MONGODB_URI =", process.env.MONGODB_URI);
const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');
const connectDB = require('./config/db');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: process.env.CLIENT_URL || '*', methods: ['GET','POST','PUT','DELETE'] } });

app.use(cors({ origin: process.env.CLIENT_URL || '*', credentials: true }));
app.use(express.json());
app.use((req, res, next) => { req.io = io; next(); });

app.get('/', (req, res) => res.json({ message: 'Car Marketplace API is running' }));
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/cars', require('./routes/carRoutes'));
app.use('/api/offers', require('./routes/offerRoutes'));

io.on('connection', socket => {
  console.log('Socket connected:', socket.id);
  socket.emit('notification:new', { message: 'Connecte au serveur temps reel' });
});

connectDB();
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
