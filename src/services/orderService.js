//import { getToken } from "./authService";

const BASE = "http://localhost:5000/api";
const getToken = () => localStorage.getItem("token");

const API = "http://localhost:5000/api/orders";

// ✅ AJOUT — notifications
export const getNotifications = async () => {
  const res = await fetch(`${BASE}/orders/notifications`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (!res.ok) throw new Error("Erreur notifications");
  return res.json();
};

export const markNotificationsRead = async () => {
  const res = await fetch(`${BASE}/orders/notifications/read`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (!res.ok) throw new Error("Erreur");
  return res.json();
};

// POST — client passe une commande
export const createOrder = async (orderData) => {
  const res = await fetch(API, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify(orderData),
  });
  return res.json();
};

// GET — client voit ses commandes
export const getMyOrders = async () => {
  const res = await fetch(`${API}/my`, {
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  });
  return res.json();
};

// GET — admin voit toutes les commandes
export const getAllOrders = async () => {
  const res = await fetch(API, {
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  });
  return res.json();
};

// PUT — admin change le statut
export const updateOrderStatus = async (id, status) => {
  const res = await fetch(`${API}/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify({ status }),
  });
  return res.json();
};
