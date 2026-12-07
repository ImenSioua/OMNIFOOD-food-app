import { useState, useEffect } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { isAuthenticated, logout, getUser } from "../services/authService";
import toast from "react-hot-toast";
import NotificationBell from "./NotificationBell";

function Header({ onLogout }) {
  const [navOpen, setNavOpen] = useState(false);
  const [loggedIn, setLoggedIn] = useState(isAuthenticated());

  const navigate = useNavigate();
  const location = useLocation();

  const user = getUser();
  const isAdmin = user?.role === "admin";

  useEffect(() => {
    const sectionHero = document.querySelector(".section-hero");

    if (!sectionHero) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) document.body.classList.add("sticky");
        else document.body.classList.remove("sticky");
      },
      {
        root: null,
        threshold: 0,
        rootMargin: "-80px",
      },
    );

    observer.observe(sectionHero);

    return () => observer.disconnect();
  }, [location]);

  const handleNavClick = (e, anchor) => {
    e.preventDefault();

    if (location.pathname !== "/") {
      navigate("/");

      setTimeout(() => {
        document.querySelector(anchor)?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } else {
      document.querySelector(anchor)?.scrollIntoView({ behavior: "smooth" });
    }

    setNavOpen(false);
  };

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to log out?")) {
      logout();
      setLoggedIn(false);

      if (onLogout) onLogout();

      toast.success("👋 Déconnecté avec succès !");
      navigate("/");
    }
  };

  return (
    <header className={`header ${navOpen ? "nav-open" : ""}`}>
      {/* Logo */}
      <Link to="/">
        <img
          className="logo"
          alt="Omnifood logo"
          src="/img/omnifood-logo.png"
        />
      </Link>

      {/* Navigation */}
      <nav className="main-nav">
        <ul className="main-nav-list">
          {/* Navigation publique - seulement sur HOME */}
          {location.pathname === "/" && (
            <>
              <li>
                <a
                  className="main-nav-link"
                  href="#how"
                  onClick={(e) => handleNavClick(e, "#how")}
                >
                  How it works
                </a>
              </li>

              <li>
                <a
                  className="main-nav-link"
                  href="#meals"
                  onClick={(e) => handleNavClick(e, "#meals")}
                >
                  Meals
                </a>
              </li>

              <li>
                <a
                  className="main-nav-link"
                  href="#testimonials"
                  onClick={(e) => handleNavClick(e, "#testimonials")}
                >
                  Testimonials
                </a>
              </li>

              <li>
                <a
                  className="main-nav-link"
                  href="#pricing"
                  onClick={(e) => handleNavClick(e, "#pricing")}
                >
                  Pricing
                </a>
              </li>
            </>
          )}

          {/* Utilisateur connecté */}
          {loggedIn && !isAdmin && (
            <>
              <li>
                <a
                  className="main-nav-link"
                  href="/profile"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate("/profile");
                  }}
                >
                  👤 Profile
                </a>
              </li>

              <li>
                <a
                  className="main-nav-link"
                  href="/menu"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate("/menu");
                  }}
                >
                  🍽️ Menu
                </a>
              </li>

              <li>
                <a
                  className="main-nav-link"
                  href="/orders"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate("/orders");
                  }}
                >
                  📦 My Orders
                </a>
              </li>

              <li>
                <a
                  className="main-nav-link"
                  href="/favorites"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate("/favorites");
                  }}
                >
                  ❤️ Favorites
                </a>
              </li>

              <li>
                <NotificationBell />
              </li>
            </>
          )}

          {/* Administrateur */}
          {loggedIn && isAdmin && (
            <li>
              <a
                className="main-nav-link"
                href="/admin"
                onClick={(e) => {
                  e.preventDefault();
                  navigate("/admin");
                }}
              >
                📊 Admin Dashboard
              </a>
            </li>
          )}

          {/* Déconnexion */}
          {loggedIn && (
            <li>
              <a
                className="main-nav-link nav-cta"
                href="/logout"
                onClick={(e) => {
                  e.preventDefault();
                  handleLogout();
                }}
                style={{ cursor: "pointer" }}
              >
                Logout
              </a>
            </li>
          )}

          {/* Utilisateur non connecté */}
          {!loggedIn && (
            <li>
              <a
                className="main-nav-link nav-cta"
                href="#cta"
                onClick={(e) => handleNavClick(e, "#cta")}
              >
                Try for free
              </a>
            </li>
          )}
        </ul>
      </nav>

      {/* Menu mobile */}
      <button className="btn-mobile-nav" onClick={() => setNavOpen(!navOpen)}>
        <ion-icon className="icon-mobile-nav" name="menu-outline"></ion-icon>

        <ion-icon className="icon-mobile-nav" name="close-outline"></ion-icon>
      </button>
    </header>
  );
}

export default Header;
