const mongoose = require("mongoose");
const { v4: uuidv4 } = require("uuid");

const prescriptionSchema = new mongoose.Schema({
  _id: {
    type: String,
    default: uuidv4
  },
  appointmentId: {
    type: String,
    ref: "Appointment",
    required: [true, "Appointment ID is required"]
  },
  patientId: {
    type: String,
    ref: "User",
    required: [true, "Patient ID is required"]
  },
  doctorId: {
    type: String,
    ref: "Doctor",
    required: [true, "Doctor ID is required"]
  },
  prescriptionImage: {
    type: String,
    required: [true, "Prescription image is required"]
  },
  medicines: [{
    name: {
      type: String,
      required: true
    },
    dosage: {
      type: String
    },
    frequency: {
      type: String
    },
    duration: {
      type: String
    },
    instructions: {
      type: String
    },
    sideEffects: {
      type: String
    },
    interactions: {
      type: String
    }
  }],
  aiAnalysis: {
    summary: String,
    warnings: [String],
    recommendations: [String],
    analyzedAt: {
      type: Date,
      default: Date.now
    }
  },
  diagnosis: {
    type: String
  },
  additionalNotes: {
    type: String,
    maxlength: [1000, "Additional notes cannot exceed 1000 characters"]
  },
  isAnalyzed: {
    type: Boolean,
    default: false
  }
}, { 
  timestamps: true,
  _id: false
});

// Indexes
prescriptionSchema.index({ patientId: 1 });
prescriptionSchema.index({ appointmentId: 1 });
prescriptionSchema.index({ createdAt: -1 });

module.exports = mongoose.model("Prescription", prescriptionSchema);
