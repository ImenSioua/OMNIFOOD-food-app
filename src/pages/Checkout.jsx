import { useNavigate, useLocation } from "react-router-dom";
import { createOrder } from "../services/orderService";
import toast from "react-hot-toast";
import { useState } from "react";

function Checkout({ cart, clearCart }) {
  const navigate = useNavigate();
  const location = useLocation();

  // ✅ Source unique de vérité — adresse confirmée sur la carte (Menu.jsx)
  const gpsData = location.state?.gpsLocation || null;

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [phone, setPhone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cash");

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryFee = total > 20 ? 0 : 3.5;
  const finalTotal = total + deliveryFee;

  const handleOrder = async (e) => {
    e.preventDefault();

    if (cart.length === 0) {
      setError("Votre panier est vide");
      toast.error("Votre panier est vide");
      return;
    }

    if (!gpsData?.coords) {
      setError("Veuillez sélectionner et confirmer une adresse sur la carte");
      toast.error("📍 Adresse de livraison manquante");
      navigate("/menu");
      return;
    }

    const confirm = window.confirm("✅ Confirmer votre commande ?");
    if (!confirm) return;

    setLoading(true);
    setError("");

    const orderData = {
      meals: cart.map((item) => ({ meal: item._id, quantity: item.quantity })),
      totalPrice: finalTotal,
      deliveryAddress: {
        // ✅ EXCLUSIVEMENT les données confirmées sur la carte
        street: gpsData.street || gpsData.city,
        city: gpsData.city,
        country: gpsData.country || "Tunisia",
        phoneNumber: phone,
        location: { lat: gpsData.coords[0], lng: gpsData.coords[1] },
      },
      paymentMethod: paymentMethod,
    };

    const data = await createOrder(orderData);

    if (data.order) {
      clearCart();
      toast.success("✅ Commande passée avec succès !");
      navigate("/orders");
    } else {
      toast.error(data.message || "Une erreur est survenue");
      setError(data.message || "Something went wrong.");
    }
    setLoading(false);
  };

  // ✅ Si l'utilisateur arrive ici sans être passé par la carte → bloque l'accès
  if (!gpsData?.coords) {
    return (
      <div
        style={{
          paddingTop: "6rem",
          minHeight: "100vh",
          backgroundColor: "#fafafa",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            backgroundColor: "#fff",
            borderRadius: "16px",
            padding: "4rem",
            textAlign: "center",
            boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
            maxWidth: "50rem",
          }}
        >
          <p style={{ fontSize: "4rem", marginBottom: "1.6rem" }}>📍</p>
          <p
            style={{
              fontSize: "1.8rem",
              fontWeight: "700",
              color: "#333",
              marginBottom: "0.8rem",
            }}
          >
            Aucune adresse confirmée
          </p>
          <p
            style={{
              fontSize: "1.4rem",
              color: "#888",
              marginBottom: "2.4rem",
            }}
          >
            Veuillez sélectionner et confirmer votre adresse de livraison sur la
            carte avant de continuer.
          </p>
          <button
            onClick={() => navigate("/menu")}
            style={{
              padding: "1.4rem 3.2rem",
              fontSize: "1.6rem",
              fontWeight: "700",
              borderRadius: "12px",
              border: "none",
              backgroundColor: "#e67e22",
              color: "#fff",
              cursor: "pointer",
            }}
          >
            ← Retour au Menu
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        paddingTop: "6rem",
        minHeight: "100vh",
        backgroundColor: "#fafafa",
      }}
    >
      <div
        style={{
          maxWidth: "80rem",
          margin: "0 auto",
          padding: "4.8rem 3.2rem",
        }}
      >
        {/* TITRE */}
        <div style={{ marginBottom: "4.8rem" }}>
          <span className="subheading">Order</span>
          <h2 className="heading-secondary" style={{ marginBottom: "0" }}>
            Confirm your order 🛵
          </h2>
        </div>

        {/* RÉSUMÉ COMMANDE */}
        <div
          style={{
            backgroundColor: "#fff",
            borderRadius: "16px",
            padding: "3.2rem",
            marginBottom: "3.2rem",
            boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
          }}
        >
          <h3
            style={{
              fontSize: "2rem",
              fontWeight: "700",
              color: "#333",
              marginBottom: "2.4rem",
            }}
          >
            🛒 Order Summary
          </h3>

          {cart.map((item) => (
            <div
              key={item._id}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "1.6rem",
                padding: "1.2rem 0",
                borderBottom: "1px solid #f5f5f5",
              }}
            >
              <img
                src={`/${item.image}`}
                alt={item.name}
                style={{
                  width: "6rem",
                  height: "6rem",
                  objectFit: "cover",
                  borderRadius: "12px",
                }}
              />
              <div style={{ flex: 1 }}>
                <p
                  style={{
                    fontSize: "1.6rem",
                    fontWeight: "600",
                    color: "#333",
                  }}
                >
                  {item.quantity} x {item.name}
                </p>
              </div>
              <p
                style={{
                  fontSize: "1.6rem",
                  fontWeight: "700",
                  color: "#e67e22",
                }}
              >
                {item.price * item.quantity} DT
              </p>
            </div>
          ))}

          {/* DELIVERY */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              padding: "1.2rem 0",
              borderBottom: "1px solid #f5f5f5",
            }}
          >
            <p style={{ fontSize: "1.6rem", color: "#888" }}>🛵 Delivery</p>
            <p
              style={{
                fontSize: "1.6rem",
                color: deliveryFee === 0 ? "#51cf66" : "#e67e22",
                fontWeight: "600",
              }}
            >
              {deliveryFee === 0 ? "Free" : `${deliveryFee} DT`}
            </p>
          </div>

          {/* TOTAL */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              padding: "1.6rem 0",
            }}
          >
            <p style={{ fontSize: "2rem", fontWeight: "700", color: "#333" }}>
              Total
            </p>
            <p
              style={{ fontSize: "2rem", fontWeight: "700", color: "#e67e22" }}
            >
              {finalTotal} DT
            </p>
          </div>
        </div>

        {/* ADRESSE — VERROUILLÉE, LECTURE SEULE */}
        <div
          style={{
            backgroundColor: "#fff",
            borderRadius: "16px",
            padding: "3.2rem",
            marginBottom: "3.2rem",
            boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
          }}
        >
          <h3
            style={{
              fontSize: "2rem",
              fontWeight: "700",
              color: "#333",
              marginBottom: "2.4rem",
              display: "flex",
              alignItems: "center",
              gap: "1rem",
            }}
          >
            <span style={{ fontSize: "2.4rem" }}>📍</span> Delivery Address
          </h3>

          {/* ✅ Adresse confirmée — affichage uniquement, non modifiable */}
          <div
            style={{
              backgroundColor: "#eafaf1",
              border: "1px solid #51cf66",
              borderRadius: "12px",
              padding: "1.6rem",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "1rem",
            }}
          >
            <div
              style={{ display: "flex", alignItems: "center", gap: "1.2rem" }}
            >
              <span style={{ fontSize: "2.4rem" }}>🛰️</span>
              <div>
                <p
                  style={{
                    fontSize: "1.6rem",
                    fontWeight: "700",
                    color: "#28a745",
                    marginBottom: "0.3rem",
                  }}
                >
                  {gpsData.street}
                </p>
                <p style={{ fontSize: "1.4rem", color: "#555" }}>
                  {gpsData.city}, {gpsData.country}
                </p>
                <p
                  style={{
                    fontSize: "1.2rem",
                    color: "#888",
                    marginTop: "0.4rem",
                  }}
                >
                  ✅ Position GPS confirmée — le livreur recevra l'emplacement
                  exact
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate("/menu")}
              style={{
                padding: "0.6rem 1.4rem",
                fontSize: "1.3rem",
                fontWeight: "600",
                borderRadius: "10px",
                border: "2px solid #28a745",
                backgroundColor: "transparent",
                color: "#28a745",
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
            >
              ✏️ Changer
            </button>
          </div>
        </div>

        {/* FORMULAIRE — seulement téléphone + paiement */}
        <div
          style={{
            backgroundColor: "#fff",
            borderRadius: "16px",
            padding: "3.2rem",
            boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
          }}
        >
          <form onSubmit={handleOrder}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr",
                gap: "2rem",
                marginBottom: "2rem",
              }}
            >
              {/* Numéro de téléphone */}
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "1.4rem",
                    fontWeight: "600",
                    color: "#333",
                    marginBottom: "0.8rem",
                  }}
                >
                  📞 Phone Number <span style={{ color: "#e74c3c" }}>*</span>
                </label>
                <input
                  type="tel"
                  placeholder="+216 22 589 965"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                  style={{
                    width: "100%",
                    padding: "1.4rem",
                    fontSize: "1.6rem",
                    border: "2px solid #eee",
                    borderRadius: "12px",
                    fontFamily: "inherit",
                    transition: "all 0.3s",
                    outline: "none",
                    boxSizing: "border-box",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = "#e67e22")}
                  onBlur={(e) => (e.target.style.borderColor = "#eee")}
                />
              </div>

              {/* Payment Method */}
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "1.4rem",
                    fontWeight: "600",
                    color: "#333",
                    marginBottom: "0.8rem",
                  }}
                >
                  💳 Payment Method <span style={{ color: "#e74c3c" }}>*</span>
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  required
                  style={{
                    width: "100%",
                    padding: "1.4rem",
                    fontSize: "1.6rem",
                    border: "2px solid #eee",
                    borderRadius: "12px",
                    fontFamily: "inherit",
                    backgroundColor: "#fff",
                    cursor: "pointer",
                    outline: "none",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = "#e67e22")}
                  onBlur={(e) => (e.target.style.borderColor = "#eee")}
                >
                  <option value="cash">💵 Cash on delivery</option>
                  <option value="card">💳 Credit card</option>
                  <option value="online">📱 Online payment (Soon)</option>
                </select>
              </div>
            </div>

            {error && (
              <p
                style={{
                  color: "#e74c3c",
                  fontSize: "1.4rem",
                  marginBottom: "1.6rem",
                  padding: "1rem",
                  backgroundColor: "#ffeaea",
                  borderRadius: "8px",
                }}
              >
                ❌ {error}
              </p>
            )}

            <div style={{ display: "flex", gap: "1.6rem", marginTop: "2rem" }}>
              <button
                type="button"
                onClick={() => navigate("/menu")}
                style={{
                  flex: 1,
                  padding: "1.6rem",
                  fontSize: "1.6rem",
                  fontWeight: "600",
                  borderRadius: "12px",
                  border: "2px solid #e67e22",
                  backgroundColor: "transparent",
                  color: "#e67e22",
                  cursor: "pointer",
                  transition: "all 0.3s",
                }}
                onMouseEnter={(e) => {
                  e.target.style.backgroundColor = "#e67e22";
                  e.target.style.color = "#fff";
                }}
                onMouseLeave={(e) => {
                  e.target.style.backgroundColor = "transparent";
                  e.target.style.color = "#e67e22";
                }}
              >
                ← Back to Menu
              </button>
              <button
                type="submit"
                disabled={loading || cart.length === 0}
                style={{
                  flex: 2,
                  padding: "1.6rem",
                  fontSize: "1.6rem",
                  fontWeight: "600",
                  borderRadius: "12px",
                  border: "none",
                  backgroundColor: "#e67e22",
                  color: "#fff",
                  cursor: "pointer",
                  opacity: loading ? 0.7 : 1,
                  transition: "all 0.3s",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "0.8rem",
                }}
              >
                {loading ? "⏳ Placing order..." : "✅ Place Order"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Checkout;
