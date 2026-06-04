import dotenv from 'dotenv';
import connectDB from './config/db.js';
import Product from './models/product.js';
import Order from './models/Order.js';

dotenv.config();

const run = async () => {
  try {
    await connectDB();
    const products = await Product.find().sort({ createdAt: 1 }).lean();
    console.log('PRODUCT_COUNT', products.length);
    console.log(JSON.stringify(products.map(p => ({ title: p.title, price: p.price, category: p.category, image: p.image, createdAt: p.createdAt })), null, 2));
    const orders = await Order.find().lean();
    console.log('ORDER_COUNT', orders.length);
    if (orders.length) {
      const names = orders.flatMap(o => o.items.map(i => i.name));
      console.log(JSON.stringify(names, null, 2));
    }
  } catch (err) {
    console.error('ERROR', err);
  } finally {
    process.exit(0);
  }
};

run();
