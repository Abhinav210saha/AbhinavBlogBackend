const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");

const listUsers = asyncHandler(async (_req, res) => {
  const users = await User.find().select("-password").sort({ createdAt: -1 });
  res.json({ users });
});

const updateUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name, role, status } = req.body;

  const user = await User.findById(id);
  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  user.name = name ?? user.name;
  user.role = role ?? user.role;
  user.status = status ?? user.status;

  await user.save();

  res.json({
    message: "User updated",
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status
    }
  });
});

const deleteUser = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const user = await User.findById(id);
  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  await user.deleteOne();
  res.json({ message: "User deleted" });
});

module.exports = {
  listUsers,
  updateUser,
  deleteUser
};
