const mongoose = require("mongoose");
const { v4: uuidv4 } = require("uuid");

const reviewSchema = new mongoose.Schema({
  _id: {
    type: String,
    default: uuidv4
  },
  doctorId: {
    type: String,
    ref: "Doctor",
    required: [true, "Doctor ID is required"]
  },
  patientId: {
    type: String,
    ref: "User",
    required: [true, "Patient ID is required"]
  },
  patientName: {
    type: String,
    required: [true, "Patient name is required"]
  },
  appointmentId: {
    type: String,
    ref: "Appointment",
    required: [true, "Appointment ID is required"]
  },
  rating: {
    type: Number,
    required: [true, "Rating is required"],
    min: [1, "Rating must be at least 1"],
    max: [5, "Rating cannot exceed 5"]
  },
  comment: {
    type: String,
    maxlength: [500, "Comment cannot exceed 500 characters"]
  },
  isVerified: {
    type: Boolean,
    default: false
  }
}, { 
  timestamps: true,
  _id: false
});

// Indexes
reviewSchema.index({ doctorId: 1 });
reviewSchema.index({ patientId: 1 });
reviewSchema.index({ rating: -1 });
reviewSchema.index({ createdAt: -1 });

module.exports = mongoose.model("Review", reviewSchema);
