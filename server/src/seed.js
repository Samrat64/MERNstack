import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import Product from './models/Product.js';
import User from './models/User.js';
import { seedProducts } from './data/seedProducts.js';

async function seed() {
  try {
    await connectDB();

    await Product.deleteMany({});
    const insertedProducts = await Product.insertMany(seedProducts);

    // Ensure demo customer and admin accounts exist without wiping existing user orders
    const demoAccounts = [
      {
        name: 'Demo Customer',
        email: 'demo@auracraft.dev',
        password: 'password123',
        role: 'customer',
      },
      {
        name: 'Store Admin',
        email: 'admin@auracraft.dev',
        password: 'password123',
        role: 'admin',
      },
    ];

    for (const account of demoAccounts) {
      const exists = await User.findOne({ email: account.email });
      if (!exists) {
        await User.create(account);
      }
    }

    console.log(`Seeded ${insertedProducts.length} products and verified demo accounts.`);
    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exit(1);
  }
}

seed();
