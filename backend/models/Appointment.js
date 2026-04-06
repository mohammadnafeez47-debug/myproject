const mongoose = require("mongoose");
const { v4: uuidv4 } = require("uuid");

const appointmentSchema = new mongoose.Schema({
  _id: {
    type: String,
    default: uuidv4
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
  patientEmail: {
    type: String,
    required: [true, "Patient email is required"]
  },
  doctorId: {
    type: String,
    ref: "Doctor",
    required: [true, "Doctor ID is required"]
  },
  doctorName: {
    type: String,
    required: [true, "Doctor name is required"]
  },
  problem: {
    type: String,
    required: [true, "Problem description is required"],
    maxlength: [500, "Problem description cannot exceed 500 characters"]
  },
  date: {
    type: Date,
    required: [true, "Appointment date is required"]
  },
  time: {
    type: String,
    required: [true, "Appointment time is required"]
  },
  status: {
    type: String,
    enum: ["Pending", "Confirmed", "Completed", "Cancelled", "Rescheduled"],
    default: "Pending"
  },
  paymentStatus: {
    type: String,
    enum: ["Pending", "Paid", "Refunded", "Failed"],
    default: "Pending"
  },
  paymentId: {
    type: String
  },
  amount: {
    type: Number,
    required: [true, "Appointment amount is required"],
    min: [0, "Amount cannot be negative"]
  },
  prescriptionId: {
    type: String,
    ref: "Prescription"
  },
  notes: {
    type: String,
    maxlength: [1000, "Notes cannot exceed 1000 characters"]
  },
  cancellationReason: {
    type: String
  },
  cancelledAt: {
    type: Date
  }
}, { 
  timestamps: true,
  _id: false
});

// Indexes
appointmentSchema.index({ patientId: 1 });
appointmentSchema.index({ doctorId: 1 });
appointmentSchema.index({ date: 1 });
appointmentSchema.index({ status: 1 });
appointmentSchema.index({ paymentStatus: 1 });

module.exports = mongoose.model("Appointment", appointmentSchema);
