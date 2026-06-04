import dotenv from "dotenv";
import connectDB from "./config/db.js";
import Product from "./models/product.js";

dotenv.config();

await connectDB();

const sampleProducts = [
  {
    title: "Wireless Headphones Pro",
    description: "Premium noise-cancelling wireless headphones with 30-hour battery life.",
    price: 1999,
    category: "Laptops",
    image: "https://via.placeholder.com/250?text=Headphones",
    stock: 50,
  },
  {
    title: "USB-C Cable 2M",
    description: "High-quality USB-C charging and data transfer cable.",
    price: 499,
    category: "Accessories",
    image: "https://via.placeholder.com/250?text=Cable",
    stock: 100,
  },
  {
    title: "Smart Watch Ultra",
    description: "Advanced fitness tracking smartwatch with heart rate monitor.",
    price: 3499,
    category: "Phones",
    image: "https://via.placeholder.com/250?text=SmartWatch",
    stock: 40,
  },
  {
    title: "Mechanical Keyboard",
    description: "RGB mechanical gaming keyboard with custom switches.",
    price: 2499,
    category: "Laptops",
    image: "https://via.placeholder.com/250?text=Keyboard",
    stock: 35,
  },
  {
    title: "4K Webcam",
    description: "Professional 4K webcam with auto-focus and built-in microphone.",
    price: 4999,
    category: "Laptops",
    image: "https://via.placeholder.com/250?text=Webcam",
    stock: 25,
  },
  {
    title: "Portable SSD 1TB",
    description: "Ultra-fast portable solid state drive with 550MB/s transfer speed.",
    price: 5999,
    category: "Phones",
    image: "https://via.placeholder.com/250?text=SSD",
    stock: 30,
  },
  {
    title: "Gaming Mouse",
    description: "High-precision gaming mouse with adjustable DPI settings.",
    price: 1299,
    category: "Laptops",
    image: "https://via.placeholder.com/250?text=Mouse",
    stock: 45,
  },
  {
    title: "Phone Tripod Stand",
    description: "Adjustable phone tripod for content creation and video calls.",
    price: 799,
    category: "Accessories",
    image: "https://via.placeholder.com/250?text=Tripod",
    stock: 60,
  },
  {
    title: "Bluetooth Speaker",
    description: "Portable waterproof Bluetooth speaker with 12-hour battery.",
    price: 2299,
    category: "Phones",
    image: "https://via.placeholder.com/250?text=Speaker",
    stock: 55,
  },
  {
    title: "Phone Case Premium",
    description: "Durable and stylish protective phone case with shock absorption.",
    price: 599,
    category: "Accessories",
    image: "https://via.placeholder.com/250?text=PhoneCase",
    stock: 80,
  },
  {
    title: "Wireless Charger Pad",
    description: "Fast wireless charging pad compatible with all Qi-enabled devices.",
    price: 1199,
    category: "Accessories",
    image: "https://via.placeholder.com/250?text=Charger",
    stock: 70,
  },
  {
    title: "USB Hub 7-in-1",
    description: "Multi-port USB hub with high-speed data transfer and charging.",
    price: 1899,
    category: "Laptops",
    image: "https://via.placeholder.com/250?text=USBHub",
    stock: 40,
  },
  {
    title: "Screen Protector Glass",
    description: "Tempered glass screen protector with high transparency.",
    price: 299,
    category: "Accessories",
    image: "https://via.placeholder.com/250?text=ScreenProtector",
    stock: 120,
  },
  {
    title: "Laptop Cooling Pad",
    description: "Laptop cooling pad with adjustable fan speed for better performance.",
    price: 1699,
    category: "Laptops",
    image: "https://via.placeholder.com/250?text=CoolingPad",
    stock: 30,
  },
  {
    title: "Phone Stand Adjustable",
    description: "Foldable and adjustable phone stand for desk and travel.",
    price: 699,
    category: "Accessories",
    image: "https://via.placeholder.com/250?text=PhoneStand",
    stock: 90,
  },
];

const seedProducts = async () => {
  try {
    const existingCount = await Product.countDocuments();

    if (existingCount === 0) {
      await Product.insertMany(sampleProducts);
      console.log("✅ Products seeded successfully!");
    } else {
      console.log(
        "⚠️ Products already exist in the database. Seeder will not overwrite existing data."
      );
    }
  } catch (error) {
    console.error("❌ Seed error:", error);
  } finally {
    process.exit(0);
  }
};

await seedProducts();
