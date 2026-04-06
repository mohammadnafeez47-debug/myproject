const mongoose = require("mongoose");
const { v4: uuidv4 } = require("uuid");

const doctorSchema = new mongoose.Schema({
  _id: {
    type: String,
    default: uuidv4
  },
  name: {
    type: String,
    required: [true, "Doctor name is required"],
    trim: true
  },
  email: {
    type: String,
    unique: true,
    sparse: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, "Please provide a valid email"]
  },
  specialty: {
    type: String,
    required: [true, "Specialty is required"],
    enum: [
      "General Physician",
      "Gynecologist",
      "Dermatologist",
      "Pediatrician",
      "Neurologist",
      "Cardiologist",
      "Orthopedic",
      "ENT Specialist",
      "Ophthalmologist",
      "Psychiatrist",
      "Other"
    ]
  },
  experience: {
    type: String,
    required: [true, "Experience is required"]
  },
  qualifications: {
    type: String,
    default: "MBBS"
  },
  fee: {
    type: Number,
    required: [true, "Consultation fee is required"],
    min: [0, "Fee cannot be negative"]
  },
  about: {
    type: String,
    required: [true, "About section is required"],
    maxlength: [1000, "About section cannot exceed 1000 characters"]
  },
  image: {
    type: String,
    default: null
  },
  availability: [{
    day: {
      type: String,
      enum: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
    },
    slots: [{
      startTime: String,
      endTime: String,
      isBooked: { type: Boolean, default: false }
    }]
  }],
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  totalReviews: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  },
  hospitalName: {
    type: String
  },
  location: {
    address: String,
    city: String,
    state: String,
    country: { type: String, default: "India" }
  }
}, { 
  timestamps: true,
  _id: false
});

// Indexes
doctorSchema.index({ specialty: 1 });
doctorSchema.index({ rating: -1 });
doctorSchema.index({ fee: 1 });
doctorSchema.index({ isActive: 1 });

module.exports = mongoose.model("Doctor", doctorSchema);
