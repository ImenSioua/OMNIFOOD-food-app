import User from "../models/User.js";

const admin = async (req, res, next) => {
  const user = await User.findById(req.userId);

  if (user.role !== "admin") {
    return res.status(403).json({ message: "Access denied" });
  }

  next();
};

export default admin;
