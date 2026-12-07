import { useState } from "react";
import { Link } from "react-router-dom";
import { forgotPassword } from "../services/authService";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErr("");
    try {
      await forgotPassword(email);
      setSent(true);
      setMsg("Email envoyé ! Vérifiez votre boîte mail.");
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section style={s.section}>
      <div style={s.container}>
        <div style={s.card}>
          <div style={s.iconBox}>🔑</div>
          <h2 style={s.title}>Mot de passe oublié ?</h2>
          <p style={s.subtitle}>
            Entrez votre email et on vous envoie un lien de réinitialisation.
          </p>

          {!sent ? (
            <form onSubmit={handleSubmit}>
              {err && <div style={s.error}>{err}</div>}
              <div style={s.formGroup}>
                <label style={s.label}>Adresse email</label>
                <input
                  style={s.input}
                  type="email"
                  placeholder="votre@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <button style={s.btn} type="submit" disabled={loading}>
                {loading ? "Envoi en cours..." : "Envoyer le lien"}
              </button>
            </form>
          ) : (
            <div style={s.success}>
              <p>📬 {msg}</p>
            </div>
          )}

          <p style={s.backLink}>
            <Link to="/" style={s.link}>
              ← Retour à l'accueil
            </Link>
          </p>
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
    lineHeight: "1.6",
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
  },
  error: {
    backgroundColor: "#f8d7da",
    color: "#721c24",
    padding: "1.2rem 1.6rem",
    borderRadius: "9px",
    marginBottom: "2.4rem",
    fontSize: "1.6rem",
  },
  backLink: { textAlign: "center", marginTop: "2.4rem" },
  link: {
    color: "#e67e22",
    fontSize: "1.6rem",
    textDecoration: "none",
    fontWeight: "500",
  },
};
