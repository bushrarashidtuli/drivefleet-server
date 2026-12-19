
const mongoose = require("mongoose");

const carSchema = new mongoose.Schema(
  {
    carName: {
      type: String,
      required: true,
      trim: true,
    },
    carImage: {
      type: String,
      required: true,
    },
    carType: {
      type: String,
      required: true,
      enum: ["Sedan", "SUV", "Luxury", "Electric", "Hatchback"],
    },
    price: {
      type: Number,
      required: true,
      min: 1,
    },
    seats: {
      type: Number,
      required: true,
      min: 1,
      max: 20,
    },
    pickupLocation: {
      type: String,
      required: true,
      trim: true,
    },
    availability: {
      type: String,
      enum: ["Available", "Unavailable"],
      default: "Available",
      required: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    owner: {
      type: String,
      required: true,
    },
    bookingCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Car", carSchema);
