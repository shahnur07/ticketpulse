const mongoose = require('mongoose');

const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is not configured. Copy server/.env.example to server/.env and fill in MONGO_URI.');
  }
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB connected: ${mongoose.connection.host}`);
  } catch (error) {
    error.message = `${error.message}. Verify MONGO_URI and MongoDB Atlas Network Access (allow 0.0.0.0/0 for development).`;
    throw error;
  }
};

module.exports = connectDB;
