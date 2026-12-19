
const Car = require("../models/Car");

// Get all cars with optional search and filtering
const getCars = async (req, res) => {
  try {
    const search = String(req.query.search || "").trim();
    const type = String(req.query.type || "").trim();

    if (search.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Search term cannot exceed 100 characters.",
      });
    }

    const filter = {};

    if (search) {
      filter.carName = {
        $regex: search,
        $options: "i",
      };
    }

    if (type && type !== "All") {
      filter.carType = type;
    }

    const cars = await Car.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: cars.length,
      cars,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve cars.",
    });
  }
};

// Get a single car by ID
const getCarById = async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);

    if (!car) {
      return res.status(404).json({
        success: false,
        message: "Car not found.",
      });
    }

    res.status(200).json({
      success: true,
      car,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid car ID.",
    });
  }
};

// Add a new car
const addCar = async (req, res) => {
  try {
    const {
      carName,
      carImage,
      carType,
      price,
      seats,
      pickupLocation,
      availability,
      description,
    } = req.body;

    const newCar = await Car.create({
      carName,
      carImage,
      carType,
      price,
      seats,
      pickupLocation,
      availability,
      description,
      owner: req.user.uid,
    });

    res.status(201).json({
      success: true,
      message: "Car added successfully.",
      car: newCar,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Failed to add car.",
    });
  }
};

// Get cars added by the logged-in user
const getMyCars = async (req, res) => {
  try {
    const cars = await Car.find({
      owner: req.user.uid,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: cars.length,
      cars,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve your cars.",
    });
  }
};

// Update a car securely
const updateCar = async (req, res) => {
  try {
    const {
      carName,
      carImage,
      carType,
      price,
      seats,
      pickupLocation,
      availability,
      description,
    } = req.body;

    const allowedUpdates = {
      carName,
      carImage,
      carType,
      price,
      seats,
      pickupLocation,
      availability,
      description,
    };

    // Remove fields that were not provided
    Object.keys(allowedUpdates).forEach((key) => {
      if (allowedUpdates[key] === undefined) {
        delete allowedUpdates[key];
      }
    });

    if (Object.keys(allowedUpdates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide at least one field to update.",
      });
    }

    const updatedCar = await Car.findOneAndUpdate(
      {
        _id: req.params.id,
        owner: req.user.uid,
      },
      { $set: allowedUpdates },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedCar) {
      return res.status(404).json({
        success: false,
        message: "Car not found or you are not authorized.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Car updated successfully.",
      car: updatedCar,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Failed to update car.",
    });
  }
};

// Delete a car
const deleteCar = async (req, res) => {
  try {
    const deletedCar = await Car.findOneAndDelete({
      _id: req.params.id,
      owner: req.user.uid,
    });

    if (!deletedCar) {
      return res.status(404).json({
        success: false,
        message: "Car not found or you are not authorized.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Car deleted successfully.",
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid car ID.",
    });
  }
};

module.exports = {
  getCars,
  getCarById,
  addCar,
  getMyCars,
  updateCar,
  deleteCar,
};
