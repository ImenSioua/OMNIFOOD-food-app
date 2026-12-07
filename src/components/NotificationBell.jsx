import { useState, useEffect, useRef } from "react";
import {
  getNotifications,
  markNotificationsRead,
} from "../services/orderService";
import { isAuthenticated, getUser } from "../services/authService";

export default function NotificationBell() {
  const [notifs, setNotifs] = useState([]);
  const [open, setOpen] = useState(false);
  const [hasMarkedRead, setHasMarkedRead] = useState(false); // ✅ NOUVEAU
  const ref = useRef(null);

  // ✅ unread calculé SEULEMENT si on n'a pas encore ouvert
  const unread = hasMarkedRead ? 0 : notifs.filter((n) => !n.read).length;

  const fetchNotifs = async () => {
    try {
      const data = await getNotifications();
      setNotifs(data);
      // ✅ Si le serveur confirme que tout est lu → reset le flag local
      const hasUnread = data.some((n) => !n.read);
      if (!hasUnread) setHasMarkedRead(false);
    } catch (err) {
      console.error("Notifications error:", err);
    }
  };

  useEffect(() => {
    if (!isAuthenticated() || getUser()?.role === "admin") return;

    const timeout = setTimeout(() => {
      fetchNotifs();
    }, 0);

    const interval = setInterval(fetchNotifs, 10000);

    return () => {
      clearTimeout(timeout);
      clearInterval(interval);
    };
  }, []);

  // Fermer si clic dehors
  useEffect(() => {
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  // ✅ CORRIGÉ — ouverture + badge disparaît instantanément
  const handleOpen = async () => {
    const newState = !open;
    setOpen(newState);

    if (newState && unread > 0) {
      // ✅ 1. Mise à jour visuelle instantanée
      setHasMarkedRead(true);
      setNotifs((prev) => prev.map((n) => ({ ...n, read: true })));

      try {
        // ✅ 2. Appel API pour sauvegarder en DB
        await markNotificationsRead();
        // ✅ 3. Reconfirme depuis le serveur (garantit la persistance)
        const confirmed = await getNotifications();
        setNotifs(confirmed);
      } catch (err) {
        console.error("Erreur markRead:", err);
      }
    }
  };

  if (!isAuthenticated() || getUser()?.role === "admin") return null;

  const totalNotifs = notifs.length;

  return (
    <div ref={ref} style={s.wrapper}>
      {/* BELL */}
      <button style={s.bell} onClick={handleOpen}>
        🔔
        {unread > 0 && (
          <span style={s.badge}>{unread > 9 ? "9+" : unread}</span>
        )}
      </button>

      {/* DROPDOWN — style Facebook */}
      {open && (
        <div style={s.dropdown}>
          {/* Header */}
          <div style={s.dropHeader}>
            <strong style={s.title}>Notifications</strong>
            {unread > 0 && <span style={s.unreadBadge}>{unread} new</span>}
          </div>

          {/* Liste */}
          {totalNotifs === 0 ? (
            <div style={s.emptyState}>
              <p style={{ fontSize: "3.2rem", marginBottom: "1rem" }}>🔔</p>
              <p style={s.emptyTitle}>Aucune notification</p>
              <p style={s.emptySubtitle}>
                Vos mises à jour de commandes apparaîtront ici
              </p>
            </div>
          ) : (
            <div style={s.list}>
              {notifs.map((n, idx) => (
                <div key={n._id || idx} style={s.item(n.read)}>
                  {/* Point bleu si non lu */}
                  <div style={s.itemLeft}>
                    <div style={s.iconCircle}>
                      {n.message.includes("livrée")
                        ? "✅"
                        : n.message.includes("route")
                          ? "🛵"
                          : n.message.includes("préparation")
                            ? "👨‍🍳"
                            : n.message.includes("passée")
                              ? "📋"
                              : "🔔"}
                    </div>
                  </div>
                  <div style={s.itemBody}>
                    <p style={s.itemMsg}>{n.message}</p>
                    <p style={s.itemTime}>
                      {new Date(n.createdAt).toLocaleString("fr-FR", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                  {/* Point bleu Facebook style si non lu */}
                  {!n.read && <div style={s.blueDot} />}
                </div>
              ))}
            </div>
          )}

          {/* Footer */}
          {totalNotifs > 0 && (
            <div style={s.footer}>
              <p style={s.footerText}>
                {totalNotifs} notification{totalNotifs > 1 ? "s" : ""} au total
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const s = {
  wrapper: {
    position: "relative",
  },
  bell: {
    background: "none",
    border: "none",
    fontSize: "2.6rem",
    cursor: "pointer",
    position: "relative",
    padding: "0.5rem",
  },
  badge: {
    position: "absolute",
    top: "-5px",
    right: "-5px",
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
  },
  // ✅ Dropdown plus grand style Facebook
  dropdown: {
    position: "absolute",
    top: "5rem",
    right: "-10rem",
    background: "#fff",
    borderRadius: "12px",
    boxShadow: "0 8px 30px rgba(0,0,0,0.20)",
    width: "46rem",
    maxHeight: "60rem",
    overflow: "hidden",
    zIndex: 9999,
    animation: "notifFadeIn 0.2s ease",
    border: "1px solid #e8e8e8",
  },
  dropHeader: {
    padding: "1.8rem 2.4rem",
    borderBottom: "1px solid #f0f0f0",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  title: {
    fontSize: "2rem",
    color: "#1c1e21",
    fontWeight: "700",
  },
  unreadBadge: {
    background: "#e67e22",
    color: "#fff",
    fontSize: "1.2rem",
    fontWeight: "700",
    padding: "0.3rem 1rem",
    borderRadius: "100px",
  },
  emptyState: {
    padding: "4rem 2.4rem",
    textAlign: "center",
  },
  emptyTitle: {
    fontSize: "1.8rem",
    fontWeight: "700",
    color: "#333",
    marginBottom: "0.5rem",
  },
  emptySubtitle: {
    fontSize: "1.4rem",
    color: "#888",
  },
  list: {
    maxHeight: "50rem",
    overflowY: "auto",
  },
  // ✅ Item style Facebook — fond légèrement coloré si non lu
  item: (read) => ({
    display: "flex",
    alignItems: "flex-start",
    gap: "1.4rem",
    padding: "1.6rem 2.4rem",
    borderBottom: "1px solid #f5f5f5",
    background: read ? "#fff" : "#fff7ef",
    cursor: "default",
    transition: "background 0.2s",
    position: "relative",
  }),
  itemLeft: {
    flexShrink: 0,
  },
  iconCircle: {
    width: "4.8rem",
    height: "4.8rem",
    borderRadius: "50%",
    background: "#fdf2e9",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "2rem",
  },
  itemBody: {
    flex: 1,
  },
  itemMsg: {
    fontSize: "1.5rem",
    fontWeight: "600",
    color: "#1c1e21",
    marginBottom: "0.5rem",
    lineHeight: "1.5",
  },
  itemTime: {
    fontSize: "1.2rem",
    color: "#e67e22",
    fontWeight: "500",
  },
  // ✅ Point bleu Facebook style
  blueDot: {
    width: "1.2rem",
    height: "1.2rem",
    borderRadius: "50%",
    background: "#e67e22",
    flexShrink: 0,
    alignSelf: "center",
  },
  footer: {
    padding: "1.2rem 2.4rem",
    borderTop: "1px solid #f0f0f0",
    textAlign: "center",
    background: "#fafafa",
  },
  footerText: {
    fontSize: "1.3rem",
    color: "#888",
  },
};

// Animation
const style = document.createElement("style");
style.innerHTML = `
@keyframes notifFadeIn {
  from { opacity: 0; transform: translateY(-10px) scale(0.98); }
  to   { opacity: 1; transform: translateY(0)     scale(1);    }
}
`;
document.head.appendChild(style);
