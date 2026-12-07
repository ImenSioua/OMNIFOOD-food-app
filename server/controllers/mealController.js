import Meal from "../models/Meal.js";

// GET /api/meals — tous les repas
export const getAllMeals = async (req, res) => {
  try {
    const meals = await Meal.find({ available: true });
    res.json(meals);
  } catch {
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// GET /api/meals/:id — un repas
export const getMealById = async (req, res) => {
  try {
    const meal = await Meal.findById(req.params.id);
    if (!meal) return res.status(404).json({ message: "Repas non trouvé." });
    res.json(meal);
  } catch {
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// POST /api/meals — ajouter
export const createMeal = async (req, res) => {
  try {
    const meal = new Meal(req.body);
    await meal.save();
    res.status(201).json({ message: "Repas ajouté !", meal });
  } catch {
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// PUT /api/meals/:id — modifier
export const updateMeal = async (req, res) => {
  try {
    const meal = await Meal.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    if (!meal) return res.status(404).json({ message: "Repas non trouvé." });
    res.json({ message: "Repas mis à jour !", meal });
  } catch {
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// DELETE /api/meals/:id — supprimer
export const deleteMeal = async (req, res) => {
  try {
    await Meal.findByIdAndDelete(req.params.id);
    res.json({ message: "Repas supprimé." });
  } catch {
    res.status(500).json({ message: "Erreur serveur" });
  }
};
