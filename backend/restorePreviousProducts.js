import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import Product from './models/product.js';

dotenv.config();

const products = [
  {
    _id: new mongoose.Types.ObjectId('69cb7d46ed5809efd7c474ad'),
    title: 'Macbook Air M2',
    description: 'Lightweight Apple laptop with M2 chip.',
    price: 85000,
    category: 'Laptops',
    image: 'https://th.bing.com/th/id/OIP.7JEw5nHxhMUbfSz8-zZTJgHaEK?w=276&h=180&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3',
    stock: 30,
  },
  {
    _id: new mongoose.Types.ObjectId('69cb895ded5809efd7c474c8'),
    title: 'Lenovo IdeaPad Slim 5',
    description: 'Slim, powerful laptop for everyday productivity.',
    price: 62000,
    category: 'Laptops',
    image: 'https://th.bing.com/th/id/OIP.aAsRQOVgKsHAmGUhlWimgQHaHa?w=165&h=180&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3',
    stock: 25,
  },
  {
    _id: new mongoose.Types.ObjectId('69cb8870ed5809efd7c474be'),
    title: 'HP Pavilion 15',
    description: 'Reliable mid-range laptop for work and entertainment.',
    price: 65000,
    category: 'Laptops',
    image: 'https://th.bing.com/th/id/OIP.27qI8nDJa-FBCL30d0d8TgHaGK?w=156&h=180&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3',
    stock: 20,
  },
  {
    _id: new mongoose.Types.ObjectId('69cb88efed5809efd7c474c4'),
    title: 'Dell Inspiron 14',
    description: 'Compact and powerful laptop for daily use.',
    price: 58000,
    category: 'Laptops',
    image: 'https://th.bing.com/th/id/OIP.FsOrIJyhzbq_oPN8pNQaygHaE9?w=208&h=180&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3',
    stock: 18,
  },
  {
    _id: new mongoose.Types.ObjectId('69cb89c6ed5809efd7c474cc'),
    title: 'ASUS Vivobook 15',
    description: 'Affordable laptop with good performance for students.',
    price: 55000,
    category: 'Laptops',
    image: 'https://via.placeholder.com/250?text=ASUS+Vivobook+15',
    stock: 22,
  },
  {
    _id: new mongoose.Types.ObjectId('69cb8bceed5809efd7c474dc'),
    title: 'Restored Product A',
    description: 'Recovered from previous orders. Please update details.',
    price: 59999,
    category: 'Electronics',
    image: 'https://via.placeholder.com/250?text=Recovered+Item+A',
    stock: 12,
  },
  {
    _id: new mongoose.Types.ObjectId('69cb8acded5809efd7c474d4'),
    title: 'Restored Product B',
    description: 'Recovered from previous orders. Please update details.',
    price: 78999,
    category: 'Electronics',
    image: 'https://via.placeholder.com/250?text=Recovered+Item+B',
    stock: 10,
  },
  {
    _id: new mongoose.Types.ObjectId('69cb8b5ded5809efd7c474d8'),
    title: 'Restored Product C',
    description: 'Recovered from previous orders. Please update details.',
    price: 18999,
    category: 'Electronics',
    image: 'https://via.placeholder.com/250?text=Recovered+Item+C',
    stock: 15,
  },
  {
    _id: new mongoose.Types.ObjectId('69cb8a53ed5809efd7c474d0'),
    title: 'Restored Product D',
    description: 'Recovered from previous orders. Please update details.',
    price: 79999,
    category: 'Electronics',
    image: 'https://via.placeholder.com/250?text=Recovered+Item+D',
    stock: 8,
  },
  {
    _id: new mongoose.Types.ObjectId('69cb8c58ed5809efd7c474e4'),
    title: 'Restored Product E',
    description: 'Recovered from previous orders. Please update details.',
    price: 32999,
    category: 'Electronics',
    image: 'https://via.placeholder.com/250?text=Recovered+Item+E',
    stock: 14,
  },
  {
    _id: new mongoose.Types.ObjectId('69cb8c16ed5809efd7c474e0'),
    title: 'Restored Product F',
    description: 'Recovered from previous orders. Please update details.',
    price: 68999,
    category: 'Electronics',
    image: 'https://via.placeholder.com/250?text=Recovered+Item+F',
    stock: 9,
  },
];

const run = async () => {
  try {
    await connectDB();
    await Product.deleteMany({});
    await Product.insertMany(products);
    console.log('✅ Restored previous product documents.');
  } catch (err) {
    console.error('❌ Restore failed:', err);
  } finally {
    process.exit(0);
  }
};

run();
