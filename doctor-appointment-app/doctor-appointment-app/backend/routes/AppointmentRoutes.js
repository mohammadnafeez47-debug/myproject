const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");

const Appointment = require("../models/Appointment");
const User = require("../models/User");
const sendEmail = require("../utils/sendEmail");


// 🔐 VERIFY TOKEN
const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ message: "No token provided" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, "secretkey123");
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid token" });
  }
};


/*
  ================================
  ➜ CREATE APPOINTMENT (SECURE)
  ================================
*/
router.post("/book", verifyToken, async (req, res) => {
  try {

    const { patientName, doctorName, problem, date, time } = req.body;

    if (!patientName || !doctorName || !problem || !date) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // 🔐 Get user from token
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const newAppointment = new Appointment({
      patientName,
      doctorName,
      problem,
      date,
      time,
      email: user.email,   // ✅ secure email
      status: "Pending"
    });

    await newAppointment.save();

    // ✅ SEND EMAIL
    await sendEmail(
      user.email,
      "Appointment Confirmation",
      `Your appointment with ${doctorName} is confirmed on ${date} at ${time}`
    );

    // ✅ WHATSAPP LINK (optional)
    const whatsappMessage = `Appointment Confirmed with ${doctorName} on ${date} at ${time}`;
    const whatsappURL = `https://wa.me/919345569753?text=${encodeURIComponent(whatsappMessage)}`;

    console.log("WhatsApp:", whatsappURL);

    res.status(201).json({
      message: "Appointment Booked Successfully ✅",
      appointment: newAppointment
    });

  } catch (error) {
    console.log("BOOK ERROR:", error);
    res.status(500).json({ message: "Server Error" });
  }
});


/*
  ================================
  ➜ GET ALL APPOINTMENTS
  ================================
*/
router.get("/", async (req, res) => {
  try {
    const appointments = await Appointment.find();
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
});


/*
  ======================================
  ➜ GET APPOINTMENTS BY PATIENT EMAIL
  ======================================
*/
router.get("/patient/:email", async (req, res) => {
  try {
    const appointments = await Appointment.find({ email: req.params.email });
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
});


/*
  ======================================
  ➜ UPDATE STATUS (SECURE)
  ======================================
*/
router.put("/update/:id", verifyToken, async (req, res) => {
  try {

    const updated = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );

    res.json(updated);

  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
});

module.exports = router;