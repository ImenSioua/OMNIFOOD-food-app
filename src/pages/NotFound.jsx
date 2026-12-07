import { useNavigate } from "react-router-dom";

function NotFound() {
  const navigate = useNavigate();

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#fafafa",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
        textAlign: "center",
        padding: "3.2rem",
      }}
    >
      {/* ILLUSTRATION */}
      <div style={{ fontSize: "10rem", marginBottom: "2.4rem" }}>🍽️</div>

      {/* 404 */}
      <h1
        style={{
          fontSize: "12rem",
          fontWeight: "900",
          color: "#e67e22",
          lineHeight: 1,
          marginBottom: "1.6rem",
          opacity: 0.2,
        }}
      >
        404
      </h1>

      {/* MESSAGE */}
      <h2
        style={{
          fontSize: "3.2rem",
          fontWeight: "700",
          color: "#333",
          marginBottom: "1.6rem",
          marginTop: "-4rem",
        }}
      >
        Oops! Page not found 😔
      </h2>

      <p
        style={{
          fontSize: "1.8rem",
          color: "#888",
          marginBottom: "4rem",
          maxWidth: "50rem",
        }}
      >
        Looks like this page went on a food break and never came back!
      </p>

      {/* BOUTONS */}
      <div style={{ display: "flex", gap: "1.6rem" }}>
        <button
          onClick={() => navigate(-1)}
          style={{
            padding: "1.4rem 3.2rem",
            fontSize: "1.6rem",
            fontWeight: "600",
            borderRadius: "100px",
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
          ← Go Back
        </button>

        <button
          onClick={() => navigate("/")}
          style={{
            padding: "1.4rem 3.2rem",
            fontSize: "1.6rem",
            fontWeight: "600",
            borderRadius: "100px",
            border: "none",
            backgroundColor: "#e67e22",
            color: "#fff",
            cursor: "pointer",
            boxShadow: "0 4px 16px rgba(230,126,34,0.4)",
          }}
        >
          🏠 Go Home
        </button>
      </div>
    </div>
  );
}

export default NotFound;
