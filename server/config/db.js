const mongoose = require('mongoose');

/**
 * Connect to MongoDB using the MONGODB_URI environment variable.
 */
const connectDB = async () => {
  if (!process.env.MONGODB_URI || process.env.MONGODB_URI.includes('your_')) {
    console.error(
      'Missing MONGODB_URI in server/.env! Add your MongoDB Atlas or local MongoDB connection string to server/.env and restart.'
    );
    process.exit(1);
  }

  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
