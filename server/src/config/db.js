import dns from 'node:dns';
import mongoose from 'mongoose';

const globalCache = globalThis.__mongooseCache || { conn: null, promise: null };
globalThis.__mongooseCache = globalCache;

/**
 * Connect to MongoDB using MONGO_URI from environment variables.
 * Reuses cached connections across serverless invocations and falls back
 * to public DNS servers if local DNS refuses SRV lookups.
 */
export async function connectDB() {
  if (globalCache.conn && mongoose.connection.readyState === 1) {
    return globalCache.conn;
  }

  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error('MONGO_URI is not defined in environment variables.');
  }

  if (!globalCache.promise) {
    globalCache.promise = mongoose.connect(uri).catch(async (err) => {
      if (uri.startsWith('mongodb+srv://') && err.message?.includes('querySrv ECONNREFUSED')) {
        dns.setServers(['8.8.8.8', '1.1.1.1']);
        return mongoose.connect(uri);
      }
      globalCache.promise = null;
      throw err;
    });
  }

  globalCache.conn = await globalCache.promise;
  return globalCache.conn;
}
