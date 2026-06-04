import mongoose from "mongoose";
import PDFDocument from "pdfkit";
import Order from "../models/Order.js";
import Cart from "../models/Cart.js";
import Product from "../models/product.js";

const generateOrderId = () => {
  const now = new Date();
  const date = now.toISOString().slice(0, 10).replace(/-/g, "");
  const random = Math.floor(100 + Math.random() * 900);
  return `ORD-${date}-${random}`;
};

const normalizeAddress = (address) => ({
  name: address.fullName || address.name || "Customer",
  phone: address.phone || "",
  address: address.addressLine || address.address || address.street || address.location || "",
  city: address.city || "",
  pincode: address.pincode || address.zip || address.postalCode || "",
});

const getStatusFilter = (status) => {
  if (!status || status === "all") return undefined;
  if (status === "active") return ["pending", "confirmed", "shipped"];
  return [status.toLowerCase()];
};

const calculateEstimatedDelivery = () => {
  const expectedDate = new Date();
  expectedDate.setDate(expectedDate.getDate() + 5);
  return {
    minDays: 3,
    maxDays: 5,
    expectedDate,
  };
};

const generateTrackingId = () => {
  const carriers = ["DTDC", "DELHIVERY", "BLUEDART"];
  const carrier = carriers[Math.floor(Math.random() * carriers.length)];
  const random = Math.random().toString(36).substring(2, 15).toUpperCase() + Math.random().toString(36).substring(2, 15).toUpperCase();
  return `${carrier}${random}IN`.substring(0, 20);
};

export const placeOrder = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { address, shippingAddress, paymentMethod = "COD" } = req.body;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const selectedAddress = shippingAddress || address;
    if (
      !selectedAddress ||
      !selectedAddress.fullName && !selectedAddress.name ||
      !selectedAddress.phone ||
      !selectedAddress.city ||
      !selectedAddress.pincode
    ) {
      return res.status(400).json({ message: "Complete shipping address is required" });
    }

    const cart = await Cart.findOne({ userId }).populate("items.productId");
    if (!cart || !cart.items || cart.items.length === 0) {
      return res.status(400).json({ message: "Cart is empty" });
    }

    for (const item of cart.items) {
      if (!item.productId) {
        return res.status(400).json({ message: "One or more products are not available" });
      }
      if (item.productId.stock < item.quantity) {
        return res.status(400).json({ message: `${item.productId.title} is out of stock` });
      }
    }

    const orderItems = cart.items.map((item) => ({
      productId: item.productId._id,
      name: item.productId.title,
      image: item.productId.image,
      quantity: item.quantity,
      price: item.productId.price,
    }));

    const totalAmount = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

    for (const item of cart.items) {
      await Product.findByIdAndUpdate(item.productId._id, {
        $inc: { stock: -item.quantity },
      });
    }

    const order = new Order({
      orderId: generateOrderId(),
      userId,
      items: orderItems,
      totalAmount,
      status: "pending",
      shippingAddress: normalizeAddress(selectedAddress),
      paymentMethod,
      paymentStatus: paymentMethod.toLowerCase() === "cod" ? "pending" : "paid",
      estimatedDelivery: calculateEstimatedDelivery(),
      tracking: {
        trackingId: generateTrackingId(),
        courier: ["Delhivery", "DTDC", "Blue Dart"][Math.floor(Math.random() * 3)],
        trackingUrl: `https://tracking.example.com/track`,
        timeline: [
          {
            status: "Order Placed",
            location: "Order Confirmation",
            timestamp: new Date(),
            isCompleted: true,
          },
        ],
      },
      timeline: [
        {
          status: "pending",
          note: "Order created",
        },
      ],
    });

    await order.save();

    cart.items = [];
    await cart.save();

    return res.status(201).json({
      success: true,
      message: "Order placed successfully",
      orderId: order.orderId,
      order,
    });
  } catch (error) {
    console.error("PLACE ORDER ERROR:", error);
    return res.status(500).json({ message: error.message || "Internal server error" });
  }
};

export const getOrders = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { status, page = 1, limit = 10, startDate, endDate, search } = req.query;
    const filter = { userId };

    const statusFilter = getStatusFilter(status);
    if (statusFilter) {
      filter.status = statusFilter.length === 1 ? statusFilter[0] : { $in: statusFilter };
    }

    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        filter.createdAt.$lte = end;
      }
    }

    if (search) {
      const regex = new RegExp(search, "i");
      filter.$or = [{ orderId: regex }, { "items.name": regex }];
    }

    const pageNumber = Math.max(1, parseInt(page, 10) || 1);
    const pageSize = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));

    const totalCount = await Order.countDocuments(filter);
    const orders = await Order.find(filter)
      .sort({ createdAt: -1 })
      .skip((pageNumber - 1) * pageSize)
      .limit(pageSize)
      .lean();

    return res.json({
      orders,
      totalCount,
      page: pageNumber,
      totalPages: Math.max(1, Math.ceil(totalCount / pageSize)),
    });
  } catch (error) {
    console.error("GET ORDERS ERROR:", error);
    return res.status(500).json({ message: error.message || "Internal server error" });
  }
};

export const getOrdersByUser = async (req, res) => {
  try {
    const { userId } = req.params;
    if (!userId) {
      return res.status(400).json({ message: "User ID is required" });
    }

    if (!req.user || req.user.id !== userId) {
      return res.status(403).json({ message: "Forbidden" });
    }

    const orders = await Order.find({ userId })
      .sort({ createdAt: -1 })
      .populate("items.productId")
      .lean();

    return res.json({ success: true, orders });
  } catch (error) {
    console.error("GET ORDERS ERROR:", error);
    return res.status(500).json({ message: error.message || "Internal server error" });
  }
};

export const getOrderById = async (req, res) => {
  try {
    const { orderId } = req.params;

    let order = await Order.findOne({ orderId }).populate("items.productId").lean();
    if (!order && mongoose.isValidObjectId(orderId)) {
      order = await Order.findById(orderId).populate("items.productId").lean();
    }

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (!req.user || order.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: "Forbidden" });
    }

    return res.json({ order });
  } catch (error) {
    console.error("GET ORDER ERROR:", error);
    return res.status(500).json({ message: error.message || "Internal server error" });
  }
};

const buildInvoicePdf = (doc, order) => {
  doc.fontSize(20).text("Invoice", { align: "center" });
  doc.moveDown();

  doc.fontSize(12).text(`Order Number: ${order.orderId}`);
  doc.text(`Placed On: ${new Date(order.createdAt).toLocaleString()}`);
  doc.text(`Status: ${order.status}`);
  doc.text(`Payment Method: ${order.paymentMethod}`);
  doc.text(`Payment Status: ${order.paymentStatus}`);

  doc.moveDown();
  doc.fontSize(14).text("Shipping Address:");
  doc.fontSize(12).text(`${order.shippingAddress.name}`);
  doc.text(`${order.shippingAddress.address}`);
  doc.text(`${order.shippingAddress.city} • ${order.shippingAddress.pincode}`);
  doc.text(`Phone: ${order.shippingAddress.phone}`);

  doc.moveDown();
  doc.fontSize(14).text("Products:");
  doc.moveDown(0.25);

  order.items.forEach((item, index) => {
    const productName = item.name || item.productId?.title || "Product";
    doc.fontSize(12).text(`${index + 1}. ${productName}`);
    doc.text(`   Quantity: ${item.quantity}   Price: ₹${item.price}`);
    doc.moveDown(0.25);
  });

  doc.moveDown();
  doc.fontSize(14).text(`Total Paid: ₹${order.totalAmount}`, { align: "right" });
  doc.moveDown();
  doc.fontSize(11).fillColor("gray").text("Thank you for shopping with us.", { align: "center" });
};

export const getInvoice = async (req, res) => {
  try {
    const { orderId } = req.params;

    let order = await Order.findOne({ orderId }).populate("items.productId").lean();
    if (!order && mongoose.isValidObjectId(orderId)) {
      order = await Order.findById(orderId).populate("items.productId").lean();
    }

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (!req.user || order.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: "Forbidden" });
    }

    const doc = new PDFDocument({ size: "A4", margin: 48 });
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=invoice-${order.orderId || order._id}.pdf`
    );

    doc.pipe(res);
    buildInvoicePdf(doc, order);
    doc.end();
  } catch (error) {
    console.error("INVOICE ERROR:", error);
    return res.status(500).json({ message: error.message || "Internal server error" });
  }
};

export const getTracking = async (req, res) => {
  try {
    const { orderId } = req.params;

    let order = await Order.findOne({ orderId }).lean();
    if (!order && mongoose.isValidObjectId(orderId)) {
      order = await Order.findById(orderId).lean();
    }

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (!req.user || order.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: "Forbidden" });
    }

    const tracking = order.tracking || {
      trackingId: "N/A",
      courier: "Standard Shipping",
      trackingUrl: "",
      timeline: [],
    };

    const currentStatus = tracking.timeline?.[tracking.timeline.length - 1]?.status || "Order Placed";

    return res.json({
      orderId: order.orderId,
      ...tracking,
      currentStatus,
      estimatedDelivery: order.estimatedDelivery,
      orderStatus: order.status,
    });
  } catch (error) {
    console.error("GET TRACKING ERROR:", error);
    return res.status(500).json({ message: error.message || "Internal server error" });
  }
};
