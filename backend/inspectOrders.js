import dotenv from 'dotenv';
import connectDB from './config/db.js';
import Order from './models/Order.js';

dotenv.config();

const run = async () => {
  try {
    await connectDB();
    const orders = await Order.find().lean();
    console.log('ORDER_COUNT', orders.length);
    orders.forEach((o, idx) => {
      console.log('--- ORDER', idx, 'id', o._id, 'status', o.status, 'items', o.items?.length);
      console.log(JSON.stringify(o.items || [], null, 2));
    });
  } catch (err) {
    console.error('ERROR', err);
  } finally {
    process.exit(0);
  }
};

run();
