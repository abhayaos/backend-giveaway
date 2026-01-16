require('dotenv').config();

const express = require('express');
const connectDB = require('./config/db');
const cors = require('cors');

const app = express();

// Connect Database
connectDB();

// Create initial admin user if none exists
async function createInitialAdmin() {
  try {
    const User = require('./models/User');
    const bcrypt = require('bcryptjs');
    
    const adminExists = await User.findOne({ role: 'admin' });
    
    if (!adminExists) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      
      const adminUser = new User({
        name: 'Admin User',
        email: 'admin@localhost.com',
        password: hashedPassword,
        phone: '+1234567890',
        role: 'admin',
        isApproved: true
      });
      
      await adminUser.save();
      console.log('Initial admin user created:');
      console.log('Email: admin@localhost.com');
      console.log('Password: admin123');
    }
  } catch (error) {
    console.error('Error creating initial admin:', error.message);
  }
}

// Create initial admin user
createInitialAdmin();

// Init Middleware
app.use(express.json({ 
  extended: false,
  limit: '10mb' // Increase limit to handle larger payloads
}));

// Also add urlencoded parser with increased limits
app.use(express.urlencoded({ 
  extended: true,
  limit: '10mb'
}));

// Enable CORS
app.use(cors({
  origin: [
    'http://localhost:3000',
    'http://localhost:5173',
    'http://localhost:5174',
    'http://localhost:8080',
    'http://localhost:4173',
    'https://backend-giveaway.vercel.app', // Production backend URL
    'https://giveaway-platform-seven.vercel.app', // Frontend deployment URL
    'https://giveaway-steel.vercel.app', // Additional frontend deployment
    'https://giveaway.abhayabikramshahi.xyz' // Custom domain
  ],
  credentials: true
}));

// Define Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/organizers', require('./routes/organizers'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/giveaways', require('./routes/giveaways'));
app.use('/api/participants', require('./routes/participants'));
app.use('/api/winners', require('./routes/winners'));

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
