import 'dotenv/config';
import app from './app.js';
import { connectDB } from './config/db.js';
import Product from './models/Product.js';
import { seedProducts } from './data/seedProducts.js';

const PORT = process.env.PORT || 5000;

async function syncSeededProductImages() {
  const imageBySlug = new Map(seedProducts.map((p) => [p.slug, p.image]));
  const existing = await Product.find({ slug: { $in: Array.from(imageBySlug.keys()) } });

  const updates = existing
    .filter((doc) => {
      const target = imageBySlug.get(doc.slug);
      return target && doc.image !== target && (doc.image.endsWith('.svg') || doc.image.includes('images.unsplash.com'));
    })
    .map((doc) =>
      Product.updateOne({ _id: doc._id }, { $set: { image: imageBySlug.get(doc.slug) } })
    );

  if (updates.length > 0) {
    await Promise.all(updates);
    console.log(`Updated ${updates.length} product image path(s) to local stock photos.`);
  }
}

async function start() {
  try {
    await connectDB();
    await syncSeededProductImages();
    app.listen(PORT, () => {
      console.log(`API server listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

start();
