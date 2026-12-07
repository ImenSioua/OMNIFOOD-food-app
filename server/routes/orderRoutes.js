import express from "express";
import {
  createOrder,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
  getNotifications,
  markNotificationsRead,
} from "../controllers/orderController.js";
import auth from "../middleware/auth.js";
import admin from "../middleware/admin.js";

const router = express.Router();

// Client — passer une commande
router.post("/", auth, createOrder);

// Client — voir ses commandes
router.get("/my", auth, getMyOrders);

// Admin — voir toutes les commandes
router.get("/", auth, admin, getAllOrders);

// Admin — changer statut
router.put("/:id", auth, admin, updateOrderStatus);
router.get("/notifications", auth, getNotifications);
router.put("/notifications/read", auth, markNotificationsRead);

export default router;
