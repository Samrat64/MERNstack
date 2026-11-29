import dns from 'node:dns';
import mongoose from 'mongoose';

/**
 * Connect to MongoDB using MONGO_URI from environment variables.
 * Falls back to public DNS servers if Windows/local DNS refuses SRV lookups.
 */
export async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error('MONGO_URI is not defined in environment variables.');
  }

  try {
    const conn = await mongoose.connect(uri);
    console.log(`MongoDB connected: ${conn.connection.host}`);
    return conn;
  } catch (err) {
    if (uri.startsWith('mongodb+srv://') && err.message?.includes('querySrv ECONNREFUSED')) {
      dns.setServers(['8.8.8.8', '1.1.1.1']);
      const conn = await mongoose.connect(uri);
      console.log(`MongoDB connected: ${conn.connection.host}`);
      return conn;
    }
    throw err;
  }
}
