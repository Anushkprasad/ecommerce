import dotenv from 'dotenv';
import connectDB from './config/db.js';
import Product from './models/product.js';
import Order from './models/Order.js';

dotenv.config();

const run = async () => {
  try {
    await connectDB();
    const orders = await Order.find().lean();
    const ids = new Set();
    orders.forEach(o => {
      (o.items || []).forEach(item => {
        if (item.productId) ids.add(item.productId.toString());
      });
    });
    const idList = [...ids];
    console.log('DISTINCT_ORDER_PRODUCT_IDS', idList.length);
    const products = await Product.find({ _id: { $in: idList } }).lean();
    console.log('FOUND_PRODUCTS', products.length);
    const missing = idList.filter(id => !products.some(p => p._id.toString() === id));
    console.log('MISSING_PRODUCT_IDS', missing);
    products.forEach(p => console.log(p._id.toString(), p.title, p.category, p.price));
  } catch (err) {
    console.error('ERROR', err);
  } finally {
    process.exit(0);
  }
};

run();
