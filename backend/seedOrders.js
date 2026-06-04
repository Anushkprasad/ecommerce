import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import connectDB from "./config/db.js";
import User from "./models/User.js";
import Product from "./models/product.js";
import Order from "./models/Order.js";

dotenv.config();

await connectDB();

const ensureUser = async () => {
  let user = await User.findOne({ email: "samplecustomer@example.com" });
  if (!user) {
    const password = await bcrypt.hash("Password123", 10);
    user = await User.create({
      name: "Sample Customer",
      email: "samplecustomer@example.com",
      phone: "9999999999",
      password,
    });
  }
  return user;
};

const ensureProducts = async () => {
  const existing = await Product.find({}).limit(5);
  if (existing.length >= 5) {
    return existing;
  }

  const sampleProducts = [
    {
      title: "Wireless Headphones",
      description: "Comfortable over-ear sound.",
      price: 1999,
      category: "Electronics",
      image: "https://via.placeholder.com/250?text=Headphones",
      stock: 50,
    },
    {
      title: "Modern Office Chair",
      description: "Ergonomic seating for work.",
      price: 4599,
      category: "Furniture",
      image: "https://via.placeholder.com/250?text=Chair",
      stock: 30,
    },
    {
      title: "Smart Watch",
      description: "Track fitness and notifications.",
      price: 3499,
      category: "Wearables",
      image: "https://via.placeholder.com/250?text=Watch",
      stock: 40,
    },
    {
      title: "Leather Wallet",
      description: "Premium build with RFID protection.",
      price: 899,
      category: "Accessories",
      image: "https://via.placeholder.com/250?text=Wallet",
      stock: 80,
    },
    {
      title: "Bluetooth Speaker",
      description: "Portable sound with deep bass.",
      price: 1599,
      category: "Audio",
      image: "https://via.placeholder.com/250?text=Speaker",
      stock: 60,
    },
  ];

  return Product.insertMany(sampleProducts);
};

const createOrders = async (user, products) => {
  await Order.deleteMany({ userId: user._id });

  const generateTrackingId = () => {
    const carriers = ["DTDC", "DELHIVERY", "BLUEDART"];
    const carrier = carriers[Math.floor(Math.random() * carriers.length)];
    const random = Math.random().toString(36).substring(2, 15).toUpperCase() + Math.random().toString(36).substring(2, 15).toUpperCase();
    return `${carrier}${random}IN`.substring(0, 20);
  };

  const orders = [
    {
      orderId: "ORD-20240512-001",
      userId: user._id,
      items: [
        { productId: products[0]._id, name: products[0].title, image: products[0].image, quantity: 1, price: products[0].price },
        { productId: products[3]._id, name: products[3].title, image: products[3].image, quantity: 2, price: products[3].price },
      ],
      totalAmount: products[0].price + products[3].price * 2,
      status: "delivered",
      shippingAddress: {
        name: "Sample Customer",
        phone: "9999999999",
        address: "123 Demo Street",
        city: "Mumbai",
        pincode: "400001",
      },
      paymentMethod: "Credit Card",
      paymentStatus: "paid",
      estimatedDelivery: {
        minDays: 3,
        maxDays: 5,
        expectedDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      },
      tracking: {
        trackingId: generateTrackingId(),
        courier: "Delhivery",
        trackingUrl: "https://tracking.delhivery.com",
        timeline: [
          { status: "Order Placed", location: "Order Confirmation", timestamp: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000), isCompleted: true },
          { status: "Order Confirmed", location: "Warehouse", timestamp: new Date(Date.now() - 11 * 24 * 60 * 60 * 1000), isCompleted: true },
          { status: "Packed", location: "Warehouse", timestamp: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000), isCompleted: true },
          { status: "Picked Up by Courier", location: "Courier Hub", timestamp: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000), isCompleted: true },
          { status: "In Transit", location: "In Transit", timestamp: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000), isCompleted: true },
          { status: "Out for Delivery", location: "Local Hub", timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), isCompleted: true },
          { status: "Delivered", location: "Delivery Address", timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), isCompleted: true },
        ],
      },
      timeline: [
        { status: "pending", timestamp: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000), note: "Order placed" },
        { status: "confirmed", timestamp: new Date(Date.now() - 11 * 24 * 60 * 60 * 1000), note: "Order confirmed" },
        { status: "shipped", timestamp: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000), note: "Shipped from warehouse" },
        { status: "delivered", timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), note: "Delivered to customer" },
      ],
    },
    {
      orderId: "ORD-20240601-002",
      userId: user._id,
      items: [
        { productId: products[1]._id, name: products[1].title, image: products[1].image, quantity: 1, price: products[1].price },
      ],
      totalAmount: products[1].price,
      status: "shipped",
      shippingAddress: {
        name: "Sample Customer",
        phone: "9999999999",
        address: "123 Demo Street",
        city: "Mumbai",
        pincode: "400001",
      },
      paymentMethod: "Cash on Delivery",
      paymentStatus: "pending",
      estimatedDelivery: {
        minDays: 3,
        maxDays: 5,
        expectedDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      },
      tracking: {
        trackingId: generateTrackingId(),
        courier: "DTDC",
        trackingUrl: "https://tracking.dtdc.com",
        timeline: [
          { status: "Order Placed", location: "Order Confirmation", timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000), isCompleted: true },
          { status: "Order Confirmed", location: "Warehouse", timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), isCompleted: true },
          { status: "Packed", location: "Warehouse", timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), isCompleted: true },
          { status: "Picked Up by Courier", location: "Courier Hub", timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), isCompleted: true },
          { status: "In Transit", location: "In Transit", timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000), isCompleted: true },
        ],
      },
      timeline: [
        { status: "pending", timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000), note: "Order placed" },
        { status: "confirmed", timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), note: "Order confirmed" },
        { status: "shipped", timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), note: "Shipped" },
      ],
    },
    {
      orderId: "ORD-20240605-003",
      userId: user._id,
      items: [
        { productId: products[2]._id, name: products[2].title, image: products[2].image, quantity: 1, price: products[2].price },
      ],
      totalAmount: products[2].price,
      status: "confirmed",
      shippingAddress: {
        name: "Sample Customer",
        phone: "9999999999",
        address: "123 Demo Street",
        city: "Mumbai",
        pincode: "400001",
      },
      paymentMethod: "UPI",
      paymentStatus: "paid",
      estimatedDelivery: {
        minDays: 3,
        maxDays: 5,
        expectedDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
      },
      tracking: {
        trackingId: generateTrackingId(),
        courier: "Blue Dart",
        trackingUrl: "https://tracking.bluedart.com",
        timeline: [
          { status: "Order Placed", location: "Order Confirmation", timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), isCompleted: true },
          { status: "Order Confirmed", location: "Warehouse", timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), isCompleted: true },
        ],
      },
      timeline: [
        { status: "pending", timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), note: "Order placed" },
        { status: "confirmed", timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), note: "Order confirmed" },
      ],
    },
    {
      orderId: "ORD-20240607-004",
      userId: user._id,
      items: [
        { productId: products[4]._id, name: products[4].title, image: products[4].image, quantity: 1, price: products[4].price },
      ],
      totalAmount: products[4].price,
      status: "pending",
      shippingAddress: {
        name: "Sample Customer",
        phone: "9999999999",
        address: "123 Demo Street",
        city: "Mumbai",
        pincode: "400001",
      },
      paymentMethod: "Cash on Delivery",
      paymentStatus: "pending",
      estimatedDelivery: {
        minDays: 3,
        maxDays: 5,
        expectedDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      },
      tracking: {
        trackingId: generateTrackingId(),
        courier: "Delhivery",
        trackingUrl: "https://tracking.delhivery.com",
        timeline: [
          { status: "Order Placed", location: "Order Confirmation", timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000), isCompleted: true },
        ],
      },
      timeline: [
        { status: "pending", timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000), note: "Order placed" },
      ],
    },
    {
      orderId: "ORD-20240608-005",
      userId: user._id,
      items: [
        { productId: products[0]._id, name: products[0].title, image: products[0].image, quantity: 1, price: products[0].price },
      ],
      totalAmount: products[0].price,
      status: "cancelled",
      shippingAddress: {
        name: "Sample Customer",
        phone: "9999999999",
        address: "123 Demo Street",
        city: "Mumbai",
        pincode: "400001",
      },
      paymentMethod: "Credit Card",
      paymentStatus: "failed",
      estimatedDelivery: {
        minDays: 3,
        maxDays: 5,
        expectedDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      },
      tracking: {
        trackingId: generateTrackingId(),
        courier: "Standard Shipping",
        trackingUrl: "",
        timeline: [
          { status: "Order Placed", location: "Order Confirmation", timestamp: new Date(Date.now() - 36 * 60 * 60 * 1000), isCompleted: true },
        ],
      },
      timeline: [
        { status: "pending", timestamp: new Date(Date.now() - 36 * 60 * 60 * 1000), note: "Order placed" },
        { status: "cancelled", timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000), note: "Order cancelled" },
      ],
    },
  ];

  await Order.insertMany(orders);
};

const seed = async () => {
  try {
    const user = await ensureUser();
    const products = await ensureProducts();

    await createOrders(user, products);
    console.log("Sample order data seeded successfully.");
  } catch (error) {
    console.error("Seed error:", error);
  } finally {
    process.exit(0);
  }
};

await seed();
