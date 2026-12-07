import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getFavorites, removeFavorite } from "../services/authService";

export default function Favorites() {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    getFavorites()
      .then((data) => setFavorites(data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const handleRemove = async (mealId) => {
    try {
      await removeFavorite(mealId);
      setFavorites((prev) => prev.filter((m) => m._id !== mealId));
    } catch (err) {
      console.error(err);
    }
  };

  if (loading)
    return (
      <p style={{ textAlign: "center", padding: "4rem", fontSize: "1.8rem" }}>
        Chargement...
      </p>
    );

  return (
    <section style={s.section}>
      <div style={s.container}>
        <span className="subheading">My list</span>
        <h2 className="heading-secondary" style={{ marginBottom: "4.8rem" }}>
          Mes Favoris ❤️
        </h2>

        {/* Empty state */}
        {favorites.length === 0 ? (
          <div style={s.empty}>
            <p style={{ fontSize: "5rem", marginBottom: "1.6rem" }}>💔</p>
            <p
              style={{
                fontSize: "2rem",
                fontWeight: "700",
                color: "#333",
                marginBottom: "0.8rem",
              }}
            >
              Aucun favori pour l'instant
            </p>
            <p
              style={{
                fontSize: "1.5rem",
                color: "#888",
                marginBottom: "3.2rem",
              }}
            >
              Explorez notre menu et sauvegardez vos plats préférés
            </p>
            <button style={s.btn} onClick={() => navigate("/menu")}>
              Voir le menu 🍔
            </button>
          </div>
        ) : (
          <div style={s.grid}>
            {favorites.map((meal) => (
              <div key={meal._id} style={s.card}>
                {/* Image */}
                <div style={s.imgBox}>
                  {meal.image ? (
                    <img src={`/${meal.image}`} alt={meal.name} style={s.img} />
                  ) : (
                    <div style={s.imgPlaceholder}>🍽️</div>
                  )}
                  {/* Bouton retirer */}
                  <button
                    style={s.heartBtn}
                    onClick={() => handleRemove(meal._id)}
                    title="Retirer des favoris"
                  >
                    ❤️
                  </button>
                </div>

                {/* Contenu */}
                <div style={s.content}>
                  <p style={s.mealName}>{meal.name}</p>
                  <p style={s.mealDesc}>{meal.description}</p>

                  <div style={s.meta}>
                    <span style={s.metaItem}>🔥 {meal.calories} cal</span>
                    <span style={s.metaItem}>⭐ {meal.rating?.toFixed(1)}</span>
                  </div>

                  <div style={s.footer}>
                    <span style={s.price}>{meal.price} DT</span>
                    <button
                      style={s.orderBtn}
                      onClick={() => navigate("/menu")}
                    >
                      Commander
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

const s = {
  section: {
    backgroundColor: "#fdf2e9",
    minHeight: "100vh",
    padding: "9.6rem 0",
  },
  container: { maxWidth: "120rem", margin: "0 auto", padding: "0 3.2rem" },
  empty: {
    textAlign: "center",
    padding: "6.4rem",
    backgroundColor: "#fff",
    borderRadius: "11px",
    boxShadow: "0 2.4rem 4.8rem rgba(0,0,0,0.075)",
  },
  btn: {
    padding: "1.2rem 2.4rem",
    backgroundColor: "#e67e22",
    color: "#fff",
    border: "none",
    borderRadius: "9px",
    fontSize: "1.8rem",
    fontWeight: "600",
    cursor: "pointer",
    fontFamily: "inherit",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(30rem, 1fr))",
    gap: "3.2rem",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: "11px",
    overflow: "hidden",
    boxShadow: "0 2.4rem 4.8rem rgba(0,0,0,0.075)",
    transition: "transform 0.3s",
  },
  imgBox: { position: "relative", height: "20rem", overflow: "hidden" },
  img: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    transition: "transform 0.4s",
  },
  imgPlaceholder: {
    width: "100%",
    height: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "4rem",
    backgroundColor: "#fdf2e9",
  },
  heartBtn: {
    position: "absolute",
    top: "1.2rem",
    right: "1.2rem",
    background: "rgba(255,255,255,0.9)",
    border: "none",
    borderRadius: "50%",
    width: "3.6rem",
    height: "3.6rem",
    fontSize: "1.6rem",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
  },
  content: { padding: "2.4rem" },
  mealName: {
    fontSize: "2rem",
    fontWeight: "700",
    color: "#333",
    marginBottom: "0.8rem",
  },
  mealDesc: {
    fontSize: "1.4rem",
    color: "#888",
    marginBottom: "1.6rem",
    lineHeight: "1.6",
  },
  meta: { display: "flex", gap: "1.6rem", marginBottom: "1.6rem" },
  metaItem: { fontSize: "1.3rem", color: "#666" },
  footer: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  price: { fontSize: "2rem", fontWeight: "700", color: "#e67e22" },
  orderBtn: {
    padding: "0.8rem 1.6rem",
    backgroundColor: "#e67e22",
    color: "#fff",
    border: "none",
    borderRadius: "9px",
    fontSize: "1.4rem",
    fontWeight: "600",
    cursor: "pointer",
    fontFamily: "inherit",
  },
};
