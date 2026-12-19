
const express = require("express");

const {
  createBooking,
  getMyBookings,
  cancelBooking,
} = require("../controllers/bookingController");

const verifyToken = require("../middleware/verifyToken");

const router = express.Router();

// All booking routes require authentication
router.post("/", verifyToken, createBooking);
router.get("/my-bookings", verifyToken, getMyBookings);
router.patch("/:id/cancel", verifyToken, cancelBooking);

module.exports = router;
