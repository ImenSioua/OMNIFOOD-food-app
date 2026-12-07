import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import config from "config";
import userRoutes from "./routes/userRoutes.js";
import mealRoutes from "./routes/mealRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";


const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Connexion MongoDB (TP slide 13)
const connectDB = async () => {
  try {
    await mongoose.connect(config.get("mongoURI"));
    console.log("✅ MongoDB connecté !");
  } catch (err) {
    console.error("❌ Erreur MongoDB :", err.message);
    process.exit(1);
  }
};
connectDB();

// Routes
app.get("/", (req, res) => {
  res.json({ message: "🍽️ Omnifood API running !" });
});
app.use("/api/users", userRoutes);
app.use("/api/meals", mealRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/reviews", reviewRoutes);


// Lancement
const PORT = config.get("port");
app.listen(PORT, () => {
  console.log(`🚀 Serveur sur http://localhost:${PORT}`);
});
