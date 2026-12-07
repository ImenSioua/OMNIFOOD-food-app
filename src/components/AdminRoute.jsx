import { Navigate } from "react-router-dom";

function AdminRoute({ children }) {
  // Récupération directe depuis localStorage
  const userData = localStorage.getItem("user");
  const user = userData ? JSON.parse(userData) : null;

  console.log("AdminRoute - user:", user); // Pour debug

  // Si pas admin, rediriger vers menu
  if (!user || user.role !== "admin") {
    console.log("Pas admin, redirection vers /menu");
    return <Navigate to="/menu" replace />;
  }

  console.log("Admin autorisé !");
  return children;
}

export default AdminRoute;
