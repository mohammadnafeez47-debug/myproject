const mongoose = require("mongoose");
const { v4: uuidv4 } = require("uuid");

const reminderSchema = new mongoose.Schema({
  _id: {
    type: String,
    default: uuidv4
  },
  patientId: {
    type: String,
    ref: "User",
    required: [true, "Patient ID is required"]
  },
  prescriptionId: {
    type: String,
    ref: "Prescription",
    required: [true, "Prescription ID is required"]
  },
  medicineName: {
    type: String,
    required: [true, "Medicine name is required"]
  },
  dosage: {
    type: String,
    required: [true, "Dosage is required"]
  },
  frequency: {
    type: String,
    required: [true, "Frequency is required"]
  },
  reminderTimes: [{
    type: String, // Format: "HH:MM" (24-hour format)
    required: true
  }],
  startDate: {
    type: Date,
    required: [true, "Start date is required"]
  },
  endDate: {
    type: Date,
    required: [true, "End date is required"]
  },
  isActive: {
    type: Boolean,
    default: true
  },
  completedDates: [{
    date: Date,
    time: String,
    takenAt: {
      type: Date,
      default: Date.now
    }
  }],
  missedDates: [{
    date: Date,
    time: String
  }]
}, { 
  timestamps: true,
  _id: false
});

// Indexes
reminderSchema.index({ patientId: 1 });
reminderSchema.index({ prescriptionId: 1 });
reminderSchema.index({ isActive: 1 });
reminderSchema.index({ startDate: 1, endDate: 1 });

module.exports = mongoose.model("Reminder", reminderSchema);
