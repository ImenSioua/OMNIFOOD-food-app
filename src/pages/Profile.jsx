import { useState, useEffect } from "react";
import {
  getProfile,
  updateProfile,
  changePassword,
  getAddresses,
  addAddress,
  deleteAddress, // ← AJOUT
} from "../services/authService";

export default function Profile({
  darkMode = false,
  toggleDarkMode = () => {},
}) {
  const [tab, setTab] = useState("info");
  const [user, setUser] = useState({ name: "", email: "" });
  const [pwForm, setPwForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirm: "",
  });
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);
  const [addresses, setAddresses] = useState([]);
  const [addrForm, setAddrForm] = useState({
    label: "Maison",
    street: "",
    city: "",
  });
  const [addrMsg, setAddrMsg] = useState("");
  const [addrErr, setAddrErr] = useState("");

  useEffect(() => {
    getProfile()
      .then((data) => setUser({ name: data.name, email: data.email }))
      .catch(() => setErr("Impossible de charger le profil."))
      .finally(() => setLoading(false));

    // ✅ AJOUT
    getAddresses()
      .then((data) => setAddresses(data))
      .catch(() => {});
  }, []);

  const notify = (ok, text) => {
    if (ok) {
      setMsg(text);
      setErr("");
    } else {
      setErr(text);
      setMsg("");
    }
  };

  const handleInfo = async (e) => {
    e.preventDefault();
    try {
      await updateProfile(user);
      notify(true, "✅ Profil mis à jour !");
    } catch (e) {
      notify(false, e.message);
    }
  };

  const handlePassword = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirm)
      return notify(false, "Les mots de passe ne correspondent pas.");
    if (pwForm.newPassword.length < 6)
      return notify(false, "Minimum 6 caractères.");
    try {
      await changePassword({
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      notify(true, "✅ Mot de passe changé !");
      setPwForm({ currentPassword: "", newPassword: "", confirm: "" });
    } catch (e) {
      notify(false, e.message);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    setAddrErr("");
    setAddrMsg("");
    try {
      const result = await addAddress(addrForm);
      setAddresses(result.addresses);
      setAddrMsg("✅ Adresse ajoutée !");
      setAddrForm({ label: "Maison", street: "", city: "" });
    } catch (e) {
      setAddrErr(e.message);
    }
  };

  const handleDeleteAddress = async (id) => {
    if (!window.confirm("Supprimer cette adresse ?")) return;
    try {
      const result = await deleteAddress(id);
      setAddresses(result.addresses);
    } catch (e) {
      setAddrErr(e.message);
    }
  };

  if (loading)
    return (
      <p style={{ textAlign: "center", padding: "4rem", fontSize: "1.8rem" }}>
        Chargement...
      </p>
    );

  // ✅ return avec parenthèses
  return (
    <section style={s.section}>
      <div style={s.container}>
        {/* Avatar + nom */}
        <div style={s.avatarBox}>
          <div style={s.avatar}>
            {user.name ? user.name[0].toUpperCase() : "?"}
          </div>
          <h2 style={s.name}>{user.name}</h2>
          <p style={s.emailText}>{user.email}</p>
        </div>

        {/* Card */}
        <div style={s.card}>
          {/* Tabs */}
          <div style={s.tabs}>
            <button
              style={s.tab(tab === "info")}
              onClick={() => {
                setTab("info");
                setMsg("");
                setErr("");
              }}
            >
              📝 Informations
            </button>
            <button
              style={s.tab(tab === "password")}
              onClick={() => {
                setTab("password");
                setMsg("");
                setErr("");
              }}
            >
              🔒 Mot de passe
            </button>
            <button
              style={s.tab(tab === "addresses")}
              onClick={() => {
                setTab("addresses");
                setMsg("");
                setErr("");
              }}
            >
              📍 Adresses
            </button>
            <button
              style={s.tab(tab === "settings")}
              onClick={() => {
                setTab("settings");
                setMsg("");
                setErr("");
              }}
            >
              ⚙️ Settings
            </button>
          </div>

          {/* ✅ AJOUT — Tab Adresses, après ton tab password existant */}
          {tab === "addresses" && (
            <div>
              {/* Liste adresses */}
              {addresses.length === 0 ? (
                <p
                  style={{
                    color: "#6f6f6f",
                    fontSize: "1.6rem",
                    marginBottom: "2.4rem",
                  }}
                >
                  Aucune adresse sauvegardée.
                </p>
              ) : (
                <div style={{ marginBottom: "3.2rem" }}>
                  {addresses.map((addr) => (
                    <div key={addr._id} style={s.addrCard}>
                      <div>
                        <span style={s.addrLabel}>
                          {addr.label === "Maison"
                            ? "🏠"
                            : addr.label === "Travail"
                              ? "💼"
                              : "📍"}{" "}
                          {addr.label}
                        </span>
                        <p style={s.addrText}>
                          {addr.street}, {addr.city}
                        </p>
                      </div>
                      <button
                        style={s.deleteBtn}
                        onClick={() => handleDeleteAddress(addr._id)}
                      >
                        🗑
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Messages */}
              {msg && <div style={s.success}>{msg}</div>}
              {err && <div style={s.error}>{err}</div>}
              {addrMsg && <div style={s.success}>{addrMsg}</div>}
              {addrErr && <div style={s.error}>{addrErr}</div>}

              {/* Formulaire ajout */}
              <form onSubmit={handleAddAddress}>
                <div style={s.formGroup}>
                  <label style={s.label}>Label</label>
                  <select
                    style={s.input}
                    value={addrForm.label}
                    onChange={(e) =>
                      setAddrForm({ ...addrForm, label: e.target.value })
                    }
                  >
                    <option value="Maison">🏠 Maison</option>
                    <option value="Travail">💼 Travail</option>
                    <option value="Autre">📍 Autre</option>
                  </select>
                </div>
                <div style={s.formGroup}>
                  <label style={s.label}>Rue</label>
                  <input
                    style={s.input}
                    placeholder="12 rue de la Paix"
                    value={addrForm.street}
                    onChange={(e) =>
                      setAddrForm({ ...addrForm, street: e.target.value })
                    }
                    required
                  />
                </div>
                <div style={s.formGroup}>
                  <label style={s.label}>Ville</label>
                  <input
                    style={s.input}
                    placeholder="Paris"
                    value={addrForm.city}
                    onChange={(e) =>
                      setAddrForm({ ...addrForm, city: e.target.value })
                    }
                    required
                  />
                </div>
                <button style={s.btn} type="submit">
                  ➕ Ajouter cette adresse
                </button>
              </form>
            </div>
          )}

          {/* Tab Informations */}
          {tab === "info" && (
            <form onSubmit={handleInfo}>
              <div style={s.formGroup}>
                <label style={s.label}>Nom complet</label>
                <input
                  style={s.input}
                  value={user.name}
                  onChange={(e) => setUser({ ...user, name: e.target.value })}
                  placeholder="Votre nom"
                  required
                />
              </div>
              <div style={s.formGroup}>
                <label style={s.label}>Adresse email</label>
                <input
                  style={s.input}
                  type="email"
                  value={user.email}
                  onChange={(e) => setUser({ ...user, email: e.target.value })}
                  placeholder="votre@email.com"
                  required
                />
              </div>
              <button style={s.btn} type="submit">
                Sauvegarder les modifications
              </button>
            </form>
          )}

          {/* Tab Mot de passe */}
          {tab === "password" && (
            <form onSubmit={handlePassword}>
              <div style={s.formGroup}>
                <label style={s.label}>Mot de passe actuel</label>
                <input
                  style={s.input}
                  type="password"
                  value={pwForm.currentPassword}
                  onChange={(e) =>
                    setPwForm({ ...pwForm, currentPassword: e.target.value })
                  }
                  placeholder="••••••••"
                  required
                />
              </div>
              <div style={s.formGroup}>
                <label style={s.label}>Nouveau mot de passe</label>
                <input
                  style={s.input}
                  type="password"
                  value={pwForm.newPassword}
                  onChange={(e) =>
                    setPwForm({ ...pwForm, newPassword: e.target.value })
                  }
                  placeholder="Minimum 6 caractères"
                  required
                />
              </div>
              <div style={s.formGroup}>
                <label style={s.label}>Confirmer le nouveau mot de passe</label>
                <input
                  style={s.input}
                  type="password"
                  value={pwForm.confirm}
                  onChange={(e) =>
                    setPwForm({ ...pwForm, confirm: e.target.value })
                  }
                  placeholder="••••••••"
                  required
                />
              </div>
              <button style={s.btn} type="submit">
                Changer le mot de passe
              </button>
              <p
                style={{
                  textAlign: "center",
                  marginTop: "1.6rem",
                  fontSize: "1.4rem",
                }}
              >
                <a
                  href="/forgot-password"
                  style={{ color: "#e67e22", textDecoration: "none" }}
                >
                  Mot de passe oublié ?
                </a>
              </p>
            </form>
          )}

          {tab === "settings" && (
            <div>
              <h3
                style={{
                  fontSize: "1.8rem",
                  fontWeight: "700",
                  color: "#333",
                  marginBottom: "2.4rem",
                }}
              >
                ⚙️ Preferences
              </h3>

              {/* DARK MODE TOGGLE */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "2rem",
                  backgroundColor: "#fdf2e9",
                  borderRadius: "12px",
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
                    🌙 Dark Mode
                  </p>
                  <p style={{ fontSize: "1.3rem", color: "#888" }}>
                    Switch between light and dark theme
                  </p>
                </div>

                {/* TOGGLE SWITCH */}
                <div
                  onClick={toggleDarkMode}
                  style={{
                    width: "5.6rem",
                    height: "2.8rem",
                    borderRadius: "100px",
                    backgroundColor: darkMode ? "#e67e22" : "#ddd",
                    position: "relative",
                    cursor: "pointer",
                    transition: "all 0.3s",
                    flexShrink: 0,
                  }}
                >
                  <div
                    style={{
                      width: "2.2rem",
                      height: "2.2rem",
                      borderRadius: "50%",
                      backgroundColor: "#fff",
                      position: "absolute",
                      top: "0.3rem",
                      left: darkMode ? "3rem" : "0.3rem",
                      transition: "all 0.3s",
                      boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
                    }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

const s = {
  section: {
    backgroundColor: "#fafafa", // ← était #fdf2e9, trop orange
    minHeight: "100vh",
    padding: "12rem 0 6rem 0", // ← espace pour le header
  },
  container: {
    maxWidth: "100rem", // ← était 60rem, trop étroit
    margin: "0 auto",
    padding: "0 3.2rem",
  },
  avatarBox: {
    textAlign: "center",
    marginBottom: "4rem",
  },
  avatar: {
    width: "8rem",
    height: "8rem",
    borderRadius: "50%",
    backgroundColor: "#e67e22",
    color: "#fff",
    fontSize: "3.2rem",
    fontWeight: "700",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto 1.6rem",
  },
  name: {
    fontSize: "2.4rem",
    fontWeight: "700",
    color: "#333",
    marginBottom: "0.4rem",
  },
  emailText: {
    fontSize: "1.6rem",
    color: "#6f6f6f",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: "16px",
    padding: "4.8rem",
    boxShadow: "0 2px 24px rgba(0,0,0,0.08)",
  },
  tabs: {
    display: "flex",
    marginBottom: "3.2rem",
    borderBottom: "2px solid #fdf2e9",
  },
  tab: (active) => ({
    flex: 1,
    padding: "1.2rem",
    background: "none",
    border: "none",
    borderBottom: active ? "3px solid #e67e22" : "3px solid transparent",
    color: active ? "#e67e22" : "#6f6f6f",
    cursor: "pointer",
    fontWeight: active ? "700" : "500",
    fontSize: "1.6rem",
    marginBottom: "-2px",
    transition: "all 0.3s",
    fontFamily: "inherit",
  }),
  formGroup: {
    marginBottom: "2.4rem",
  },
  label: {
    display: "block",
    fontSize: "1.6rem",
    fontWeight: "500",
    marginBottom: "1.2rem",
    color: "#333",
  },
  input: {
    width: "100%",
    padding: "1.2rem",
    fontSize: "1.8rem",
    fontFamily: "inherit",
    color: "#333",
    border: "none",
    backgroundColor: "#fdf2e9",
    borderRadius: "9px",
    boxShadow: "0 1px 2px rgba(0, 0, 0, 0.1)",
    boxSizing: "border-box",
  },
  btn: {
    width: "100%",
    padding: "1.2rem 2.4rem",
    backgroundColor: "#e67e22",
    color: "#fff",
    border: "none",
    borderRadius: "9px",
    fontSize: "1.8rem",
    fontWeight: "600",
    cursor: "pointer",
    fontFamily: "inherit",
    transition: "all 0.3s",
    marginTop: "0.8rem",
  },
  success: {
    backgroundColor: "#d4edda",
    color: "#155724",
    padding: "1.2rem 1.6rem",
    borderRadius: "9px",
    marginBottom: "2.4rem",
    fontSize: "1.6rem",
  },
  error: {
    backgroundColor: "#f8d7da",
    color: "#721c24",
    padding: "1.2rem 1.6rem",
    borderRadius: "9px",
    marginBottom: "2.4rem",
    fontSize: "1.6rem",
  },

  addrCard: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fdf2e9",
    borderRadius: "9px",
    padding: "1.6rem",
    marginBottom: "1.2rem",
  },
  addrLabel: {
    fontSize: "1.6rem",
    fontWeight: "700",
    color: "#333",
    display: "block",
    marginBottom: "0.4rem",
  },
  addrText: {
    fontSize: "1.4rem",
    color: "#6f6f6f",
    margin: 0,
  },
  deleteBtn: {
    background: "none",
    border: "none",
    fontSize: "1.8rem",
    cursor: "pointer",
    padding: "0.4rem",
  },
};
