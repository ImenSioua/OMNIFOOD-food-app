import express from "express";
// ↓ ajoute updateProfile et changePassword à l'import existant
import {
  signup,
  login,
  getProfile,
  updateProfile,
  changePassword,
  getAddresses,
  addAddress,
  deleteAddress,
  forgotPassword,
  getFavorites,
  addFavorite,
  removeFavorite,
  //resetPassword,
} from "../controllers/userController.js";
import auth from "../middleware/auth.js";

const router = express.Router();

router.post("/signup", signup);
router.post("/login", login);
router.get("/profile", auth, getProfile);

// ↓ Ajoute ces 2 lignes nouvelles
router.put("/profile", auth, updateProfile);
router.put("/profile/password", auth, changePassword);
router.get("/addresses", auth, getAddresses);
router.post("/addresses", auth, addAddress);
router.delete("/addresses/:id", auth, deleteAddress);
router.post("/forgot-password", forgotPassword);
//router.put("/reset-password", resetPassword);
router.get("/favorites", auth, getFavorites);
router.post("/favorites/:mealId", auth, addFavorite);
router.delete("/favorites/:mealId", auth, removeFavorite);

export default router;
