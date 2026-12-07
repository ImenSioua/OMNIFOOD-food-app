/* eslint-disable react-hooks/set-state-in-effect */
import { useState, useEffect, useCallback } from "react";
import { getAllOrders, updateOrderStatus } from "../services/orderService";
import { getAllMeals, createMeal, deleteMeal } from "../services/mealService";
import toast from "react-hot-toast";

function Admin() {
  const [orders, setOrders] = useState([]);
  const [meals, setMeals] = useState([]);
  const [activeTab, setActiveTab] = useState("stats"); // ← stats par défaut
  const [loading, setLoading] = useState(true);
  const [newMeal, setNewMeal] = useState({
    name: "",
    price: "",
    calories: "",
    nutriScore: "",
    rating: "",
    image: "",
    diets: "",
    description: "",
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    const [ordersData, mealsData] = await Promise.all([
      getAllOrders(),
      getAllMeals(),
    ]);
    if (Array.isArray(ordersData)) setOrders(ordersData);
    if (Array.isArray(mealsData)) setMeals(mealsData);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleStatusChange = async (id, status) => {
    await updateOrderStatus(id, status);
    setOrders((prev) => prev.map((o) => (o._id === id ? { ...o, status } : o)));
    toast.success(`Statut mis à jour : ${status}`);
  };

  const handleAddMeal = async (e) => {
    e.preventDefault();
    const mealData = {
      ...newMeal,
      price: Number(newMeal.price),
      calories: Number(newMeal.calories),
      nutriScore: Number(newMeal.nutriScore),
      rating: Number(newMeal.rating),
      diets: newMeal.diets.split(",").map((d) => d.trim()),
    };
    await createMeal(mealData);
    setNewMeal({
      name: "",
      price: "",
      calories: "",
      nutriScore: "",
      rating: "",
      image: "",
      diets: "",
      description: "",
    });
    fetchData();
    toast.success("🍔 Meal ajouté avec succès !");
  };

  const handleDeleteMeal = async (id) => {
    if (window.confirm("Delete this meal?")) {
      await deleteMeal(id);
      setMeals((prev) => prev.filter((m) => m._id !== id));
      toast.success("🗑️ Meal supprimé avec succès");
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "pending":
        return "#f39c12";
      case "preparing":
        return "#3498db";
      case "on_the_way":
        return "#9b59b6";
      case "delivered":
        return "#51cf66";
      case "cancelled":
        return "#e74c3c";
      default:
        return "#888";
    }
  };

  // ✅ STATS CALCULÉES
  const totalRevenue = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + o.totalPrice, 0);

  const totalDelivered = orders.filter((o) => o.status === "delivered").length;
  const totalPending = orders.filter((o) => o.status === "pending").length;
  const totalCancelled = orders.filter((o) => o.status === "cancelled").length;

  const topMeals = meals
    .map((meal) => ({
      ...meal,
      orderCount: orders.reduce((count, order) => {
        return (
          count +
          order.meals.filter((item) => item.meal?._id === meal._id).length
        );
      }, 0),
    }))
    .sort((a, b) => b.orderCount - a.orderCount)
    .slice(0, 3);

  const inputStyle = {
    width: "100%",
    padding: "1.2rem",
    fontSize: "1.4rem",
    border: "1px solid #eee",
    borderRadius: "9px",
    fontFamily: "inherit",
  };

  const labelStyle = {
    display: "block",
    fontSize: "1.3rem",
    fontWeight: "600",
    color: "#333",
    marginBottom: "0.6rem",
  };

  return (
    <div
      style={{
        paddingTop: "9.6rem",
        minHeight: "100vh",
        backgroundColor: "#fafafa",
      }}
    >
      <div
        style={{
          maxWidth: "120rem",
          margin: "0 auto",
          padding: "4.8rem 3.2rem",
        }}
      >
        {/* HEADER */}
        <div style={{ marginBottom: "4.8rem" }}>
          <span className="subheading">Dashboard</span>
          <h2 className="heading-secondary" style={{ marginBottom: "0" }}>
            Admin Panel 👨‍🍳
          </h2>
        </div>

        {/* TABS — ajout de stats */}
        <div style={{ display: "flex", gap: "1.6rem", marginBottom: "3.2rem" }}>
          {[
            { key: "stats", label: "📊 Statistics" },
            { key: "orders", label: "📦 Orders" },
            { key: "meals", label: "🍔 Meals" },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              style={{
                padding: "1.2rem 2.4rem",
                fontSize: "1.6rem",
                fontWeight: "600",
                borderRadius: "100px",
                border: "2px solid #e67e22",
                cursor: "pointer",
                backgroundColor:
                  activeTab === tab.key ? "#e67e22" : "transparent",
                color: activeTab === tab.key ? "#fff" : "#e67e22",
                transition: "all 0.3s",
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loading && (
          <p style={{ fontSize: "1.8rem", color: "#888", textAlign: "center" }}>
            Loading...
          </p>
        )}

        {/* ✅ ONGLET STATS */}
        {!loading && activeTab === "stats" && (
          <div>
            {/* CARDS STATS */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(4, 1fr)",
                gap: "2.4rem",
                marginBottom: "3.2rem",
              }}
            >
              {[
                {
                  label: "Total Revenue",
                  value: `${totalRevenue} DT`,
                  emoji: "💰",
                  color: "#e67e22",
                  bg: "#fef9f0",
                },
                {
                  label: "Total Orders",
                  value: orders.length,
                  emoji: "📦",
                  color: "#3498db",
                  bg: "#eaf4fb",
                },
                {
                  label: "Delivered",
                  value: totalDelivered,
                  emoji: "✅",
                  color: "#51cf66",
                  bg: "#eafaf1",
                },
                {
                  label: "Pending",
                  value: totalPending,
                  emoji: "⏳",
                  color: "#f39c12",
                  bg: "#fef9f0",
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  style={{
                    backgroundColor: stat.bg,
                    borderRadius: "16px",
                    padding: "2.4rem",
                    border: `1px solid ${stat.color}33`,
                    boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
                  }}
                >
                  <p style={{ fontSize: "3.2rem", marginBottom: "0.8rem" }}>
                    {stat.emoji}
                  </p>
                  <p
                    style={{
                      fontSize: "2.8rem",
                      fontWeight: "800",
                      color: stat.color,
                    }}
                  >
                    {stat.value}
                  </p>
                  <p
                    style={{
                      fontSize: "1.4rem",
                      color: "#888",
                      fontWeight: "600",
                    }}
                  >
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>

            {/* STATUTS BREAKDOWN */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "2.4rem",
                marginBottom: "3.2rem",
              }}
            >
              {/* PIE-LIKE STATUS */}
              <div
                style={{
                  backgroundColor: "#fff",
                  borderRadius: "16px",
                  padding: "2.4rem",
                  boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
                }}
              >
                <h3
                  style={{
                    fontSize: "1.8rem",
                    fontWeight: "700",
                    color: "#333",
                    marginBottom: "2rem",
                  }}
                >
                  📊 Orders by Status
                </h3>
                {[
                  { status: "pending", label: "Pending", count: totalPending },
                  {
                    status: "preparing",
                    label: "Preparing",
                    count: orders.filter((o) => o.status === "preparing")
                      .length,
                  },
                  {
                    status: "on_the_way",
                    label: "On the way",
                    count: orders.filter((o) => o.status === "on_the_way")
                      .length,
                  },
                  {
                    status: "delivered",
                    label: "Delivered",
                    count: totalDelivered,
                  },
                  {
                    status: "cancelled",
                    label: "Cancelled",
                    count: totalCancelled,
                  },
                ].map((item) => (
                  <div key={item.status} style={{ marginBottom: "1.2rem" }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginBottom: "0.4rem",
                      }}
                    >
                      <p
                        style={{
                          fontSize: "1.4rem",
                          fontWeight: "600",
                          color: "#333",
                        }}
                      >
                        {item.label}
                      </p>
                      <p
                        style={{
                          fontSize: "1.4rem",
                          fontWeight: "700",
                          color: getStatusColor(item.status),
                        }}
                      >
                        {item.count}
                      </p>
                    </div>
                    <div
                      style={{
                        backgroundColor: "#f5f5f5",
                        borderRadius: "100px",
                        height: "0.8rem",
                      }}
                    >
                      <div
                        style={{
                          backgroundColor: getStatusColor(item.status),
                          borderRadius: "100px",
                          height: "100%",
                          width:
                            orders.length > 0
                              ? `${(item.count / orders.length) * 100}%`
                              : "0%",
                          transition: "width 0.6s ease",
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* TOP MEALS */}
              <div
                style={{
                  backgroundColor: "#fff",
                  borderRadius: "16px",
                  padding: "2.4rem",
                  boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
                }}
              >
                <h3
                  style={{
                    fontSize: "1.8rem",
                    fontWeight: "700",
                    color: "#333",
                    marginBottom: "2rem",
                  }}
                >
                  🏆 Top Meals
                </h3>
                {topMeals.length === 0 ? (
                  <p style={{ color: "#888", fontSize: "1.4rem" }}>
                    No data yet
                  </p>
                ) : (
                  topMeals.map((meal, idx) => (
                    <div
                      key={meal._id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "1.6rem",
                        padding: "1.2rem 0",
                        borderBottom:
                          idx < topMeals.length - 1
                            ? "1px solid #f5f5f5"
                            : "none",
                      }}
                    >
                      <div
                        style={{
                          width: "3.2rem",
                          height: "3.2rem",
                          borderRadius: "50%",
                          backgroundColor:
                            idx === 0
                              ? "#f39c12"
                              : idx === 1
                                ? "#888"
                                : "#cd7f32",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: "#fff",
                          fontWeight: "700",
                          fontSize: "1.4rem",
                          flexShrink: 0,
                        }}
                      >
                        {idx + 1}
                      </div>
                      <img
                        src={`/${meal.image}`}
                        alt={meal.name}
                        style={{
                          width: "5rem",
                          height: "5rem",
                          objectFit: "cover",
                          borderRadius: "10px",
                        }}
                      />
                      <div style={{ flex: 1 }}>
                        <p
                          style={{
                            fontSize: "1.4rem",
                            fontWeight: "700",
                            color: "#333",
                          }}
                        >
                          {meal.name}
                        </p>
                        <p style={{ fontSize: "1.2rem", color: "#888" }}>
                          {meal.price} DT
                        </p>
                      </div>
                      <p
                        style={{
                          fontSize: "1.4rem",
                          fontWeight: "700",
                          color: "#e67e22",
                        }}
                      >
                        {meal.orderCount} orders
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* REVENUS PAR JOUR */}
            <div
              style={{
                backgroundColor: "#fff",
                borderRadius: "16px",
                padding: "2.4rem",
                boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
              }}
            >
              <h3
                style={{
                  fontSize: "1.8rem",
                  fontWeight: "700",
                  color: "#333",
                  marginBottom: "2rem",
                }}
              >
                📅 Recent Orders Summary
              </h3>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3, 1fr)",
                  gap: "1.6rem",
                }}
              >
                {[
                  {
                    label: "Total Meals Available",
                    value: meals.length,
                    emoji: "🍽️",
                  },
                  {
                    label: "Cancelled Orders",
                    value: totalCancelled,
                    emoji: "❌",
                  },
                  {
                    label: "Average Order Value",
                    value:
                      orders.length > 0
                        ? `${(totalRevenue / orders.filter((o) => o.status !== "cancelled").length || 0).toFixed(1)} DT`
                        : "0 DT",
                    emoji: "💵",
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    style={{
                      backgroundColor: "#fafafa",
                      borderRadius: "12px",
                      padding: "2rem",
                      textAlign: "center",
                      border: "1px solid #f0f0f0",
                    }}
                  >
                    <p style={{ fontSize: "2.8rem", marginBottom: "0.8rem" }}>
                      {item.emoji}
                    </p>
                    <p
                      style={{
                        fontSize: "2.4rem",
                        fontWeight: "800",
                        color: "#333",
                      }}
                    >
                      {item.value}
                    </p>
                    <p style={{ fontSize: "1.3rem", color: "#888" }}>
                      {item.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ONGLET ORDERS — identique à avant */}
        {!loading && activeTab === "orders" && (
          <div>
            {orders.length === 0 && (
              <p
                style={{
                  fontSize: "1.8rem",
                  color: "#888",
                  textAlign: "center",
                }}
              >
                No orders yet 📦
              </p>
            )}
            {orders.map((order) => (
              <div
                key={order._id}
                style={{
                  backgroundColor: "#fff",
                  borderRadius: "16px",
                  padding: "2.4rem",
                  marginBottom: "2rem",
                  boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "1.6rem",
                  }}
                >
                  <div>
                    <p
                      style={{
                        fontSize: "1.6rem",
                        fontWeight: "700",
                        color: "#333",
                      }}
                    >
                      Order #{order._id.slice(-6).toUpperCase()}
                    </p>
                    <p style={{ fontSize: "1.4rem", color: "#888" }}>
                      👤 {order.user?.name} — {order.user?.email}
                    </p>
                    <p style={{ fontSize: "1.4rem", color: "#888" }}>
                      📍 {order.deliveryAddress?.street},{" "}
                      {order.deliveryAddress?.city}
                    </p>
                    <p style={{ fontSize: "1.4rem", color: "#888" }}>
                      🕐 {new Date(order.createdAt).toLocaleDateString("fr-FR")}
                    </p>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <p
                      style={{
                        fontSize: "2rem",
                        fontWeight: "700",
                        color: "#e67e22",
                        marginBottom: "1.2rem",
                      }}
                    >
                      {order.totalPrice} DT
                    </p>
                    <select
                      value={order.status}
                      onChange={(e) =>
                        handleStatusChange(order._id, e.target.value)
                      }
                      style={{
                        padding: "0.8rem 1.6rem",
                        fontSize: "1.4rem",
                        borderRadius: "9px",
                        border: `2px solid ${getStatusColor(order.status)}`,
                        color: getStatusColor(order.status),
                        fontWeight: "600",
                        cursor: "pointer",
                        fontFamily: "inherit",
                      }}
                    >
                      <option value="pending">⏳ Pending</option>
                      <option value="preparing">👨‍🍳 Preparing</option>
                      <option value="on_the_way">🛵 On the way</option>
                      <option value="delivered">✅ Delivered</option>
                      <option value="cancelled">❌ Cancelled</option>
                    </select>
                  </div>
                </div>
                {order.meals.map((item, i) => (
                  <div
                    key={i}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "1.2rem",
                      padding: "0.8rem 0",
                      borderTop: "1px solid #f5f5f5",
                    }}
                  >
                    {item.meal?.image && (
                      <img
                        src={`/${item.meal.image}`}
                        alt={item.meal?.name}
                        style={{
                          width: "4.8rem",
                          height: "4.8rem",
                          objectFit: "cover",
                          borderRadius: "9px",
                        }}
                      />
                    )}
                    <p style={{ fontSize: "1.4rem", color: "#555" }}>
                      {item.quantity} x {item.meal?.name || "Meal"}
                    </p>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}

        {/* ONGLET MEALS — identique à avant */}
        {!loading && activeTab === "meals" && (
          <div>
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
                ➕ Add New Meal
              </h3>
              <form onSubmit={handleAddMeal}>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "2rem",
                    marginBottom: "2rem",
                  }}
                >
                  <div>
                    <label style={labelStyle}>Name</label>
                    <input
                      style={inputStyle}
                      type="text"
                      placeholder="Japanese Gyozas"
                      value={newMeal.name}
                      onChange={(e) =>
                        setNewMeal({ ...newMeal, name: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Price (DT)</label>
                    <input
                      style={inputStyle}
                      type="number"
                      placeholder="12"
                      value={newMeal.price}
                      onChange={(e) =>
                        setNewMeal({ ...newMeal, price: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Calories</label>
                    <input
                      style={inputStyle}
                      type="number"
                      placeholder="650"
                      value={newMeal.calories}
                      onChange={(e) =>
                        setNewMeal({ ...newMeal, calories: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>NutriScore</label>
                    <input
                      style={inputStyle}
                      type="number"
                      placeholder="74"
                      value={newMeal.nutriScore}
                      onChange={(e) =>
                        setNewMeal({ ...newMeal, nutriScore: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Rating</label>
                    <input
                      style={inputStyle}
                      type="number"
                      step="0.1"
                      placeholder="4.9"
                      value={newMeal.rating}
                      onChange={(e) =>
                        setNewMeal({ ...newMeal, rating: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Image path</label>
                    <input
                      style={inputStyle}
                      type="text"
                      placeholder="img/meals/meal-1.jpg"
                      value={newMeal.image}
                      onChange={(e) =>
                        setNewMeal({ ...newMeal, image: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>
                      Diets (séparés par virgule)
                    </label>
                    <input
                      style={inputStyle}
                      type="text"
                      placeholder="vegan, gluten-free"
                      value={newMeal.diets}
                      onChange={(e) =>
                        setNewMeal({ ...newMeal, diets: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Description</label>
                    <input
                      style={inputStyle}
                      type="text"
                      placeholder="Delicious meal..."
                      value={newMeal.description}
                      onChange={(e) =>
                        setNewMeal({ ...newMeal, description: e.target.value })
                      }
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  style={{
                    width: "100%",
                    padding: "1.6rem",
                    fontSize: "1.6rem",
                    fontWeight: "700",
                    borderRadius: "16px",
                    border: "none",
                    backgroundColor: "#e67e22",
                    color: "#fff",
                    cursor: "pointer",
                  }}
                >
                  Add Meal ✅
                </button>
              </form>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: "2.4rem",
              }}
            >
              {meals.map((meal) => (
                <div
                  key={meal._id}
                  style={{
                    backgroundColor: "#fff",
                    borderRadius: "16px",
                    overflow: "hidden",
                    boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
                  }}
                >
                  <img
                    src={`/${meal.image}`}
                    alt={meal.name}
                    style={{
                      width: "100%",
                      height: "16rem",
                      objectFit: "cover",
                    }}
                  />
                  <div style={{ padding: "1.6rem" }}>
                    <p
                      style={{
                        fontSize: "1.6rem",
                        fontWeight: "700",
                        color: "#333",
                        marginBottom: "0.8rem",
                      }}
                    >
                      {meal.name}
                    </p>
                    <p
                      style={{
                        fontSize: "1.4rem",
                        color: "#888",
                        marginBottom: "1.2rem",
                      }}
                    >
                      {meal.price} DT · {meal.calories} cal · ⭐ {meal.rating}
                    </p>
                    <button
                      onClick={() => handleDeleteMeal(meal._id)}
                      style={{
                        width: "100%",
                        padding: "0.8rem",
                        fontSize: "1.4rem",
                        fontWeight: "600",
                        borderRadius: "9px",
                        border: "none",
                        backgroundColor: "#e74c3c",
                        color: "#fff",
                        cursor: "pointer",
                      }}
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Admin;
