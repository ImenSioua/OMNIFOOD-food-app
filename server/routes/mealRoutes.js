import express from "express";
import auth from "../middleware/auth.js";
import admin from "../middleware/admin.js";
import {
  getAllMeals,
  getMealById,
  createMeal,
  updateMeal,
  deleteMeal,
} from "../controllers/mealController.js";

const router = express.Router();

// PUBLIC
router.get("/", getAllMeals);
router.get("/:id", getMealById);

// PROTÉGÉ JWT admin only
router.post("/", auth, admin, createMeal);
router.put("/:id", auth, admin, updateMeal);
router.delete("/:id", auth, admin, deleteMeal);

export default router;
