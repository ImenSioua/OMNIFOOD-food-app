import Review from "../models/Review.js";

// POST /api/reviews — ajouter un avis
export const addReview = async (req, res) => {
  try {
    const { mealId, rating, comment } = req.body;
    const review = new Review({
      meal: mealId,
      user: req.userId,
      rating,
      comment,
    });
    await review.save();
    res.status(201).json({ message: "Review added!", review });
  } catch {
    res.status(500).json({ message: "Server error" });
  }
};

// GET /api/reviews/:mealId — voir les avis d'un repas
export const getMealReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ meal: req.params.mealId })
      .populate("user", "name")
      .sort({ createdAt: -1 });
    res.json(reviews);
  } catch {
    res.status(500).json({ message: "Server error" });
  }
};
