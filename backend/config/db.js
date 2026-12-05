import mongoose from 'mongoose';

/**
 * Connects to MongoDB Atlas using the MONGO_URI environment variable.
 * Throws an error if the variable is missing or the connection fails.
 */
const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error('MONGO_URI is not defined in environment variables.');
  }

  const conn = await mongoose.connect(mongoUri);
  console.log(`MongoDB connected: ${conn.connection.host}`);
  return conn;
};

export default connectDB;
