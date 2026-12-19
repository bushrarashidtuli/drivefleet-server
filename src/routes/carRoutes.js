const express = require("express");

const {
  getCars,
  getCarById,
  addCar,
  getMyCars,
  updateCar,
  deleteCar,
} = require("../controllers/carController");

const verifyToken = require("../middleware/verifyToken");

const router = express.Router();

// Public routes
router.get("/", getCars);

// Protected route — keep this before /:id
router.get("/my-cars", verifyToken, getMyCars);

// Public route
router.get("/:id", getCarById);

// Protected routes
router.post("/", verifyToken, addCar);
router.put("/:id", verifyToken, updateCar);
router.delete("/:id", verifyToken, deleteCar);

module.exports = router;