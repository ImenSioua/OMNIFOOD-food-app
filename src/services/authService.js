const API_URL = "http://localhost:5000/api/users";

// Register — slide 8 du TP2
export const register = async (name, email, password) => {
  const res = await fetch(`${API_URL}/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password }),
  });
  const data = await res.json();

  // ✅ AJOUT : Sauvegarder token et user si succès
  if (res.ok && data.token) {
    saveToken(data.token);
    saveUser(data.user);
  }

  return data;
};

// Login — slide 34 du TP2
export const login = async (email, password) => {
  const res = await fetch(`${API_URL}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();

  // ✅ AJOUT : Sauvegarder token et user si succès
  if (res.ok && data.token) {
    saveToken(data.token);
    saveUser(data.user);
  }

  return data;
};

// Sauvegarder le token
export const saveToken = (token) => {
  localStorage.setItem("token", token);
};

// Récupérer le token
export const getToken = () => {
  return localStorage.getItem("token");
};

// Déconnexion
export const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};

// Vérifier si connecté
export const isAuthenticated = () => {
  return !!localStorage.getItem("token");
};

// ✅ Fonction utilitaire pour gérer la redirection après login/register
export const handleAuthSuccess = (token, navigate) => {
  if (token) {
    saveToken(token);
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
    if (navigate) {
      navigate("/");
    }
  }
};

// ✅ Fonction pour récupérer l'utilisateur connecté (optionnel)
export const getCurrentUser = () => {
  const token = getToken();
  if (!token) return null;

  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(window.atob(base64));
    return payload;
  } catch (error) {
    console.error("Erreur lors du décodage du token:", error);
    return null;
  }
};

// ========== AJOUTS NÉCESSAIRES POUR PROTECTED ROUTE ==========

// ✅ Sauvegarder l'utilisateur complet (avec rôle)
export const saveUser = (user) => {
  localStorage.setItem("user", JSON.stringify(user));
};

// ✅ Récupérer l'utilisateur stocké
export const getUser = () => {
  const userStr = localStorage.getItem("user");
  if (!userStr) return null;
  try {
    return JSON.parse(userStr);
  } catch {
    return null;
  }
};

// ✅ Vérifier si l'utilisateur est admin
export const isAdmin = () => {
  const user = getUser();
  return user?.role === "admin";
};

// ========== PROFIL ==========

// GET /api/users/profile
export const getProfile = async () => {
  const res = await fetch(`${API_URL}/profile`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (!res.ok) throw new Error("Erreur chargement profil");
  return res.json();
};

// PUT /api/users/profile — modifier nom/email
export const updateProfile = async (data) => {
  const res = await fetch(`${API_URL}/profile`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify(data),
  });
  const result = await res.json();
  if (!res.ok) throw new Error(result.message);
  // Mettre à jour le user dans localStorage
  if (result.user) saveUser(result.user);
  return result;
};

// PUT /api/users/profile/password — changer mot de passe
export const changePassword = async (data) => {
  const res = await fetch(`${API_URL}/profile/password`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify(data),
  });
  const result = await res.json();
  if (!res.ok) throw new Error(result.message);
  return result;
};

// ========== ADRESSES ==========

// GET /api/users/addresses
export const getAddresses = async () => {
  const res = await fetch(`${API_URL}/addresses`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (!res.ok) throw new Error("Erreur chargement adresses");
  return res.json();
};

// POST /api/users/addresses
export const addAddress = async (data) => {
  const res = await fetch(`${API_URL}/addresses`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify(data),
  });
  const result = await res.json();
  if (!res.ok) throw new Error(result.message);
  return result;
};

// DELETE /api/users/addresses/:id
export const deleteAddress = async (id) => {
  const res = await fetch(`${API_URL}/addresses/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  const result = await res.json();
  if (!res.ok) throw new Error(result.message);
  return result;
};

// ========== MOT DE PASSE OUBLIÉ ==========

// POST /api/users/forgot-password
export const forgotPassword = async (email) => {
  const res = await fetch(`${API_URL}/forgot-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message);
  return data;
};

// PUT /api/users/reset-password
export const resetPassword = async (token, newPassword) => {
  const res = await fetch(`${API_URL}/reset-password`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token, newPassword }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message);
  return data;
};

// ========== FAVORIS ==========

// GET /api/users/favorites
export const getFavorites = async () => {
  const res = await fetch(`${API_URL}/favorites`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (!res.ok) throw new Error("Erreur chargement favoris");
  return res.json();
};

// POST /api/users/favorites/:mealId
export const addFavorite = async (mealId) => {
  const res = await fetch(`${API_URL}/favorites/${mealId}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message);
  return data;
};

// DELETE /api/users/favorites/:mealId
export const removeFavorite = async (mealId) => {
  const res = await fetch(`${API_URL}/favorites/${mealId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message);
  return data;
};
