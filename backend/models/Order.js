import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    image: {
      type: String,
    },
    quantity: {
      type: Number,
      required: true,
    },
    price: {
      type: Number,
      required: true,
    },
  },
  { _id: false }
);

const addressSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
      required: true,
    },
    address: {
      type: String,
      required: true,
    },
    city: {
      type: String,
      required: true,
    },
    pincode: {
      type: String,
      required: true,
    },
  },
  { _id: false }
);

const timelineSchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ["pending", "confirmed", "shipped", "delivered", "cancelled"],
      required: true,
    },
    timestamp: {
      type: Date,
      required: true,
      default: Date.now,
    },
    note: {
      type: String,
      default: "",
    },
  },
  { _id: false }
);

const trackingTimelineSchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: [
        "Order Placed",
        "Order Confirmed",
        "Packed",
        "Picked Up by Courier",
        "In Transit",
        "Out for Delivery",
        "Delivered",
        "Cancelled",
      ],
      required: true,
    },
    location: {
      type: String,
      default: "",
    },
    timestamp: {
      type: Date,
      required: true,
      default: Date.now,
    },
    isCompleted: {
      type: Boolean,
      default: false,
    },
  },
  { _id: false }
);

const trackingSchema = new mongoose.Schema(
  {
    trackingId: {
      type: String,
      default: "",
    },
    courier: {
      type: String,
      default: "Standard Shipping",
    },
    trackingUrl: {
      type: String,
      default: "",
    },
    timeline: [trackingTimelineSchema],
  },
  { _id: false }
);

const estimatedDeliverySchema = new mongoose.Schema(
  {
    minDays: {
      type: Number,
      default: 3,
    },
    maxDays: {
      type: Number,
      default: 5,
    },
    expectedDate: {
      type: Date,
    },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderId: {
      type: String,
      unique: true,
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    items: [orderItemSchema],
    totalAmount: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "confirmed", "shipped", "delivered", "cancelled"],
      default: "pending",
    },
    timeline: [timelineSchema],
    tracking: trackingSchema,
    estimatedDelivery: estimatedDeliverySchema,
    shippingAddress: addressSchema,
    paymentMethod: {
      type: String,
      default: "COD",
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed"],
      default: "pending",
    },
  },
  {
    timestamps: true,
  }
);

const Order = mongoose.models.Order || mongoose.model("Order", orderSchema);

export default Order;
