const mongoose = require("mongoose");
const Booking = require("../models/Booking");
const Car = require("../models/Car");

// Create a new booking
const createBooking = async (req, res) => {
  try {
    const { carId, pickupDate, returnDate, driverNeeded, specialNote } =
      req.body;

    // Validate required fields
    if (!carId || !pickupDate || !returnDate || !driverNeeded) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required booking details.",
      });
    }

    // Validate special note length
    if (specialNote && String(specialNote).length > 500) {
      return res.status(400).json({
        success: false,
        message: "Special note cannot exceed 500 characters.",
      });
    }

    // Validate MongoDB car ID
    if (!mongoose.Types.ObjectId.isValid(carId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid car ID.",
      });
    }

    // Validate dates
    const pickup = new Date(pickupDate);
    const returning = new Date(returnDate);

    if (
      Number.isNaN(pickup.getTime()) ||
      Number.isNaN(returning.getTime()) ||
      returning <= pickup
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid pickup and return dates.",
      });
    }

    if (!["yes", "no"].includes(driverNeeded)) {
      return res.status(400).json({
        success: false,
        message: "Driver selection must be yes or no.",
      });
    }

    // Find the selected car
    const car = await Car.findById(carId);

    if (!car) {
      return res.status(404).json({
        success: false,
        message: "Car not found.",
      });
    }

    // Calculate rental duration and price on the server
    const rentalDays = Math.ceil(
      (Date.UTC(
        returning.getUTCFullYear(),
        returning.getUTCMonth(),
        returning.getUTCDate(),
      ) -
        Date.UTC(
          pickup.getUTCFullYear(),
          pickup.getUTCMonth(),
          pickup.getUTCDate(),
        )) /
        (1000 * 60 * 60 * 24),
    );

    if (rentalDays < 1) {
      return res.status(400).json({
        success: false,
        message: "Rental duration must be at least one day.",
      });
    }

    const totalPrice = rentalDays * car.price;

    const booking = await Booking.create({
      car: car._id,
      user: req.user.uid,
      carName: car.carName,
      carImage: car.carImage,
      price: car.price,
      pickupDate: pickup,
      returnDate: returning,
      rentalDays,
      totalPrice,
      driverNeeded,
      specialNote: specialNote || "",
    });

    // Increase the car's booking count
    await Car.findByIdAndUpdate(car._id, {
      $inc: { bookingCount: 1 },
    });

    return res.status(201).json({
      success: true,
      message: "Booking created successfully.",
      booking,
    });
  } catch (error) {
    console.error("Booking creation failed:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to create booking.",
    });
  }
};

// Get bookings belonging to the logged-in user
const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({
      user: req.user.uid,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    console.error("Fetching bookings failed:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve your bookings.",
    });
  }
};

// Cancel a booking
const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findOne({
      _id: req.params.id,
      user: req.user.uid,
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found or you are not authorized.",
      });
    }

    if (booking.status === "Cancelled") {
      return res.status(400).json({
        success: false,
        message: "This booking is already cancelled.",
      });
    }

    booking.status = "Cancelled";
    await booking.save();

    // Decrease the car's booking count
    await Car.updateOne(
      {
        _id: booking.car,
        bookingCount: { $gt: 0 },
      },
      {
        $inc: { bookingCount: -1 },
      },
    );
    return res.status(200).json({
      success: true,
      message: "Booking cancelled successfully.",
      booking,
    });
  } catch (error) {
    console.error("Booking cancellation failed:", error.message);

    return res.status(400).json({
      success: false,
      message: "Invalid booking ID.",
    });
  }
};

module.exports = {
  createBooking,
  getMyBookings,
  cancelBooking,
};
