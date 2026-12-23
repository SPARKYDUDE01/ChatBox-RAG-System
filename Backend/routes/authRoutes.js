const express = require("express");
const router = express.Router();
const verifyToken = require("../middleware/authMiddleware");
const verifyAdmin = require("../middleware/adminMiddleware");
const {
  registerUser,
  loginUser,
  logoutUser,
  getUsers,
} = require("../controllers/authController");
router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/logout", logoutUser);
router.get("/users", verifyToken, verifyAdmin, getUsers);

module.exports = router;
