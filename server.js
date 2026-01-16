require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

// Connect to database
connectDB();

const app = express();

// Enable CORS with specific origins
app.use(cors({
  origin: [
    'http://localhost:5173',
    'http://localhost:3000',
    'https://giveaway-steel.vercel.app',
    'https://backend-giveaway.vercel.app',
    'https://giveaway.abhayabikramshahi.xyz'
  ],
  credentials: true,
  optionsSuccessStatus: 200
}));

// Body parser middleware with increased limit for image uploads
app.use(express.json({ 
  limit: '10mb',
  extended: true 
}));
app.use(express.urlencoded({ 
  limit: '10mb', 
  extended: true 
}));

// Add compression middleware for better performance if available
try {
  const compression = require('compression');
  app.use(compression());
} catch (err) {
  console.log('Compression module not installed, skipping...');
}

// Cache static assets
app.set('etag', 'strong');

// Add basic security headers
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  next();
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/giveaways', require('./routes/giveaways'));
app.use('/api/participants', require('./routes/participants'));
app.use('/api/admin', require('./routes/admin'));

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', timestamp: new Date().toISOString() });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});