import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const databaseUrl = process.env.MONGODB_URI;

    if (!databaseUrl) {
      throw new Error('MONGODB_URI is missing. Add it to server/.env.');
    }

    await mongoose.connect(databaseUrl);
    console.log('MongoDB connected successfully.');
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    throw error;
  }
};

export default connectDB;
