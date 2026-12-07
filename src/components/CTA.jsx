import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login, register, saveToken, saveUser } from "../services/authService";

function CTA() {
  const navigate = useNavigate();
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regWhere, setRegWhere] = useState("");
  const [regError, setRegError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError("");
    const data = await login(loginEmail, loginPassword);
    if (data.token) {
      saveToken(data.token);
      saveUser(data.user); // ← AJOUT : sauvegarde l'utilisateur avec son rôle
      window.dispatchEvent(new Event("authChange"));

      // ✅ REDIRECTION SELON LE RÔLE
      if (data.user?.role === "admin") {
        navigate("/admin");
      } else {
        navigate("/menu");
      }
    } else {
      setLoginError(data.message || "Invalid email or password");
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setRegError("");
    const data = await register(regName, regEmail, regPassword);
    if (data.token) {
      saveToken(data.token);
      saveUser(data.user); // ← AJOUT : sauvegarde l'utilisateur avec son rôle
      window.dispatchEvent(new Event("authChange"));

      // Les nouveaux comptes sont toujours "user" donc vont vers /menu
      navigate("/menu");
    } else {
      setRegError(data.message || "Registration failed. Please try again.");
    }
  };

  return (
    <section className="section-cta" id="cta" style={{ paddingTop: "16rem" }}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "4.8rem",
          padding: "0 3.2rem",
          maxWidth: "200rem",
          margin: "0 auto",
        }}
      >
        {/* LOGIN */}
        <div className="cta" id="login">
          <div className="cta-text-box">
            <h2 className="heading-secondary">Welcome back!</h2>
            <p className="cta-text">
              Sign in to your Omnifood account and continue eating healthy every
              day.
            </p>
            <form className="cta-form" onSubmit={handleLogin}>
              <div>
                <label htmlFor="login-email">Email address</label>
                <input
                  id="login-email"
                  type="email"
                  placeholder="me@example.com"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  required
                />
              </div>
              <div>
                <label htmlFor="login-password">Password</label>
                <input
                  id="login-password"
                  type="password"
                  placeholder="Your password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  required
                />
              </div>
              {loginError && (
                <p style={{ color: "red", gridColumn: "1/-1" }}>{loginError}</p>
              )}
              <button className="btn btn--form" type="submit">
                Sign in
              </button>
            </form>
          </div>
          <div
            className="cta-img-box"
            role="img"
            aria-label="Woman enjoying food"
          ></div>
        </div>

        {/* REGISTER */}
        <div className="cta">
          <div className="cta-text-box">
            <h2 className="heading-secondary">Get your first meal for free!</h2>
            <p className="cta-text">
              Healthy, tasty and hassle-free meals are waiting for you. Start
              eating well today.
            </p>
            <form className="cta-form" onSubmit={handleRegister}>
              <div>
                <label htmlFor="reg-name">Full Name</label>
                <input
                  id="reg-name"
                  type="text"
                  placeholder="John Smith"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  required
                />
              </div>
              <div>
                <label htmlFor="reg-email">Email address</label>
                <input
                  id="reg-email"
                  type="email"
                  placeholder="me@example.com"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  required
                />
              </div>
              <div>
                <label htmlFor="reg-password">Password</label>
                <input
                  id="reg-password"
                  type="password"
                  placeholder="Minimum 6 characters"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  required
                />
              </div>
              <div>
                <label htmlFor="select-where">
                  Where did you hear from us?
                </label>
                <select
                  id="select-where"
                  value={regWhere}
                  onChange={(e) => setRegWhere(e.target.value)}
                  required
                >
                  <option value="">Choose one option</option>
                  <option value="friends">Friends and family</option>
                  <option value="youtube">YouTube video</option>
                  <option value="podcast">Podcast</option>
                  <option value="ad">Facebook ad</option>
                  <option value="others">Others</option>
                </select>
              </div>
              {regError && (
                <p style={{ color: "red", gridColumn: "1/-1" }}>{regError}</p>
              )}
              <button className="btn btn--form" type="submit">
                Sign up now
              </button>
            </form>
          </div>
          <div
            className="cta-img-box"
            role="img"
            aria-label="Woman enjoying food"
          ></div>
        </div>
      </div>
    </section>
  );
}

export default CTA;
