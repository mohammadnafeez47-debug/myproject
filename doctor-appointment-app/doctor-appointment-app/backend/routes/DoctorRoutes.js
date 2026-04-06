const express = require("express");
const router = express.Router();
const Doctor = require("../models/Doctor");
const { verifyToken, isAdmin } = require("../middleware/authMiddleware");

// ➜ Add Doctor (Admin Only)
router.post("/add", verifyToken, isAdmin, async (req, res) => {
  try {
    const newDoctor = new Doctor(req.body);
    await newDoctor.save();
    res.status(201).json({ message: "Doctor Added Successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
});

// ➜ Get All Doctors (Public)
router.get("/", async (req, res) => {
  try {
    const doctors = await Doctor.find();
    res.json(doctors);
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
});

// DELETE DOCTOR (Admin Only)
router.delete("/delete/:id", verifyToken, isAdmin, async (req, res) => {
  try {
    await Doctor.findByIdAndDelete(req.params.id);
    res.json({ message: "Doctor deleted successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server Error" });
  }
});

// UPDATE DOCTOR (Admin Only)
router.put("/update/:id", verifyToken, isAdmin, async (req, res) => {
  try {

    const updatedDoctor = await Doctor.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    res.json({ message: "Doctor updated successfully", updatedDoctor });

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server Error" });
  }
});

module.exports = router;