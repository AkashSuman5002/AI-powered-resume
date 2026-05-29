const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Resume = require('../models/Resume');
const User = require('../models/User');
const demoResume = require('./demoResume');

dotenv.config();

const seed = async () => {
  try {
    await connectDB();

    await Resume.deleteMany({});
    await User.deleteMany({ email: 'demo@example.com' });

    const demoUser = await User.create({
      name: 'Demo User',
      email: 'demo@example.com',
      password: 'password123'
    });

    await Resume.create({
      ...demoResume,
      user: demoUser._id
    });

    console.log('Demo data seeded successfully');
    process.exit(0);
  } catch (error) {
    console.error(`Seed failed: ${error.message}`);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
  }
};

seed();
