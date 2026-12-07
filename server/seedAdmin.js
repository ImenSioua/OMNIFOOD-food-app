import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "./models/User.js";
import config from "config";

const seedAdmin = async () => {
  try {
    await mongoose.connect(config.get("mongoURI"));

    // Vérifier si admin existe déjà
    const existingAdmin = await User.findOne({ email: "admin@omnifood.com" });

    if (!existingAdmin) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash("admin123", salt);

      const admin = new User({
        name: "Administrator",
        email: "admin@omnifood.com",
        password: hashedPassword,
        role: "admin",
      });

      await admin.save();
      console.log("✅ Admin créé avec succès !");
      console.log("📧 Email: admin@omnifood.com");
      console.log("🔑 Mot de passe: admin123");
    } else {
      console.log("ℹ️ L'admin existe déjà");
    }

    process.exit();
  } catch (error) {
    console.error("❌ Erreur:", error);
    process.exit(1);
  }
};

seedAdmin();
