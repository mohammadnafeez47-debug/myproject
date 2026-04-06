const express = require("express");
const router = express.Router();
const { verifyToken } = require("../middleware/authMiddleware");
const Review = require("../models/Review");
const Doctor = require("../models/Doctor");
const Appointment = require("../models/Appointment");

/*
================================
CREATE REVIEW
================================
*/
router.post("/create", verifyToken, async (req, res) => {
  try {
    const { doctorId, appointmentId, rating, comment } = req.body;

    if (!doctorId || !appointmentId || !rating) {
      return res.status(400).json({ message: "Doctor ID, Appointment ID, and rating are required" });
    }

    // Verify appointment exists and is completed
    const appointment = await Appointment.findById(appointmentId);

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    if (appointment.patientId !== req.user.id) {
      return res.status(403).json({ message: "You can only review your own appointments" });
    }

    if (appointment.status !== "Completed") {
      return res.status(400).json({ message: "You can only review completed appointments" });
    }

    // Check if review already exists
    const existingReview = await Review.findOne({ appointmentId });

    if (existingReview) {
      return res.status(400).json({ message: "You have already reviewed this appointment" });
    }

    // Get patient name
    const User = require("../models/User");
    const patient = await User.findById(req.user.id);

    // Create review
    const review = new Review({
      doctorId,
      patientId: req.user.id,
      patientName: patient.name,
      appointmentId,
      rating,
      comment,
      isVerified: true // Since it's from a completed appointment
    });

    await review.save();

    // Update doctor's rating
    await updateDoctorRating(doctorId);

    res.status(201).json({
      message: "Review submitted successfully",
      review
    });

  } catch (error) {
    console.error("CREATE REVIEW ERROR:", error);
    res.status(500).json({ 
      message: "Server Error",
      error: process.env.NODE_ENV === "development" ? error.message : undefined 
    });
  }
});

/*
================================
GET DOCTOR REVIEWS
================================
*/
router.get("/doctor/:doctorId", async (req, res) => {
  try {
    const { doctorId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const reviews = await Review.find({ doctorId, isVerified: true })
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const count = await Review.countDocuments({ doctorId, isVerified: true });

    res.json({
      reviews,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      totalReviews: count
    });

  } catch (error) {
    console.error("GET REVIEWS ERROR:", error);
    res.status(500).json({ message: "Server Error" });
  }
});

/*
================================
GET USER'S REVIEWS
================================
*/
router.get("/my-reviews", verifyToken, async (req, res) => {
  try {
    const reviews = await Review.find({ patientId: req.user.id })
      .populate("doctorId", "name specialty image")
      .sort({ createdAt: -1 });

    res.json({ reviews });

  } catch (error) {
    console.error("GET MY REVIEWS ERROR:", error);
    res.status(500).json({ message: "Server Error" });
  }
});

/*
================================
UPDATE REVIEW
================================
*/
router.put("/:reviewId", verifyToken, async (req, res) => {
  try {
    const { reviewId } = req.params;
    const { rating, comment } = req.body;

    const review = await Review.findById(reviewId);

    if (!review) {
      return res.status(404).json({ message: "Review not found" });
    }

    if (review.patientId !== req.user.id) {
      return res.status(403).json({ message: "You can only update your own reviews" });
    }

    review.rating = rating;
    review.comment = comment;
    await review.save();

    // Update doctor's rating
    await updateDoctorRating(review.doctorId);

    res.json({
      message: "Review updated successfully",
      review
    });

  } catch (error) {
    console.error("UPDATE REVIEW ERROR:", error);
    res.status(500).json({ message: "Server Error" });
  }
});

/*
================================
DELETE REVIEW
================================
*/
router.delete("/:reviewId", verifyToken, async (req, res) => {
  try {
    const { reviewId } = req.params;

    const review = await Review.findById(reviewId);

    if (!review) {
      return res.status(404).json({ message: "Review not found" });
    }

    if (review.patientId !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ message: "Access denied" });
    }

    const doctorId = review.doctorId;
    await Review.findByIdAndDelete(reviewId);

    // Update doctor's rating
    await updateDoctorRating(doctorId);

    res.json({ message: "Review deleted successfully" });

  } catch (error) {
    console.error("DELETE REVIEW ERROR:", error);
    res.status(500).json({ message: "Server Error" });
  }
});

// Helper function to update doctor's average rating
async function updateDoctorRating(doctorId) {
  try {
    const reviews = await Review.find({ doctorId, isVerified: true });

    if (reviews.length === 0) {
      await Doctor.findByIdAndUpdate(doctorId, {
        rating: 0,
        totalReviews: 0
      });
      return;
    }

    const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
    const averageRating = (totalRating / reviews.length).toFixed(1);

    await Doctor.findByIdAndUpdate(doctorId, {
      rating: parseFloat(averageRating),
      totalReviews: reviews.length
    });

  } catch (error) {
    console.error("UPDATE DOCTOR RATING ERROR:", error);
  }
}

module.exports = router;
