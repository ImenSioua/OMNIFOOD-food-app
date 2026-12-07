import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
    plan: {
      type: String,
      enum: ["starter", "complete", "none"],
      default: "none",
    },
    dietPreferences: { type: [String], default: [] },
    address: {
      street: { type: String, default: "" },
      city: { type: String, default: "" },
      country: { type: String, default: "" },
    },
    // ✅ AJOUT — adresses multiples
    addresses: [
      {
        label: { type: String, default: "Maison" },
        street: { type: String, required: true },
        city: { type: String, required: true },
      },
    ],

    // ✅ AJOUT — favoris
    favorites: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Meal",
        default: [],
      },
    ],

    // ✅ AJOUT — reset mot de passe
    resetPasswordToken: { type: String },
    resetPasswordExpire: { type: Date },
  },
  { timestamps: true },
);

export default mongoose.model("User", UserSchema);
