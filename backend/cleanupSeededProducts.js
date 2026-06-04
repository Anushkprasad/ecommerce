import dotenv from "dotenv";
import connectDB from "./config/db.js";
import Product from "./models/product.js";

dotenv.config();

await connectDB();

const seededTitles = [
  "Wireless Headphones Pro",
  "USB-C Cable 2M",
  "Smart Watch Ultra",
  "Mechanical Keyboard",
  "4K Webcam",
  "Portable SSD 1TB",
  "Gaming Mouse",
  "Phone Tripod Stand",
  "Bluetooth Speaker",
  "Phone Case Premium",
  "Wireless Charger Pad",
  "USB Hub 7-in-1",
  "Screen Protector Glass",
  "Laptop Cooling Pad",
  "Phone Stand Adjustable",
];

const cleanup = async () => {
  try {
    const result = await Product.deleteMany({ title: { $in: seededTitles } });
    console.log(`✅ Deleted ${result.deletedCount} seeded products.`);
  } catch (error) {
    console.error("❌ Cleanup error:", error);
  } finally {
    process.exit(0);
  }
};

await cleanup();
