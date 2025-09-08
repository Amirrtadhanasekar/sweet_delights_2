const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
require('dotenv').config();

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    
    const adminExists = await User.findOne({ email: 'admin@sweetdelights.com' });
    
    if (adminExists) {
      console.log('Admin user already exists');
      process.exit();
    }

    const admin = await User.create({
      name: 'Sweet Delights Admin',
      email: 'admin@sweetdelights.com',
      password: 'admin123',
      phone: '+91 9876543210',
      role: 'admin',
      address: {
        street: '123 Cake Street',
        city: 'Erode',
        state: 'Tamil Nadu',
        zipCode: '400001',
        country: 'India'
      }
    });

    console.log('Admin user created successfully:', admin.email);
    process.exit();
  } catch (error) {
    console.error('Error creating admin:', error);
    process.exit(1);
  }
};

createAdmin();
