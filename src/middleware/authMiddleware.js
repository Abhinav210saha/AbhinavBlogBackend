const jwt = require("jsonwebtoken");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");

const protect = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    const error = new Error("Not authorized. Token missing.");
    error.statusCode = 401;
    throw error;
  }

  const token = authHeader.split(" ")[1];
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  const user = await User.findById(decoded.id).select("-password");

  if (!user || user.status !== "active") {
    const error = new Error("Not authorized. Invalid or inactive user.");
    error.statusCode = 401;
    throw error;
  }

  req.user = user;
  next();
});

const allowRoles = (...roles) => (req, _res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    const error = new Error("Forbidden: insufficient permissions.");
    error.statusCode = 403;
    throw error;
  }
  next();
};

module.exports = { protect, allowRoles };
