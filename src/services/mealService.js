import { getToken } from "./authService";

const API = "http://localhost:5000/api/meals";

// GET tous les repas
export const getAllMeals = async (diet = "") => {
  const url = diet ? `${API}?diet=${diet}` : API;
  const res = await fetch(url);
  return res.json();
};

// GET un repas par ID
export const getMealById = async (id) => {
  const res = await fetch(`${API}/${id}`);
  return res.json();
};

// POST ajouter un repas
export const createMeal = async (mealData) => {
  const res = await fetch(API, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify(mealData),
  });
  return res.json();
};

// PUT modifier un repas
export const updateMeal = async (id, mealData) => {
  const res = await fetch(`${API}/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify(mealData),
  });
  return res.json();
};

// DELETE supprimer un repas
export const deleteMeal = async (id) => {
  const res = await fetch(`${API}/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  });
  return res.json();
};
