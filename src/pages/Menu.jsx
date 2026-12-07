import { useEffect, useState, useMemo, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  MapContainer,
  TileLayer,
  Circle,
  useMapEvents,
  useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { addReview, getMealReviews } from "../services/reviewService";
import { isAuthenticated } from "../services/authService";
import {
  addFavorite,
  removeFavorite,
  getFavorites,
} from "../services/authService";

// Fix icône Leaflet (gardé même si plus utilisé directement, ne gêne pas)
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// ============================================================
// ✅ NOUVEAU FLUX CARTE — comme Glovo/Uber Eats
// La carte bouge, un marker FIXE reste au centre de l'écran.
// Quand le déplacement s'arrête, on récupère le centre de la carte
// et on fait un reverse geocoding pour afficher l'adresse exacte.
// ============================================================

// Reverse geocoding réutilisable — retourne un objet structuré
function reverseGeocode(lat, lng, onResult) {
  fetch(
    `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1`,
  )
    .then((res) => res.json())
    .then((data) => {
      if (data.address) {
        const road =
          data.address.road ||
          data.address.pedestrian ||
          data.address.footway ||
          "";
        const suburb =
          data.address.suburb ||
          data.address.city_district ||
          data.address.neighbourhood ||
          "";
        const city =
          data.address.town ||
          data.address.city ||
          data.address.village ||
          data.address.county ||
          "";
        const country = data.address.country || "Tunisia";
        onResult({
          road,
          suburb,
          city,
          country,
          display:
            [road || suburb, city].filter(Boolean).join(", ") ||
            "Position sélectionnée",
        });
      } else {
        // ✅ AJOUT — fallback si data.address est vide
        onResult({
          road: "",
          suburb: "",
          city: "Nabeul",
          country: "Tunisia",
          display: "Position sélectionnée (adresse non détaillée)",
        });
      }
    })
    .catch((err) => {
      console.log("Reverse geocode error:", err);
      // ✅ AJOUT — fallback en cas d'erreur réseau/CORS
      onResult({
        road: "",
        suburb: "",
        city: "Nabeul",
        country: "Tunisia",
        display: "Position sélectionnée",
      });
    });
}

// ✅ Composant qui écoute la fin du déplacement de la CARTE (pas du marker)
function MapCenterTracker({ onMoveEnd }) {
  const map = useMapEvents({
    moveend: () => {
      const center = map.getCenter();
      onMoveEnd([center.lat, center.lng]);
    },
  });
  return null;
}
// ✅ REMPLACE par ceci — ne vole que sur demande explicite (pas à chaque move utilisateur)
function MapFlyTo({ flyTrigger }) {
  const map = useMap();
  useEffect(() => {
    if (flyTrigger) {
      map.flyTo(flyTrigger, 17, { duration: 1 });
    }
  }, [flyTrigger, map]);
  return null;
}

// ✅ Barre de recherche d'adresse (Photon — précis au niveau rue)
function AddressSearchBar({ onSelect }) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (query.length < 3) {
      const t = setTimeout(() => setSuggestions([]), 0);
      return () => clearTimeout(t);
    }

    const timer = setTimeout(() => {
      setSearching(true);
      fetch(
        `https://photon.komoot.io/api/?q=${encodeURIComponent(
          query,
        )}&lang=fr&limit=6&lat=36.4561&lon=10.7376`, // biais Nabeul
      )
        .then((res) => res.json())
        .then((data) => {
          const results = (data.features || []).map((f) => ({
            lat: f.geometry.coordinates[1],
            lon: f.geometry.coordinates[0],
            name: f.properties.name,
            street: f.properties.street,
            city: f.properties.city,
            country: f.properties.country,
            display_name: [
              f.properties.name,
              f.properties.street,
              f.properties.city,
              f.properties.country,
            ]
              .filter(Boolean)
              .join(", "),
          }));
          setSuggestions(results);
          setSearching(false);
        })
        .catch(() => setSearching(false));
    }, 400);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSelect = (place) => {
    onSelect({
      coords: [parseFloat(place.lat), parseFloat(place.lon)],
      road: place.street || place.name || "",
      city: place.city || "Nabeul",
      country: place.country || "Tunisia",
    });
    setQuery(place.display_name.split(",").slice(0, 2).join(", "));
    setSuggestions([]);
  };

  return (
    <div style={{ position: "relative" }}>
      <div style={{ position: "relative" }}>
        <span
          style={{
            position: "absolute",
            left: "1.2rem",
            top: "50%",
            transform: "translateY(-50%)",
            fontSize: "1.4rem",
          }}
        >
          🔍
        </span>
        <input
          type="text"
          placeholder="Rechercher une rue, un quartier..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          style={{
            width: "100%",
            padding: "1rem 1rem 1rem 3.6rem",
            fontSize: "1.4rem",
            border: "2px solid #eee",
            borderRadius: "10px",
            fontFamily: "inherit",
            outline: "none",
            boxSizing: "border-box",
          }}
          onFocus={(e) => (e.target.style.borderColor = "#e67e22")}
          onBlur={(e) => (e.target.style.borderColor = "#eee")}
        />
        {searching && (
          <span
            style={{
              position: "absolute",
              right: "1.2rem",
              top: "50%",
              transform: "translateY(-50%)",
              fontSize: "1.2rem",
              color: "#aaa",
            }}
          >
            ⏳
          </span>
        )}
      </div>

      {suggestions.length > 0 && (
        <div
          style={{
            position: "absolute",
            top: "100%",
            left: 0,
            right: 0,
            backgroundColor: "#fff",
            border: "1px solid #eee",
            borderRadius: "10px",
            marginTop: "0.4rem",
            boxShadow: "0 4px 16px rgba(0,0,0,0.12)",
            zIndex: 10000,
            maxHeight: "20rem",
            overflowY: "auto",
          }}
        >
          {suggestions.map((place, idx) => (
            <div
              key={idx}
              onClick={() => handleSelect(place)}
              style={{
                padding: "1rem 1.2rem",
                cursor: "pointer",
                fontSize: "1.3rem",
                color: "#333",
                borderBottom:
                  idx < suggestions.length - 1 ? "1px solid #f5f5f5" : "none",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.backgroundColor = "#fef9f0")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.backgroundColor = "#fff")
              }
            >
              📍 {place.display_name}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const FILTERS = [
  { label: "All", icon: "🍽️" },
  { label: "vegetarian", icon: "🌱" },
  { label: "vegan", icon: "🥗" },
  { label: "gluten-free", icon: "🌾" },
  { label: "keto", icon: "💪" },
  { label: "paleo", icon: "🥩" },
  { label: "pescatarian", icon: "🐟" },
];

// Position du restaurant — Nabeul centre
const RESTAURANT_POSITION = [36.4561, 10.7376];
const DELIVERY_RADIUS_KM = 15;

// Distance Haversine en km
function getDistanceKm([lat1, lon1], [lat2, lon2]) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function Menu({
  cart = [],
  setCart = () => {},
  addToCart = () => {},
  removeFromCart = () => {},
}) {
  const [meals, setMeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  // ✅ NOUVEAU — position = centre actuel de la carte (où pointe le marker fixe)
  const [position, setPosition] = useState(RESTAURANT_POSITION);
  const [flyTarget, setFlyTarget] = useState(null); // ← AJOUTE ICI
  // ✅ NOUVEAU — adresse structurée (road, suburb, city, country, display)
  const [addressData, setAddressData] = useState({
    road: "",
    suburb: "",
    city: "Nabeul",
    country: "Tunisia",
    display: "📍 Localisation en cours...",
  });
  const [addressLoading, setAddressLoading] = useState(true);
  // ✅ NOUVEAU — adresse verrouillée après clic sur "Confirmer"
  const [isConfirmed, setIsConfirmed] = useState(false);

  const debounceRef = useRef(null);

  const [selectedMeal, setSelectedMeal] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [userRating, setUserRating] = useState(0);
  const [userComment, setUserComment] = useState("");
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [favorites, setFavorites] = useState([]);

  // ✅ Distance + zone de livraison en temps réel
  const distanceKm = useMemo(
    () => getDistanceKm(RESTAURANT_POSITION, position),
    [position],
  );
  const isInZone = distanceKm <= DELIVERY_RADIUS_KM;
  const estimatedMinutes = Math.round(15 + distanceKm * 3);
  // ✅ REMPLACE handleMapMoveEnd par cette version sécurisée
  const handleMapMoveEnd = useCallback((coords) => {
    setPosition(coords);
    setIsConfirmed(false);
    setAddressLoading(true);

    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      reverseGeocode(coords[0], coords[1], (data) => {
        setAddressData(data);
        setAddressLoading(false); // ✅ s'exécute toujours après la réponse
      });
    }, 300);
  }, []);
  // ✅ APRÈS
  const handleSearchSelect = (result) => {
    setPosition(result.coords);
    setFlyTarget(result.coords); // ✅ déclenche le vol uniquement ici
    setAddressData({
      road: result.road,
      suburb: "",
      city: result.city,
      country: result.country,
      display: [result.road, result.city].filter(Boolean).join(", "),
    });
    setAddressLoading(false);
    setIsConfirmed(false);
  };

  // ✅ GPS AUTO — détecte position utilisateur au chargement
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          setPosition([latitude, longitude]);
          setFlyTarget([latitude, longitude]); // ✅ ajoute cette ligne
          reverseGeocode(latitude, longitude, (data) => {
            setAddressData(data);
            setAddressLoading(false);
          });
        },
        () => {
          // Refus GPS → garde Nabeul centre par défaut
          reverseGeocode(
            RESTAURANT_POSITION[0],
            RESTAURANT_POSITION[1],
            (data) => {
              setAddressData(data);
              setAddressLoading(false);
            },
          );
        },
      );
    }
  }, []);

  // ✅ FETCH MEALS
  useEffect(() => {
    const controller = new AbortController();
    fetch("http://localhost:5000/api/meals", { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error("Server error");
        return res.json();
      })
      .then((data) => {
        if (Array.isArray(data)) setMeals(data);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name !== "AbortError") console.log("Meals error:", err);
        setLoading(false);
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!isAuthenticated()) return;
    getFavorites()
      .then((data) =>
        setFavorites(Array.isArray(data) ? data.map((m) => m._id) : []),
      )
      .catch(() => {});
  }, []);

  // SKELETON CARD
  const SkeletonCard = () => (
    <div
      style={{
        backgroundColor: "#fff",
        borderRadius: "16px",
        overflow: "hidden",
        boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
      }}
    >
      <div className="skeleton" style={{ width: "100%", height: "16rem" }} />
      <div style={{ padding: "1.6rem" }}>
        <div
          className="skeleton"
          style={{ height: "2rem", width: "70%", marginBottom: "1rem" }}
        />
        <div
          className="skeleton"
          style={{ height: "1.4rem", width: "90%", marginBottom: "0.6rem" }}
        />
        <div
          className="skeleton"
          style={{ height: "1.4rem", width: "60%", marginBottom: "1.6rem" }}
        />
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div className="skeleton" style={{ height: "2rem", width: "6rem" }} />
          <div
            className="skeleton"
            style={{ height: "3.2rem", width: "8rem", borderRadius: "100px" }}
          />
        </div>
      </div>
    </div>
  );

  const filteredMeals = useMemo(() => {
    let result =
      activeFilter === "All"
        ? meals
        : meals.filter((meal) => meal.diets?.includes(activeFilter));

    if (searchQuery.trim()) {
      result = result.filter((meal) =>
        meal.name.toLowerCase().includes(searchQuery.toLowerCase()),
      );
    }
    return result;
  }, [meals, activeFilter, searchQuery]);

  const total = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }, [cart]);

  const handleAddToCart = useCallback(
    (meal) => {
      addToCart(meal);
      toast.success(`${meal.name} ajouté au panier !`, { duration: 2000 });
    },
    [addToCart],
  );

  const handleOpenReviews = async (meal) => {
    setSelectedMeal(meal);
    setShowReviewModal(true);
    setUserRating(0);
    setUserComment("");
    const data = await getMealReviews(meal._id);
    setReviews(Array.isArray(data) ? data : []);
  };

  const handleSubmitReview = async () => {
    if (userRating === 0) {
      toast.error("Please select a rating!");
      return;
    }
    const data = await addReview(selectedMeal._id, userRating, userComment);
    if (data.review) {
      toast.success("Review added! ⭐");
      const updated = await getMealReviews(selectedMeal._id);
      setReviews(Array.isArray(updated) ? updated : []);
      setUserRating(0);
      setUserComment("");
    } else {
      toast.error(data.message || "Login required");
    }
  };

  // ✅ Bouton Checkout — n'est actif que si adresse confirmée + dans la zone
  const handleGoToCheckout = () => {
    if (!isInZone) {
      toast.error("❌ Cette adresse est hors de notre zone de livraison.");
      return;
    }
    if (!isConfirmed) {
      toast.error("📍 Veuillez confirmer votre adresse de livraison.");
      return;
    }
    navigate("/checkout", {
      state: {
        gpsLocation: {
          coords: position,
          street: addressData.road || addressData.suburb || addressData.display,
          city: addressData.city,
          country: addressData.country,
        },
      },
    });
  };

  return (
    <div
      className="menu-layout"
      style={{
        display: "flex",
        paddingTop: "0",
        minHeight: "100vh",
        backgroundColor: "#fafafa",
        fontFamily: "inherit",
      }}
    >
      {/* LEFT — MAIN CONTENT */}
      <div
        style={{
          flex: 1,
          padding: "3.2rem 4rem",
          overflowY: "auto",
          marginTop: "4 rem",
        }}
      >
        {/* BANNER */}
        <div
          style={{
            backgroundColor: "#fef9f0",
            borderRadius: "20px",
            padding: "0 4rem",
            marginBottom: "3.2rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            height: "15rem",
            overflow: "visible",
            position: "relative",
            boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
          }}
        >
          <img
            src="/img/meals/delivery.svg"
            alt="delivery"
            style={{
              height: "18rem",
              width: "18rem",
              objectFit: "contain",
              marginTop: "-3rem",
              marginLeft: "-2rem",
              flexShrink: 0,
            }}
          />
          <div style={{ flex: 1, padding: "0 3.2rem" }}>
            <p
              style={{
                fontSize: "2.4rem",
                fontWeight: "700",
                color: "#333",
                marginBottom: "0.8rem",
              }}
            >
              $0 delivery for 30 days! 🎉
            </p>
            <p style={{ fontSize: "1.4rem", color: "#aaa" }}>
              Free delivery fee for orders over 20 DT for 30 days
            </p>
          </div>
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              toast.success(
                "🎉 Livraison gratuite pour 30 jours ! Commande minimum 20 DT",
                { duration: 4000, icon: "🚚" },
              );
            }}
            style={{
              fontSize: "1.4rem",
              color: "#e67e22",
              fontWeight: "600",
              textDecoration: "none",
              whiteSpace: "nowrap",
              flexShrink: 0,
              cursor: "pointer",
            }}
          >
            Learn more {"→"}
          </a>
        </div>

        {/* TITRE + DELIVERY */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "2.4rem",
          }}
        >
          <h2 style={{ fontSize: "2.8rem", fontWeight: "700", color: "#333" }}>
            Meals 🍔
          </h2>
          <button
            style={{
              backgroundColor: "#e67e22",
              color: "#fff",
              border: "none",
              borderRadius: "100px",
              padding: "0.8rem 2rem",
              fontSize: "1.4rem",
              fontWeight: "600",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "0.8rem",
            }}
          >
            🕐 Delivery: Now ▾
          </button>
        </div>

        {/* SEARCH BAR MEALS */}
        <div style={{ position: "relative", marginBottom: "2.4rem" }}>
          <span
            style={{
              position: "absolute",
              left: "1.6rem",
              top: "50%",
              transform: "translateY(-50%)",
              fontSize: "1.8rem",
            }}
          >
            🔍
          </span>
          <input
            type="text"
            placeholder="Search meals..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: "100%",
              padding: "1.4rem 1.4rem 1.4rem 5rem",
              fontSize: "1.6rem",
              border: "2px solid #eee",
              borderRadius: "100px",
              fontFamily: "inherit",
              outline: "none",
              backgroundColor: "#fff",
              boxSizing: "border-box",
              transition: "border-color 0.3s",
            }}
            onFocus={(e) => (e.target.style.borderColor = "#e67e22")}
            onBlur={(e) => (e.target.style.borderColor = "#eee")}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              style={{
                position: "absolute",
                right: "1.6rem",
                top: "50%",
                transform: "translateY(-50%)",
                background: "none",
                border: "none",
                fontSize: "1.6rem",
                cursor: "pointer",
                color: "#aaa",
              }}
            >
              ✕
            </button>
          )}
        </div>

        {/* FILTRES RONDS */}
        <div
          style={{
            display: "flex",
            gap: "1.6rem",
            marginBottom: "3.2rem",
            overflowX: "auto",
            paddingBottom: "0.8rem",
          }}
        >
          {FILTERS.map((filter) => (
            <div
              key={filter.label}
              onClick={() => setActiveFilter(filter.label)}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "0.8rem",
                cursor: "pointer",
                minWidth: "9rem",
              }}
            >
              <div
                style={{
                  width: "8rem",
                  height: "8rem",
                  borderRadius: "50%",
                  backgroundColor:
                    activeFilter === filter.label ? "#e67e22" : "#fff",
                  border:
                    activeFilter === filter.label ? "none" : "1px solid #eee",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "3rem",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
                  transition: "all 0.3s",
                }}
              >
                {filter.icon}
              </div>
              <p
                style={{
                  fontSize: "1.2rem",
                  fontWeight: "600",
                  color: activeFilter === filter.label ? "#e67e22" : "#555",
                  textTransform: "capitalize",
                  textAlign: "center",
                }}
              >
                {filter.label}
              </p>
            </div>
          ))}
        </div>

        {/* EMPTY STATE */}
        {!loading && filteredMeals.length === 0 && (
          <p
            style={{
              fontSize: "1.8rem",
              color: "#888",
              textAlign: "center",
              padding: "4.8rem 0",
            }}
          >
            No meals available 😔
          </p>
        )}

        {/* GRID MEALS */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: loading
              ? "repeat(auto-fit, minmax(250px, 1fr))"
              : filteredMeals.length === 1
                ? "minmax(280px, 380px)"
                : filteredMeals.length === 2
                  ? "repeat(2, minmax(280px, 1fr))"
                  : "repeat(auto-fit, minmax(250px, 1fr))",
            gap: "2.4rem",
            justifyContent: "center",
            margin: "0 auto",
            maxWidth: !loading && filteredMeals.length <= 2 ? "800px" : "100%",
          }}
        >
          {loading
            ? Array(6)
                .fill(0)
                .map((_, i) => <SkeletonCard key={i} />)
            : filteredMeals.map((meal) => (
                <div
                  key={meal._id}
                  style={{
                    backgroundColor: "#fff",
                    borderRadius: "16px",
                    overflow: "hidden",
                    boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
                    transition: "transform 0.3s",
                    cursor: "pointer",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.transform = "translateY(-4px)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.transform = "translateY(0)")
                  }
                >
                  <div style={{ position: "relative" }}>
                    <img
                      src={`/${meal.image}`}
                      alt={meal.name}
                      loading="lazy"
                      style={{
                        width: "100%",
                        height: "16rem",
                        objectFit: "cover",
                      }}
                    />
                    <div
                      style={{
                        position: "absolute",
                        bottom: "1rem",
                        left: "1rem",
                        backgroundColor: "rgba(0,0,0,0.5)",
                        color: "#fff",
                        borderRadius: "100px",
                        padding: "0.3rem 1rem",
                        fontSize: "1.2rem",
                        fontWeight: "600",
                      }}
                    >
                      25-30 min
                    </div>

                    {isAuthenticated() && (
                      <button
                        onClick={async (e) => {
                          e.stopPropagation();
                          const isFav = favorites.includes(meal._id);
                          try {
                            if (isFav) {
                              await removeFavorite(meal._id);
                              setFavorites((prev) =>
                                prev.filter((id) => id !== meal._id),
                              );
                              toast.success("Retiré des favoris");
                            } else {
                              await addFavorite(meal._id);
                              setFavorites((prev) => [...prev, meal._id]);
                              toast.success("Ajouté aux favoris ❤️");
                            }
                          } catch (err) {
                            toast.error(err.message);
                          }
                        }}
                        style={{
                          position: "absolute",
                          top: "1rem",
                          right: "1rem",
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
                          transition: "transform 0.2s",
                        }}
                        onMouseEnter={(e) =>
                          (e.currentTarget.style.transform = "scale(1.1)")
                        }
                        onMouseLeave={(e) =>
                          (e.currentTarget.style.transform = "scale(1)")
                        }
                      >
                        {favorites.includes(meal._id) ? "❤️" : "🤍"}
                      </button>
                    )}
                  </div>

                  <div style={{ padding: "1.6rem" }}>
                    <p
                      style={{
                        fontSize: "1.8rem",
                        fontWeight: "700",
                        color: "#333",
                        marginBottom: "0.6rem",
                      }}
                    >
                      {meal.name}
                    </p>
                    <p
                      style={{
                        fontSize: "1.3rem",
                        color: "#888",
                        marginBottom: "1.2rem",
                      }}
                    >
                      ⭐ {meal.rating} &nbsp;·&nbsp; 🔥 {meal.calories} cal
                      &nbsp;·&nbsp;
                      {meal.diets.slice(0, 1).map((d) => ` ${d}`)}
                    </p>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <p
                        style={{
                          fontSize: "1.6rem",
                          fontWeight: "700",
                          color: "#333",
                        }}
                      >
                        {meal.price} DT
                      </p>

                      <div style={{ display: "flex", gap: "0.8rem" }}>
                        <button
                          onClick={() => handleOpenReviews(meal)}
                          style={{
                            backgroundColor: "#fff",
                            color: "#e67e22",
                            border: "1px solid #e67e22",
                            borderRadius: "100px",
                            padding: "0.6rem 1.2rem",
                            fontSize: "1.2rem",
                            fontWeight: "600",
                            cursor: "pointer",
                          }}
                        >
                          ⭐ Reviews
                        </button>
                        <button
                          onClick={() => handleAddToCart(meal)}
                          style={{
                            backgroundColor: "#e67e22",
                            color: "#fff",
                            border: "none",
                            borderRadius: "100px",
                            padding: "0.6rem 1.6rem",
                            fontSize: "1.3rem",
                            fontWeight: "600",
                            cursor: "pointer",
                          }}
                        >
                          + Add
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
        </div>
      </div>

      {/* RIGHT — CART */}
      <div
        className="cart-panel"
        style={{
          width: "55rem",
          minWidth: "45rem",
          backgroundColor: "#fff",
          borderLeft: "1px solid #f0f0f0",
          padding: "3.2rem 2.4rem",
          position: "sticky",
          top: "9.6rem",
          alignSelf: "flex-start", // ✅ AJOUT
          height: "auto", // ✅ CHANGÉ
          minHeight: "calc(100vh - 9.6rem)", // ✅ AJOUT
          overflowY: "visible", // ✅ CHANGÉ
        }}
      >
        <h3
          style={{
            fontSize: "3.2rem",
            fontWeight: "700",
            color: "#333",
            marginBottom: "2.4rem",
            lineHeight: 1.2,
          }}
        >
          My 😎
          <br />
          Order
        </h3>

        {/* ============================================== */}
        {/* ✅ NOUVELLE CARTE — flux Glovo/Uber Eats */}
        {/* ============================================== */}
        <div
          style={{
            borderRadius: "16px",
            overflow: "hidden",
            marginBottom: "1.2rem",
            boxShadow: "0 2px 12px rgba(0,0,0,0.1)",
            border: "1px solid #f0f0f0",
          }}
        >
          {/* Barre de recherche */}
          <div style={{ padding: "1.2rem 1.6rem", backgroundColor: "#fff" }}>
            <AddressSearchBar onSelect={handleSearchSelect} />
          </div>

          {/* Conteneur carte + marker fixe au centre */}
          <div style={{ position: "relative" }}>
            <MapContainer
              center={RESTAURANT_POSITION} // ✅ centre initial fixe, ne dépend plus de "position"
              zoom={15}
              style={{ height: "20rem", width: "100%" }}
              zoomControl={true}
              scrollWheelZoom={true}
              dragging={true}
              attributionControl={true}
            >
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

              <Circle
                center={RESTAURANT_POSITION}
                radius={DELIVERY_RADIUS_KM * 1000}
                pathOptions={{
                  color: "#e67e22",
                  fillColor: "#e67e22",
                  fillOpacity: 0.06,
                  weight: 2,
                }}
              />
              <MapFlyTo flyTrigger={flyTarget} />
              <MapCenterTracker onMoveEnd={handleMapMoveEnd} />
            </MapContainer>

            {/* ✅ Marker FIXE visuellement au centre de l'écran (pas un Marker Leaflet) */}
            <div
              style={{
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -100%)",
                fontSize: "3.6rem",
                pointerEvents: "none",
                zIndex: 500,
                filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.3))",
              }}
            >
              📍
            </div>

            {/* Indicateur "déplacez la carte" */}
            <div
              style={{
                position: "absolute",
                bottom: "0.8rem",
                left: "50%",
                transform: "translateX(-50%)",
                backgroundColor: "rgba(0,0,0,0.6)",
                color: "#fff",
                fontSize: "1.1rem",
                padding: "0.3rem 1rem",
                borderRadius: "100px",
                pointerEvents: "none",
              }}
            >
              Déplacez la carte pour ajuster
            </div>
          </div>

          {/* Footer — adresse détectée + bouton confirmer */}
          <div
            style={{
              padding: "1.4rem 1.6rem",
              backgroundColor: "#fff",
              borderTop: "1px solid #f5f5f5",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.8rem",
                marginBottom: "1rem",
              }}
            >
              <span style={{ fontSize: "1.6rem" }}>📍</span>
              <div style={{ flex: 1 }}>
                <p
                  style={{
                    fontSize: "1.4rem",
                    fontWeight: "700",
                    color: "#333",
                  }}
                >
                  {addressLoading
                    ? "📍 Localisation..."
                    : addressData.display || "Adresse inconnue"}
                </p>
                <p style={{ fontSize: "1.2rem", color: "#888" }}>
                  {addressData.city}, {addressData.country}
                </p>
              </div>
              {isConfirmed && <span style={{ fontSize: "1.8rem" }}>✅</span>}
            </div>

            <button
              onClick={() => {
                if (!isInZone) {
                  toast.error("❌ Adresse hors de la zone de livraison.");
                  return;
                }
                setIsConfirmed(true);
                toast.success("✅ Adresse confirmée !");
              }}
              disabled={addressLoading || isConfirmed}
              style={{
                width: "100%",
                padding: "0.9rem",
                fontSize: "1.4rem",
                fontWeight: "700",
                borderRadius: "10px",
                border: "none",
                cursor: addressLoading || isConfirmed ? "default" : "pointer",
                backgroundColor: isConfirmed
                  ? "#d4edda"
                  : addressLoading
                    ? "#eee"
                    : "#e67e22",
                color: isConfirmed
                  ? "#28a745"
                  : addressLoading
                    ? "#aaa"
                    : "#fff",
              }}
            >
              {isConfirmed
                ? "✅ Adresse confirmée"
                : addressLoading
                  ? "⏳ Localisation..."
                  : "Confirmer cette adresse"}
            </button>
          </div>
        </div>

        {/* Badge zone de livraison */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            backgroundColor: isInZone ? "#eafaf1" : "#fdedec",
            border: `1px solid ${isInZone ? "#51cf66" : "#e74c3c"}`,
            borderRadius: "12px",
            padding: "1.2rem 1.6rem",
            marginBottom: "2rem",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.8rem" }}>
            <span style={{ fontSize: "1.8rem" }}>{isInZone ? "✅" : "❌"}</span>
            <div>
              <p
                style={{
                  fontSize: "1.4rem",
                  fontWeight: "700",
                  color: isInZone ? "#28a745" : "#e74c3c",
                }}
              >
                {isInZone
                  ? "Livrable à cette adresse"
                  : "Hors zone de livraison"}
              </p>
              <p style={{ fontSize: "1.2rem", color: "#888" }}>
                {distanceKm.toFixed(1)} km du restaurant
              </p>
            </div>
          </div>
          {isInZone && (
            <span
              style={{
                fontSize: "1.3rem",
                fontWeight: "700",
                color: "#e67e22",
                backgroundColor: "#fff",
                padding: "0.4rem 1rem",
                borderRadius: "100px",
              }}
            >
              ⏱ {estimatedMinutes} min
            </span>
          )}
        </div>
        {/* ============================================== */}
        {/* FIN NOUVELLE CARTE */}
        {/* ============================================== */}

        {/* EMPTY CART */}
        {cart.length === 0 ? (
          <div style={{ textAlign: "center", padding: "3.2rem 0" }}>
            <p style={{ fontSize: "1.6rem", color: "#888" }}>
              Your cart is empty 😔
            </p>
            <p
              style={{ fontSize: "1.3rem", color: "#aaa", marginTop: "0.8rem" }}
            >
              Add meals from the menu!
            </p>
          </div>
        ) : (
          <>
            {cart.map((item) => (
              <div
                key={item._id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "1.4rem",
                  padding: "1.4rem 0",
                  borderBottom: "1px solid #f5f5f5",
                }}
              >
                <img
                  src={`/${item.image}`}
                  alt={item.name}
                  style={{
                    width: "5.6rem",
                    height: "5.6rem",
                    objectFit: "cover",
                    borderRadius: "12px",
                  }}
                />
                <div style={{ flex: 1 }}>
                  <p
                    style={{
                      fontSize: "1.4rem",
                      fontWeight: "600",
                      color: "#333",
                      marginBottom: "0.3rem",
                    }}
                  >
                    {item.name}
                  </p>
                  <p
                    style={{
                      fontSize: "1.4rem",
                      color: "#e67e22",
                      fontWeight: "700",
                    }}
                  >
                    {item.price * item.quantity} DT
                  </p>
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.8rem",
                  }}
                >
                  <button
                    onClick={() => {
                      if (item.quantity === 1) {
                        removeFromCart(item._id);
                      } else {
                        setCart((prev) =>
                          prev.map((cartItem) =>
                            cartItem._id === item._id
                              ? { ...cartItem, quantity: cartItem.quantity - 1 }
                              : cartItem,
                          ),
                        );
                      }
                    }}
                    style={{
                      width: "3rem",
                      height: "3rem",
                      borderRadius: "50%",
                      border: "1px solid #e67e22",
                      backgroundColor: "#fff",
                      fontSize: "1.8rem",
                      cursor: "pointer",
                      color: "#e67e22",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    −
                  </button>
                  <span
                    style={{
                      fontSize: "1.6rem",
                      fontWeight: "600",
                      minWidth: "2rem",
                      textAlign: "center",
                    }}
                  >
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => {
                      setCart((prev) =>
                        prev.map((cartItem) =>
                          cartItem._id === item._id
                            ? { ...cartItem, quantity: cartItem.quantity + 1 }
                            : cartItem,
                        ),
                      );
                    }}
                    style={{
                      width: "3rem",
                      height: "3rem",
                      borderRadius: "50%",
                      border: "1px solid #e67e22",
                      backgroundColor: "#fff",
                      fontSize: "1.8rem",
                      cursor: "pointer",
                      color: "#e67e22",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    +
                  </button>
                </div>
                <button
                  onClick={() => removeFromCart(item._id)}
                  style={{
                    background: "none",
                    border: "none",
                    fontSize: "1.6rem",
                    cursor: "pointer",
                    color: "#ccc",
                    padding: "0.5rem",
                  }}
                >
                  ✕
                </button>
              </div>
            ))}

            {/* DELIVERY */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "1.4rem 0",
                borderBottom: "1px solid #f5f5f5",
              }}
            >
              <div
                style={{ display: "flex", alignItems: "center", gap: "1.2rem" }}
              >
                <div
                  style={{
                    width: "4.8rem",
                    height: "4.8rem",
                    backgroundColor: "#fdf2e9",
                    borderRadius: "12px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "2rem",
                  }}
                >
                  🛵
                </div>
                <div>
                  <p style={{ fontSize: "1.4rem", color: "#888" }}>Delivery</p>
                  {total < 20 && (
                    <p style={{ fontSize: "1.1rem", color: "#e67e22" }}>
                      Plus que {Math.ceil(20 - total)} DT pour la livraison
                      gratuite
                    </p>
                  )}
                </div>
              </div>
              <p
                style={{
                  fontSize: "1.4rem",
                  fontWeight: "600",
                  color: total >= 20 ? "#51cf66" : "#e67e22",
                }}
              >
                {total >= 20 ? "Gratuit" : "3.50 DT"}
              </p>
            </div>

            {/* TOTAL */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "2rem 0",
                marginBottom: "1.6rem",
                borderTop: "2px solid #f5f5f5",
              }}
            >
              <p style={{ fontSize: "2rem", fontWeight: "700", color: "#333" }}>
                Total à payer:
              </p>
              <p
                style={{
                  fontSize: "2rem",
                  fontWeight: "700",
                  color: "#e67e22",
                }}
              >
                {total >= 20 ? total : total + 3.5} DT
              </p>
            </div>

            {/* CHECKOUT */}
            <button
              onClick={handleGoToCheckout}
              disabled={!isInZone || !isConfirmed}
              style={{
                width: "100%",
                backgroundColor: isInZone && isConfirmed ? "#e67e22" : "#ccc",
                color: "#fff",
                border: "none",
                borderRadius: "16px",
                padding: "1.6rem",
                fontSize: "1.6rem",
                fontWeight: "700",
                cursor: isInZone && isConfirmed ? "pointer" : "not-allowed",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.8rem",
              }}
            >
              {!isInZone
                ? "❌ Hors zone de livraison"
                : !isConfirmed
                  ? "📍 Confirmez l'adresse d'abord"
                  : "Checkout →"}
            </button>
          </>
        )}

        {/* Bouton flottant panier — mobile seulement */}
        <button
          className="cart-fab"
          onClick={() => {
            const panel = document.querySelector(".cart-panel");
            panel?.classList.toggle("cart-open");
          }}
          style={{
            display: "none",
            position: "fixed",
            bottom: "2.4rem",
            right: "2.4rem",
            width: "6.4rem",
            height: "6.4rem",
            borderRadius: "50%",
            backgroundColor: "#e67e22",
            color: "#fff",
            border: "none",
            fontSize: "2.4rem",
            cursor: "pointer",
            zIndex: 1000,
            boxShadow: "0 4px 16px rgba(230,126,34,0.5)",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          🛒
          {cart.length > 0 && (
            <span
              style={{
                position: "absolute",
                top: "-4px",
                right: "-4px",
                background: "#e74c3c",
                color: "#fff",
                borderRadius: "50%",
                width: "2rem",
                height: "2rem",
                fontSize: "1.1rem",
                fontWeight: "700",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {cart.length}
            </span>
          )}
        </button>
      </div>

      {/* MODAL REVIEWS */}
      {showReviewModal && selectedMeal && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999,
          }}
        >
          <div
            style={{
              backgroundColor: "#fff",
              borderRadius: "20px",
              padding: "3.2rem",
              width: "50rem",
              maxHeight: "80vh",
              overflowY: "auto",
              boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "2.4rem",
              }}
            >
              <div>
                <h3
                  style={{ fontSize: "2rem", fontWeight: "700", color: "#333" }}
                >
                  {selectedMeal.name}
                </h3>
                <p style={{ fontSize: "1.3rem", color: "#888" }}>
                  ⭐ {selectedMeal.rating} · {reviews.length} reviews
                </p>
              </div>
              <button
                onClick={() => setShowReviewModal(false)}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: "2.4rem",
                  cursor: "pointer",
                  color: "#888",
                }}
              >
                ✕
              </button>
            </div>

            <div
              style={{
                backgroundColor: "#fdf2e9",
                borderRadius: "12px",
                padding: "2rem",
                marginBottom: "2.4rem",
              }}
            >
              <p
                style={{
                  fontSize: "1.5rem",
                  fontWeight: "700",
                  color: "#333",
                  marginBottom: "1.2rem",
                }}
              >
                Leave a review
              </p>

              <div
                style={{
                  display: "flex",
                  gap: "0.8rem",
                  marginBottom: "1.2rem",
                }}
              >
                {[1, 2, 3, 4, 5].map((star) => (
                  <span
                    key={star}
                    onClick={() => setUserRating(star)}
                    style={{
                      fontSize: "2.8rem",
                      cursor: "pointer",
                      color: star <= userRating ? "#e67e22" : "#ddd",
                      transition: "color 0.2s",
                    }}
                  >
                    ★
                  </span>
                ))}
              </div>

              <textarea
                placeholder="Share your experience..."
                value={userComment}
                onChange={(e) => setUserComment(e.target.value)}
                rows={3}
                style={{
                  width: "100%",
                  padding: "1.2rem",
                  fontSize: "1.4rem",
                  border: "2px solid #eee",
                  borderRadius: "12px",
                  fontFamily: "inherit",
                  resize: "none",
                  outline: "none",
                  marginBottom: "1.2rem",
                  boxSizing: "border-box",
                }}
                onFocus={(e) => (e.target.style.borderColor = "#e67e22")}
                onBlur={(e) => (e.target.style.borderColor = "#eee")}
              />

              <button
                onClick={handleSubmitReview}
                style={{
                  width: "100%",
                  backgroundColor: "#e67e22",
                  color: "#fff",
                  border: "none",
                  borderRadius: "12px",
                  padding: "1.2rem",
                  fontSize: "1.5rem",
                  fontWeight: "700",
                  cursor: "pointer",
                }}
              >
                Submit Review ⭐
              </button>
            </div>

            {reviews.length === 0 ? (
              <p
                style={{
                  textAlign: "center",
                  color: "#888",
                  fontSize: "1.4rem",
                }}
              >
                No reviews yet — be the first! 🌟
              </p>
            ) : (
              reviews.map((review) => (
                <div
                  key={review._id}
                  style={{
                    padding: "1.6rem 0",
                    borderBottom: "1px solid #f5f5f5",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginBottom: "0.6rem",
                    }}
                  >
                    <p
                      style={{
                        fontSize: "1.4rem",
                        fontWeight: "700",
                        color: "#333",
                      }}
                    >
                      👤 {review.user?.name || "User"}
                    </p>
                    <p style={{ fontSize: "1.3rem", color: "#e67e22" }}>
                      {"★".repeat(review.rating)}
                      {"☆".repeat(5 - review.rating)}
                    </p>
                  </div>
                  {review.comment && (
                    <p style={{ fontSize: "1.3rem", color: "#666" }}>
                      {review.comment}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Menu;
