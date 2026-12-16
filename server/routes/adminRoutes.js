const express = require("express");
const router = express.Router();

const {
  getAllUsers,
  getUserById,
  updateUserStatus,
} = require("../controllers/adminController");
const { getAllItemsAdmin } = require("../controllers/itemController");

const { protect, adminOnly } = require("../middleware/authMiddleware");

router.get("/users", protect, adminOnly, getAllUsers);
router.get("/users/:id", protect, adminOnly, getUserById);
router.patch("/users/:id/status", protect, adminOnly, updateUserStatus);
router.get("/items", protect, adminOnly, getAllItemsAdmin);

module.exports = router;