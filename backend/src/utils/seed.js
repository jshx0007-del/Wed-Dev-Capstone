// Usage: npm run seed   (creates an admin user + sample products if they don't exist)
require('dotenv').config();
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const User = require('../models/User');
const Product = require('../models/Product');

const sample = [
  ['Wireless Headphones', 'Over-ear Bluetooth headphones', 2999, 25, 'Electronics', 'https://picsum.photos/seed/headphones/400/300'],
  ['Smart Watch', 'Fitness tracking smart watch', 4499, 15, 'Electronics', 'https://picsum.photos/seed/watch/400/300'],
  ['Running Shoes', 'Lightweight running shoes', 2199, 40, 'Fashion', 'https://picsum.photos/seed/shoes/400/300'],
  ['Denim Jacket', 'Classic blue denim jacket', 1799, 30, 'Fashion', 'https://picsum.photos/seed/jacket/400/300'],
  ['Coffee Maker', '12-cup drip coffee maker', 3299, 12, 'Home', 'https://picsum.photos/seed/coffee/400/300'],
  ['Desk Lamp', 'LED desk lamp with dimmer', 899, 50, 'Home', 'https://picsum.photos/seed/lamp/400/300'],
  ['JavaScript Handbook', 'Beginner to advanced JS', 599, 100, 'Books', 'https://picsum.photos/seed/book1/400/300'],
  ['Clean Code', 'A handbook of agile craftsmanship', 799, 60, 'Books', 'https://picsum.photos/seed/book2/400/300'],
  ['Yoga Mat', 'Non-slip 6mm yoga mat', 699, 45, 'Sports', 'https://picsum.photos/seed/yoga/400/300'],
  ['Dumbbell Set', 'Adjustable 20kg dumbbell set', 3499, 10, 'Sports', 'https://picsum.photos/seed/dumbbell/400/300'],
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const email = process.env.ADMIN_EMAIL || 'admin@shopeasy.com';
  let admin = await User.findOne({ email });
  if (!admin) {
    const password = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'Admin@123', Number(process.env.BCRYPT_ROUNDS) || 10);
    admin = await User.create({ name: 'Admin', email, password, role: 'admin' });
    console.log(`Admin created: ${email}`);
  } else console.log('Admin already exists');

  if ((await Product.countDocuments()) === 0) {
    await Product.insertMany(
      sample.map(([name, description, price, stock, category, imageUrl]) => ({
        name, description, price, stock, category, imageUrl, createdBy: admin._id,
      }))
    );
    console.log('Sample products inserted');
  }
  await mongoose.disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
