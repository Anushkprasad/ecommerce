import dotenv from 'dotenv';
import connectDB from './config/db.js';
import Order from './models/Order.js';

dotenv.config();

const run = async () => {
  try {
    await connectDB();
    const orders = await Order.find().lean();
    const map = {};
    orders.forEach(o => {
      (o.items || []).forEach(item => {
        const id = item.productId?.toString();
        if (!id) return;
        if (!map[id]) map[id] = { ids: new Set(), names: new Set(), images: new Set(), prices: new Set() };
        map[id].ids.add(id);
        if (item.name) map[id].names.add(item.name);
        if (item.image) map[id].images.add(item.image);
        if (typeof item.price !== 'undefined') map[id].prices.add(item.price);
      });
    });
    for (const id of Object.keys(map)) {
      const entry = map[id];
      console.log('ID', id);
      console.log('  names', [...entry.names]);
      console.log('  images', [...entry.images].slice(0, 5));
      console.log('  prices', [...entry.prices]);
    }
    process.exit(0);
  } catch (err) {
    console.error('ERROR', err);
    process.exit(1);
  }
};

run();
