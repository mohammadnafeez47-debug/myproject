const mongoose = require("mongoose");

const doctorSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  specialty: {
    type: String,
    required: true
  },
  experience: {
    type: String,
    required: true
  },
  fee: {
    type: Number,
    required: true
  },
  about: {
    type: String,
    required: true
  },
  image: {
    type: String   // we will store image path
  }
}, { timestamps: true });

module.exports = mongoose.model("Doctor", doctorSchema);