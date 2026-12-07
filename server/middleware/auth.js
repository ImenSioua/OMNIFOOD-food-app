import jwt from "jsonwebtoken";
import config from "config";

const auth = (req, res, next) => {
  const token = req.header("Authorization")?.replace("Bearer ", "");

  if (!token) {
    return res.status(401).json({ message: "Accès refusé. Token manquant." });
  }

  try {
    const decoded = jwt.verify(token, config.get("jwtSecret"));
    req.userId = decoded.userId;
    next();
  } catch {
    res.status(401).json({ message: "Token invalide." });
  }
};

export default auth;
