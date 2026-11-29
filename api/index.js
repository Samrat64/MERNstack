import app from '../server/src/app.js';
import { connectDB } from '../server/src/config/db.js';

export default async function handler(req, res) {
  try {
    await connectDB();
    return app(req, res);
  } catch (err) {
    console.error('API handler error:', err.message);
    return res.status(500).json({ message: 'Database connection failed' });
  }
}
