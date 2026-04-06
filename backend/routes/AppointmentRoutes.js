const express = require("express");
const router = express.Router();
const { body, validationResult } = require("express-validator");
const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");
const User = require("../models/User");
const sendEmail = require("../utils/sendEmail");
const { verifyToken, isAdmin } = require("../middleware/authMiddleware");

/*
================================
CREATE APPOINTMENT (SECURE)
================================
*/
router.post("/book", 
  verifyToken,
  [
    body("doctorId").notEmpty().withMessage("Doctor ID is required"),
    body("problem").notEmpty().withMessage("Problem description is required"),
    body("date").isISO8601().withMessage("Valid date is required"),
    body("time").notEmpty().withMessage("Time is required")
  ],
  async (req, res) => {
    try {
      // Validation
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { doctorId, problem, date, time } = req.body;

      // Get user and doctor details
      const user = await User.findById(req.user.id);
      const doctor = await Doctor.findById(doctorId);

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      if (!doctor) {
        return res.status(404).json({ message: "Doctor not found" });
      }

      // Check if doctor is available
      if (!doctor.isActive) {
        return res.status(400).json({ message: "Doctor is not available for appointments" });
      }

      // Create appointment
      const newAppointment = new Appointment({
        patientId: req.user.id,
        patientName: user.name,
        patientEmail: user.email,
        doctorId: doctor._id,
        doctorName: doctor.name,
        problem,
        date: new Date(date),
        time,
        amount: doctor.fee,
        status: "Pending",
        paymentStatus: "Pending"
      });

      await newAppointment.save();

      // Send confirmation email
      try {
        await sendEmail(
          user.email,
          "Appointment Booking Confirmation",
          `Dear ${user.name},\n\nYour appointment with Dr. ${doctor.name} (${doctor.specialty}) has been booked.\n\nDate: ${new Date(date).toLocaleDateString()}\nTime: ${time}\n\nPlease complete the payment to confirm your appointment.\n\nAmount: ₹${doctor.fee}\n\nThank you!`
        );
      } catch (emailError) {
        console.error("Email sending failed:", emailError);
      }

      res.status(201).json({
        message: "Appointment booked successfully. Please complete the payment.",
        appointment: newAppointment
      });

    } catch (error) {
      console.error("BOOK APPOINTMENT ERROR:", error);
      res.status(500).json({ 
        message: "Server Error",
        error: process.env.NODE_ENV === "development" ? error.message : undefined 
      });
    }
  }
);

/*
================================
GET ALL APPOINTMENTS (Admin)
================================
*/
router.get("/all", verifyToken, isAdmin, async (req, res) => {
  try {
    const { status, date, page = 1, limit = 20 } = req.query;

    let query = {};
    if (status) query.status = status;
    if (date) {
      const searchDate = new Date(date);
      query.date = {
        $gte: new Date(searchDate.setHours(0, 0, 0)),
        $lt: new Date(searchDate.setHours(23, 59, 59))
      };
    }

    const appointments = await Appointment.find(query)
      .populate("doctorId", "name specialty image")
      .sort({ date: -1, createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const count = await Appointment.countDocuments(query);

    res.json({
      appointments,
      totalPages: Math.ceil(count / limit),
      currentPage: parseInt(page),
      total: count
    });

  } catch (error) {
    console.error("GET ALL APPOINTMENTS ERROR:", error);
    res.status(500).json({ message: "Server Error" });
  }
});

/*
================================
GET PATIENT APPOINTMENTS
================================
*/
router.get("/my-appointments", verifyToken, async (req, res) => {
  try {
    const { status } = req.query;

    let query = { patientId: req.user.id };
    if (status) query.status = status;

    const appointments = await Appointment.find(query)
      .populate("doctorId", "name specialty image qualifications")
      .sort({ date: -1, createdAt: -1 });

    res.json({ appointments });

  } catch (error) {
    console.error("GET MY APPOINTMENTS ERROR:", error);
    res.status(500).json({ message: "Server Error" });
  }
});

/*
================================
GET DOCTOR APPOINTMENTS
================================
*/
router.get("/doctor-appointments", verifyToken, async (req, res) => {
  try {
    const { status, date } = req.query;

    // Find doctor ID from user
    const doctor = await Doctor.findOne({ email: req.user.email });

    if (!doctor) {
      return res.status(404).json({ message: "Doctor profile not found" });
    }

    let query = { doctorId: doctor._id };
    if (status) query.status = status;
    if (date) {
      const searchDate = new Date(date);
      query.date = {
        $gte: new Date(searchDate.setHours(0, 0, 0)),
        $lt: new Date(searchDate.setHours(23, 59, 59))
      };
    }

    const appointments = await Appointment.find(query)
      .sort({ date: 1, time: 1 });

    res.json({ appointments });

  } catch (error) {
    console.error("GET DOCTOR APPOINTMENTS ERROR:", error);
    res.status(500).json({ message: "Server Error" });
  }
});

/*
================================
GET APPOINTMENT BY ID
================================
*/
router.get("/:id", verifyToken, async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate("doctorId", "name specialty image qualifications fee")
      .populate("prescriptionId");

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    // Check authorization
    if (
      appointment.patientId !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({ message: "Access denied" });
    }

    res.json({ appointment });

  } catch (error) {
    console.error("GET APPOINTMENT ERROR:", error);
    res.status(500).json({ message: "Server Error" });
  }
});

/*
================================
UPDATE APPOINTMENT STATUS
================================
*/
router.put("/update-status/:id", verifyToken, async (req, res) => {
  try {
    const { status } = req.body;

    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    // Only admin or the doctor can update status
    if (req.user.role !== "admin") {
      const doctor = await Doctor.findOne({ email: req.user.email });
      if (!doctor || doctor._id !== appointment.doctorId) {
        return res.status(403).json({ message: "Access denied" });
      }
    }

    appointment.status = status;
    await appointment.save();

    res.json({
      message: "Appointment status updated successfully",
      appointment
    });

  } catch (error) {
    console.error("UPDATE STATUS ERROR:", error);
    res.status(500).json({ message: "Server Error" });
  }
});

/*
================================
CANCEL APPOINTMENT
================================
*/
router.put("/cancel/:id", verifyToken, async (req, res) => {
  try {
    const { reason } = req.body;

    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    // Check authorization
    if (appointment.patientId !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ message: "Access denied" });
    }

    // Check if appointment can be cancelled
    if (appointment.status === "Completed") {
      return res.status(400).json({ message: "Cannot cancel completed appointment" });
    }

    if (appointment.status === "Cancelled") {
      return res.status(400).json({ message: "Appointment is already cancelled" });
    }

    // Update appointment
    appointment.status = "Cancelled";
    appointment.cancellationReason = reason;
    appointment.cancelledAt = new Date();
    await appointment.save();

    // Note: Refund should be initiated if payment was made
    // This is handled in the payment routes

    res.json({
      message: "Appointment cancelled successfully",
      appointment
    });

  } catch (error) {
    console.error("CANCEL APPOINTMENT ERROR:", error);
    res.status(500).json({ message: "Server Error" });
  }
});

/*
================================
RESCHEDULE APPOINTMENT
================================
*/
router.put("/reschedule/:id", verifyToken, async (req, res) => {
  try {
    const { date, time } = req.body;

    if (!date || !time) {
      return res.status(400).json({ message: "Date and time are required" });
    }

    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    // Check authorization
    if (appointment.patientId !== req.user.id) {
      return res.status(403).json({ message: "Access denied" });
    }

    // Check if appointment can be rescheduled
    if (appointment.status === "Completed" || appointment.status === "Cancelled") {
      return res.status(400).json({ 
        message: "Cannot reschedule completed or cancelled appointment" 
      });
    }

    // Update appointment
    appointment.date = new Date(date);
    appointment.time = time;
    appointment.status = "Rescheduled";
    await appointment.save();

    // Send notification email
    try {
      await sendEmail(
        appointment.patientEmail,
        "Appointment Rescheduled",
        `Your appointment with Dr. ${appointment.doctorName} has been rescheduled to ${new Date(date).toLocaleDateString()} at ${time}`
      );
    } catch (emailError) {
      console.error("Email sending failed:", emailError);
    }

    res.json({
      message: "Appointment rescheduled successfully",
      appointment
    });

  } catch (error) {
    console.error("RESCHEDULE APPOINTMENT ERROR:", error);
    res.status(500).json({ message: "Server Error" });
  }
});

/*
================================
GET APPOINTMENT STATISTICS (Admin)
================================
*/
router.get("/stats/overview", verifyToken, isAdmin, async (req, res) => {
  try {
    const totalAppointments = await Appointment.countDocuments();
    const pendingAppointments = await Appointment.countDocuments({ status: "Pending" });
    const confirmedAppointments = await Appointment.countDocuments({ status: "Confirmed" });
    const completedAppointments = await Appointment.countDocuments({ status: "Completed" });
    const cancelledAppointments = await Appointment.countDocuments({ status: "Cancelled" });

    const totalRevenue = await Appointment.aggregate([
      { $match: { paymentStatus: "Paid" } },
      { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);

    res.json({
      stats: {
        total: totalAppointments,
        pending: pendingAppointments,
        confirmed: confirmedAppointments,
        completed: completedAppointments,
        cancelled: cancelledAppointments,
        revenue: totalRevenue[0]?.total || 0
      }
    });

  } catch (error) {
    console.error("GET STATS ERROR:", error);
    res.status(500).json({ message: "Server Error" });
  }
});

module.exports = router;
