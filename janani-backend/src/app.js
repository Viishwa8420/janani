const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const compression = require('compression');
const cookieParser = require('cookie-parser');
const hpp = require('hpp');
const morgan = require('morgan');
const authRoutes = require('./routes/auth.routes');
const productRoutes = require('./routes/product.routes');
const wishlistRoutes = require('./routes/wishlist.routes');
const billRoutes = require('./routes/bill.routes');
const wholsellerRoutes = require('./routes/wholeseller.routes');

const app = express();

app.use(express.json());
app.use(morgan('dev'));
app.use(cors());
app.use(helmet());
app.use(hpp());
app.use(compression());
app.use(cookieParser());

app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { success: false, message: 'Too many requests' }
}));

app.get('/', (req, res) => {
  res.json({ success: true, message: 'Janani Shop API Running' });
});
app.use(cors({
  origin: ['http://localhost:3000'],
  credentials: true
}));

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/bills', billRoutes);
app.use('/api/wholesellers', wholsellerRoutes);

module.exports = app;