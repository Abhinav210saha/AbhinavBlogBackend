const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const generateToken = require("../utils/generateToken");

const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  status: user.status,
  createdAt: user.createdAt
});

const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const existing = await User.findOne({ email: email?.toLowerCase() });
  if (existing) {
    const error = new Error("Email already registered");
    error.statusCode = 409;
    throw error;
  }

  const user = await User.create({
    name,
    email,
    password,
    role: "viewer"
  });

  res.status(201).json({
    message: "Registered successfully",
    token: generateToken(user._id),
    user: sanitizeUser(user)
  });
});

const createUserByAdmin = asyncHandler(async (req, res) => {
  const { name, email, password, role, status } = req.body;

  const existing = await User.findOne({ email: email?.toLowerCase() });
  if (existing) {
    const error = new Error("Email already registered");
    error.statusCode = 409;
    throw error;
  }

  const user = await User.create({ name, email, password, role, status });

  res.status(201).json({
    message: "User created",
    user: sanitizeUser(user)
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email?.toLowerCase() });
  if (!user || !(await user.matchPassword(password))) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  if (user.status !== "active") {
    const error = new Error("User account is inactive");
    error.statusCode = 403;
    throw error;
  }

  res.json({
    message: "Login successful",
    token: generateToken(user._id),
    user: sanitizeUser(user)
  });
});

const me = asyncHandler(async (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
});

module.exports = {
  register,
  createUserByAdmin,
  login,
  me
};
