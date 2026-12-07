import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getMyOrders } from "../services/orderService";

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchOrders = async () => {
      const data = await getMyOrders();
      if (Array.isArray(data)) {
        setOrders(data);
        setLastUpdated(new Date());
      }
      setLoading(false);
    };
    fetchOrders();
    const interval = setInterval(fetchOrders, 10000);
    return () => clearInterval(interval);
  }, []);

  const getStatusConfig = (status) => {
    switch (status) {
      case "pending":
        return {
          color: "#f39c12",
          bg: "#fef9f0",
          emoji: "⏳",
          label: "Pending",
        };
      case "preparing":
        return {
          color: "#3498db",
          bg: "#eaf4fb",
          emoji: "👨‍🍳",
          label: "Preparing",
        };
      case "on_the_way":
        return {
          color: "#9b59b6",
          bg: "#f5eef8",
          emoji: "🛵",
          label: "On the way",
        };
      case "delivered":
        return {
          color: "#51cf66",
          bg: "#eafaf1",
          emoji: "✅",
          label: "Delivered",
        };
      case "cancelled":
        return {
          color: "#e74c3c",
          bg: "#fdedec",
          emoji: "❌",
          label: "Cancelled",
        };
      default:
        return { color: "#888", bg: "#f5f5f5", emoji: "📦", label: status };
    }
  };

  const STEPS = [
    { key: "pending", emoji: "📋", label: "Order Placed" },
    { key: "preparing", emoji: "👨‍🍳", label: "Preparing" },
    { key: "on_the_way", emoji: "🛵", label: "On the way" },
    { key: "delivered", emoji: "✅", label: "Delivered" },
  ];

  const getStepIndex = (status) => STEPS.findIndex((s) => s.key === status);

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#fafafa" }}>
      <div
        style={{
          maxWidth: "90rem",
          margin: "0 auto",
          padding: "4.8rem 3.2rem",
        }}
      >
        {/* HEADER */}
        <div style={{ marginBottom: "4rem" }}>
          <span className="subheading">History</span>
          <h2 className="heading-secondary" style={{ marginBottom: "1rem" }}>
            My Orders 📦
          </h2>
          <div style={{ display: "flex", alignItems: "center", gap: "0.8rem" }}>
            <div
              style={{
                width: "1rem",
                height: "1rem",
                borderRadius: "50%",
                backgroundColor: "#51cf66",
                animation: "pulse 2s infinite",
              }}
            />
            <p style={{ fontSize: "1.3rem", color: "#888" }}>
              Live tracking · Updated{" "}
              {lastUpdated
                ? lastUpdated.toLocaleTimeString("fr-FR", {
                    hour: "2-digit",
                    minute: "2-digit",
                    second: "2-digit",
                  })
                : "..."}
            </p>
          </div>
        </div>

        {/* LOADING */}
        {loading && (
          <div style={{ textAlign: "center", padding: "6.4rem" }}>
            <p style={{ fontSize: "4rem", marginBottom: "1.6rem" }}>🍽️</p>
            <p style={{ fontSize: "1.8rem", color: "#888" }}>
              Loading your orders...
            </p>
          </div>
        )}

        {/* EMPTY STATE */}
        {!loading && orders.length === 0 && (
          <div
            style={{
              textAlign: "center",
              padding: "6.4rem",
              backgroundColor: "#fff",
              borderRadius: "20px",
              boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
            }}
          >
            <p style={{ fontSize: "5rem", marginBottom: "1.6rem" }}>🛵</p>
            <p
              style={{
                fontSize: "2rem",
                fontWeight: "700",
                color: "#333",
                marginBottom: "0.8rem",
              }}
            >
              No orders yet!
            </p>
            <p
              style={{
                fontSize: "1.5rem",
                color: "#888",
                marginBottom: "3.2rem",
              }}
            >
              Your delicious meals are just one click away
            </p>
            <button
              onClick={() => navigate("/menu")}
              style={{
                padding: "1.6rem 4rem",
                fontSize: "1.6rem",
                fontWeight: "700",
                borderRadius: "100px",
                border: "none",
                backgroundColor: "#e67e22",
                color: "#fff",
                cursor: "pointer",
              }}
            >
              Order now 🍔
            </button>
          </div>
        )}

        {/* LISTE COMMANDES */}
        {!loading &&
          orders.map((order) => {
            const statusConfig = getStatusConfig(order.status);
            const stepIndex = getStepIndex(order.status);

            return (
              <div
                key={order._id}
                style={{
                  backgroundColor: "#fff",
                  borderRadius: "20px",
                  marginBottom: "2.4rem",
                  boxShadow: "0 2px 16px rgba(0,0,0,0.08)",
                  overflow: "hidden",
                  border: `1px solid ${statusConfig.color}22`,
                }}
              >
                {/* HEADER — bande colorée en haut */}
                <div
                  style={{
                    backgroundColor: statusConfig.bg,
                    padding: "1.6rem 3.2rem",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    borderBottom: `2px solid ${statusConfig.color}33`,
                  }}
                >
                  <div>
                    <p
                      style={{
                        fontSize: "1.3rem",
                        color: "#888",
                        marginBottom: "0.2rem",
                      }}
                    >
                      Order ID
                    </p>
                    <p
                      style={{
                        fontSize: "1.6rem",
                        fontWeight: "700",
                        color: "#333",
                      }}
                    >
                      #{order._id.slice(-6).toUpperCase()}
                    </p>
                  </div>

                  <div style={{ textAlign: "center" }}>
                    <p
                      style={{
                        fontSize: "1.3rem",
                        color: "#888",
                        marginBottom: "0.2rem",
                      }}
                    >
                      Date
                    </p>
                    <p
                      style={{
                        fontSize: "1.4rem",
                        fontWeight: "600",
                        color: "#333",
                      }}
                    >
                      {new Date(order.createdAt).toLocaleDateString("fr-FR", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </p>
                  </div>

                  {/* BADGE STATUT */}
                  <div
                    style={{
                      backgroundColor: statusConfig.color,
                      color: "#fff",
                      padding: "0.8rem 2rem",
                      borderRadius: "100px",
                      fontSize: "1.4rem",
                      fontWeight: "700",
                      display: "flex",
                      alignItems: "center",
                      gap: "0.6rem",
                      boxShadow: `0 4px 12px ${statusConfig.color}44`,
                    }}
                  >
                    {statusConfig.emoji} {statusConfig.label.toUpperCase()}
                  </div>
                </div>

                {/* TIMELINE — seulement si pas cancelled */}
                {order.status !== "cancelled" && (
                  <div
                    style={{
                      padding: "2rem 3.2rem",
                      borderBottom: "1px solid #f5f5f5",
                      backgroundColor: "#fafafa",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                    >
                      {STEPS.map((step, idx) => (
                        <div
                          key={step.key}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            flex: idx < STEPS.length - 1 ? 1 : 0,
                          }}
                        >
                          {/* CERCLE */}
                          <div
                            style={{
                              display: "flex",
                              flexDirection: "column",
                              alignItems: "center",
                              gap: "0.6rem",
                            }}
                          >
                            <div
                              style={{
                                width: "4rem",
                                height: "4rem",
                                borderRadius: "50%",
                                backgroundColor:
                                  idx <= stepIndex
                                    ? statusConfig.color
                                    : "#eee",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontSize: "1.6rem",
                                transition: "all 0.3s",
                                boxShadow:
                                  idx === stepIndex
                                    ? `0 0 0 4px ${statusConfig.color}33`
                                    : "none",
                              }}
                            >
                              {idx <= stepIndex ? step.emoji : "○"}
                            </div>
                            <p
                              style={{
                                fontSize: "1.1rem",
                                fontWeight: idx === stepIndex ? "700" : "400",
                                color:
                                  idx <= stepIndex
                                    ? statusConfig.color
                                    : "#aaa",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {step.label}
                            </p>
                          </div>
                          {/* LIGNE entre étapes */}
                          {idx < STEPS.length - 1 && (
                            <div
                              style={{
                                flex: 1,
                                height: "3px",
                                backgroundColor:
                                  idx < stepIndex ? statusConfig.color : "#eee",
                                margin: "0 0.8rem",
                                marginBottom: "2.2rem",
                                borderRadius: "2px",
                                transition: "all 0.3s",
                              }}
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* MEALS */}
                <div style={{ padding: "0 3.2rem" }}>
                  {order.meals.map((item, index) => (
                    <div
                      key={index}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "1.6rem",
                        padding: "1.6rem 0",
                        borderBottom: "1px solid #f5f5f5",
                      }}
                    >
                      {item.meal?.image && (
                        <img
                          src={`/${item.meal.image}`}
                          alt={item.meal?.name}
                          style={{
                            width: "6.4rem",
                            height: "6.4rem",
                            objectFit: "cover",
                            borderRadius: "12px",
                            boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                          }}
                        />
                      )}
                      <div style={{ flex: 1 }}>
                        <p
                          style={{
                            fontSize: "1.6rem",
                            fontWeight: "600",
                            color: "#333",
                          }}
                        >
                          {item.meal?.name || "Meal"}
                        </p>
                        <p style={{ fontSize: "1.3rem", color: "#888" }}>
                          {item.meal?.price} DT × {item.quantity}
                        </p>
                      </div>
                      <p
                        style={{
                          fontSize: "1.6rem",
                          fontWeight: "700",
                          color: "#e67e22",
                        }}
                      >
                        {item.meal?.price * item.quantity} DT
                      </p>
                    </div>
                  ))}
                </div>

                {/* FOOTER — adresse + total */}
                <div
                  style={{
                    padding: "1.6rem 3.2rem 2.4rem",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    backgroundColor: "#fafafa",
                  }}
                >
                  <div>
                    <p
                      style={{
                        fontSize: "1.2rem",
                        color: "#aaa",
                        marginBottom: "0.2rem",
                      }}
                    >
                      Delivery address
                    </p>
                    <p
                      style={{
                        fontSize: "1.4rem",
                        color: "#555",
                        fontWeight: "500",
                      }}
                    >
                      📍 {order.deliveryAddress?.street},{" "}
                      {order.deliveryAddress?.city}
                    </p>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <p
                      style={{
                        fontSize: "1.2rem",
                        color: "#aaa",
                        marginBottom: "0.2rem",
                      }}
                    >
                      Total
                    </p>
                    <p
                      style={{
                        fontSize: "2.2rem",
                        fontWeight: "700",
                        color: "#e67e22",
                      }}
                    >
                      {order.totalPrice} DT
                    </p>
                  </div>
                </div>
              </div>
            );
          })}

        {/* BOUTON ORDER MORE */}
        {!loading && orders.length > 0 && (
          <div style={{ textAlign: "center", marginTop: "3.2rem" }}>
            <button
              onClick={() => navigate("/menu")}
              style={{
                padding: "1.6rem 4.8rem",
                fontSize: "1.6rem",
                fontWeight: "700",
                borderRadius: "100px",
                border: "none",
                backgroundColor: "#e67e22",
                color: "#fff",
                cursor: "pointer",
                boxShadow: "0 4px 16px rgba(230,126,34,0.4)",
              }}
            >
              Order more 🍔
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default Orders;
