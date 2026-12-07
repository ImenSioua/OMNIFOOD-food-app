import { getToken } from "./authService";

const API = "http://localhost:5000/api/reviews";

export const addReview = async (mealId, rating, comment) => {
  const res = await fetch(API, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify({ mealId, rating, comment }),
  });
  return res.json();
};

export const getMealReviews = async (mealId) => {
  const res = await fetch(`${API}/${mealId}`);
  return res.json();
};
