import mongoose from "mongoose";

const MealSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String },
    image: { type: String },
    calories: { type: Number },
    nutriScore: { type: Number },
    rating: { type: Number, default: 0 },
    diets: { type: [String], default: [] },
    price: { type: Number, required: true },
    available: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export default mongoose.model("Meal", MealSchema);
