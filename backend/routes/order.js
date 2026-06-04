import express from "express";
import rateLimit from "express-rate-limit";
import { requireAuth } from "../middleware/authMiddleware.js";
import {
  placeOrder,
  getOrders,
  getOrdersByUser,
  getOrderById,
  getInvoice,
  getTracking,
} from "../controllers/orderController.js";

const router = express.Router();

const orderLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many order requests from this IP, please try again later." },
});

router.use(orderLimiter);

router.post("/place", requireAuth, placeOrder);
router.get("/", requireAuth, getOrders);
router.get("/user/:userId", requireAuth, getOrdersByUser);
router.get("/:orderId/invoice", requireAuth, getInvoice);
router.get("/:orderId/tracking", requireAuth, getTracking);
router.get("/:orderId", requireAuth, getOrderById);

export default router;
