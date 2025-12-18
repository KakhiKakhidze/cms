const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const Business = require('./models/Business');

// Load .env if it exists
if (fs.existsSync(path.join(__dirname, '.env'))) {
  require('dotenv').config();
}

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://funfinder:123456.@funfinder.3qg4us7.mongodb.net/funfinder-cms?retryWrites=true&w=majority';

// Middleware
app.use(cors());
app.use(express.json());

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  if (req.body && Object.keys(req.body).length > 0) {
    console.log('Request body:', JSON.stringify(req.body, null, 2));
  }
  next();
});

// Connect to MongoDB
mongoose.connect(MONGODB_URI)
  .then(async () => {
    console.log('✅ Connected to MongoDB');
    const count = await Business.countDocuments();
    console.log(`📊 Total businesses in database: ${count}`);
  })
  .catch((err) => {
    console.error('❌ Error connecting to MongoDB:', err.message);
  });

// Routes

// Get all businesses
app.get('/api/businesses', async (req, res) => {
  try {
    const businesses = await Business.find().sort({ createdAt: -1 });
    // Convert _id to id for frontend compatibility
    const formattedBusinesses = businesses.map(business => {
      const businessObj = business.toObject();
      businessObj.id = businessObj._id.toString();
      delete businessObj._id;
      delete businessObj.__v;
      return businessObj;
    });
    res.json(formattedBusinesses);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single business
app.get('/api/businesses/:id', async (req, res) => {
  try {
    const business = await Business.findById(req.params.id);
    if (!business) {
      return res.status(404).json({ error: 'Business not found' });
    }
    const businessObj = business.toObject();
    businessObj.id = businessObj._id.toString();
    delete businessObj._id;
    delete businessObj.__v;
    res.json(businessObj);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create business
app.post('/api/businesses', async (req, res) => {
  console.log('POST /api/businesses - Request body:', req.body);
  
  try {
    const {
      business_name,
      location,
      contact_info_name,
      contact_info_number,
      contact_info_mail,
      contact_info_web,
      owner_contact_name,
      status,
      notes,
      contact_date,
      future_contact_date,
      reminder_date,
      reminder_notes
    } = req.body;

    const business = new Business({
      business_name: business_name || null,
      location: location || null,
      contact_info_name: contact_info_name || null,
      contact_info_number: contact_info_number || null,
      contact_info_mail: contact_info_mail || null,
      contact_info_web: contact_info_web || null,
      owner_contact_name: owner_contact_name || null,
      status: status || 'Not Started',
      notes: notes || null,
      contact_date: contact_date || null,
      future_contact_date: future_contact_date || null,
      reminder_date: reminder_date || null,
      reminder_notes: reminder_notes || null
    });

    const savedBusiness = await business.save();
    const businessObj = savedBusiness.toObject();
    businessObj.id = businessObj._id.toString();
    delete businessObj._id;
    delete businessObj.__v;
    
    console.log('Business created with ID:', businessObj.id);
    res.json(businessObj);
  } catch (err) {
    console.error('Database error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// Update business
app.put('/api/businesses/:id', async (req, res) => {
  try {
    const {
      business_name,
      location,
      contact_info_name,
      contact_info_number,
      contact_info_mail,
      contact_info_web,
      owner_contact_name,
      status,
      notes,
      contact_date,
      future_contact_date
    } = req.body;

    const business = await Business.findByIdAndUpdate(
      req.params.id,
      {
        business_name,
        location,
        contact_info_name,
        contact_info_number,
        contact_info_mail,
        contact_info_web,
        owner_contact_name,
        status,
        notes,
        contact_date,
        future_contact_date
      },
      { new: true, runValidators: true }
    );

    if (!business) {
      return res.status(404).json({ error: 'Business not found' });
    }

    res.json({ message: 'Business updated successfully', id: business._id.toString() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete business
app.delete('/api/businesses/:id', async (req, res) => {
  try {
    const business = await Business.findByIdAndDelete(req.params.id);
    if (!business) {
      return res.status(404).json({ error: 'Business not found' });
    }
    res.json({ message: 'Business deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get businesses with upcoming contact dates (for notifications)
app.get('/api/businesses/notifications/upcoming', async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const sevenDaysFromNow = new Date();
    sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);
    const sevenDaysFromNowStr = sevenDaysFromNow.toISOString().split('T')[0];
    
    const businesses = await Business.find({
      future_contact_date: { $ne: null, $gte: today, $lte: sevenDaysFromNowStr },
      status: 'active'
    }).sort({ future_contact_date: 1 });

    // Convert _id to id for frontend compatibility
    const formattedBusinesses = businesses.map(business => {
      const businessObj = business.toObject();
      businessObj.id = businessObj._id.toString();
      delete businessObj._id;
      delete businessObj.__v;
      return businessObj;
    });

    res.json(formattedBusinesses);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get businesses with reminders due today
app.get('/api/businesses/reminders/today', async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    
    const businesses = await Business.find({
      reminder_date: { $ne: null, $eq: today },
      status: { $in: ['Complete', 'In Progress', 'Not Started', 'active'] }
    }).sort({ reminder_date: 1 });

    const formattedBusinesses = businesses.map(business => {
      const businessObj = business.toObject();
      businessObj.id = businessObj._id.toString();
      delete businessObj._id;
      delete businessObj.__v;
      return businessObj;
    });

    res.json(formattedBusinesses);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'CMS API is running',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});

// Start server after MongoDB connection is established
let serverStarted = false;

const startServer = () => {
  if (serverStarted) {
    return; // Prevent multiple starts
  }
  
  app.listen(PORT, () => {
    serverStarted = true;
    console.log(`\n🚀 Server is running on http://localhost:${PORT}`);
    console.log(`📡 MongoDB: ${mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected'}`);
    Business.countDocuments().then(count => {
      console.log(`📊 Total businesses in database: ${count}\n`);
    });
  }).on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`❌ Port ${PORT} is already in use. Please stop the other server.`);
      process.exit(1);
    } else {
      console.error('❌ Server error:', err);
    }
  });
};

// Start server when MongoDB connects
mongoose.connection.once('open', () => {
  if (!serverStarted) {
    startServer();
  }
});

// Fallback: Start server after 2 seconds if MongoDB connection takes too long
setTimeout(() => {
  if (!serverStarted) {
    console.log('⚠️  Starting server without waiting for MongoDB connection...');
    startServer();
  }
}, 2000);
