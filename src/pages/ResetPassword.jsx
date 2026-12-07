import { useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { resetPassword } from "../services/authService";

export default function ResetPassword() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const token = params.get("token");
  const [form, setForm] = useState({ newPassword: "", confirm: "" });
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.newPassword !== form.confirm)
      return setErr("Les mots de passe ne correspondent pas.");
    if (form.newPassword.length < 6) return setErr("Minimum 6 caractères.");

    setLoading(true);
    setErr("");
    try {
      await resetPassword(token, form.newPassword);
      setMsg("✅ Mot de passe réinitialisé !");
      setTimeout(() => navigate("/"), 2000);
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  };

  if (!token)
    return (
      <section style={s.section}>
        <div style={s.container}>
          <div style={s.card}>
            <div style={s.error}>❌ Lien invalide.</div>
          </div>
        </div>
      </section>
    );

  return (
    <section style={s.section}>
      <div style={s.container}>
        <div style={s.card}>
          <div style={s.iconBox}>🔒</div>
          <h2 style={s.title}>Nouveau mot de passe</h2>
          <p style={s.subtitle}>Choisissez un nouveau mot de passe sécurisé.</p>

          {msg && <div style={s.success}>{msg}</div>}
          {err && <div style={s.error}>{err}</div>}

          {!msg && (
            <form onSubmit={handleSubmit}>
              <div style={s.formGroup}>
                <label style={s.label}>Nouveau mot de passe</label>
                <input
                  style={s.input}
                  type="password"
                  placeholder="Minimum 6 caractères"
                  value={form.newPassword}
                  onChange={(e) =>
                    setForm({ ...form, newPassword: e.target.value })
                  }
                  required
                />
              </div>
              <div style={s.formGroup}>
                <label style={s.label}>Confirmer</label>
                <input
                  style={s.input}
                  type="password"
                  placeholder="••••••••"
                  value={form.confirm}
                  onChange={(e) =>
                    setForm({ ...form, confirm: e.target.value })
                  }
                  required
                />
              </div>
              <button style={s.btn} type="submit" disabled={loading}>
                {loading ? "En cours..." : "Réinitialiser"}
              </button>
            </form>
          )}
        </div>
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
  container: { maxWidth: "50rem", margin: "0 auto", padding: "0 3.2rem" },
  card: {
    backgroundColor: "#fff",
    borderRadius: "11px",
    padding: "4.8rem",
    boxShadow: "0 2.4rem 4.8rem rgba(0,0,0,0.075)",
  },
  iconBox: { textAlign: "center", fontSize: "4rem", marginBottom: "1.6rem" },
  title: {
    fontSize: "2.4rem",
    fontWeight: "700",
    color: "#333",
    textAlign: "center",
    marginBottom: "0.8rem",
  },
  subtitle: {
    fontSize: "1.6rem",
    color: "#6f6f6f",
    textAlign: "center",
    marginBottom: "3.2rem",
  },
  formGroup: { marginBottom: "2.4rem" },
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
    boxShadow: "0 1px 2px rgba(0,0,0,0.1)",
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
  },
  success: {
    backgroundColor: "#d4edda",
    color: "#155724",
    padding: "1.6rem",
    borderRadius: "9px",
    fontSize: "1.6rem",
    textAlign: "center",
    marginBottom: "2rem",
  },
  error: {
    backgroundColor: "#f8d7da",
    color: "#721c24",
    padding: "1.2rem 1.6rem",
    borderRadius: "9px",
    marginBottom: "2.4rem",
    fontSize: "1.6rem",
  },
};
