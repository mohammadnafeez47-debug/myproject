const express = require("express");
const router = express.Router();
const Doctor = require("../models/Doctor");
const { verifyToken, isAdmin } = require("../middleware/authMiddleware");

/*
================================
ADD DOCTOR (Admin Only)
================================
*/
router.post("/add", verifyToken, isAdmin, async (req, res) => {
  try {
    const newDoctor = new Doctor(req.body);
    await newDoctor.save();
    res.status(201).json({ 
      message: "Doctor added successfully",
      doctor: newDoctor
    });
  } catch (error) {
    console.error("ADD DOCTOR ERROR:", error);
    res.status(500).json({ 
      message: "Server Error",
      error: process.env.NODE_ENV === "development" ? error.message : undefined 
    });
  }
});

/*
================================
GET ALL DOCTORS WITH SEARCH & FILTER
================================
*/
router.get("/", async (req, res) => {
  try {
    const { 
      specialty, 
      search, 
      minFee, 
      maxFee, 
      minRating,
      city,
      sortBy = "name",
      order = "asc",
      page = 1,
      limit = 20
    } = req.query;

    // Build query
    let query = { isActive: true };

    // Filter by specialty
    if (specialty && specialty !== "All") {
      query.specialty = specialty;
    }

    // Search by name or qualifications
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { qualifications: { $regex: search, $options: "i" } },
        { about: { $regex: search, $options: "i" } }
      ];
    }

    // Filter by fee range
    if (minFee || maxFee) {
      query.fee = {};
      if (minFee) query.fee.$gte = parseInt(minFee);
      if (maxFee) query.fee.$lte = parseInt(maxFee);
    }

    // Filter by minimum rating
    if (minRating) {
      query.rating = { $gte: parseFloat(minRating) };
    }

    // Filter by city
    if (city) {
      query["location.city"] = { $regex: city, $options: "i" };
    }

    // Sort options
    const sortOptions = {};
    sortOptions[sortBy] = order === "desc" ? -1 : 1;

    // Execute query with pagination
    const doctors = await Doctor.find(query)
      .sort(sortOptions)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const count = await Doctor.countDocuments(query);

    res.json({
      doctors,
      totalPages: Math.ceil(count / limit),
      currentPage: parseInt(page),
      totalDoctors: count
    });

  } catch (error) {
    console.error("GET DOCTORS ERROR:", error);
    res.status(500).json({ message: "Server Error" });
  }
});

/*
================================
GET DOCTOR BY ID
================================
*/
router.get("/:id", async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);

    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    // Get doctor's reviews count
    const Review = require("../models/Review");
    const reviewsCount = await Review.countDocuments({ 
      doctorId: req.params.id,
      isVerified: true 
    });

    res.json({ 
      doctor,
      reviewsCount
    });

  } catch (error) {
    console.error("GET DOCTOR ERROR:", error);
    res.status(500).json({ message: "Server Error" });
  }
});

/*
================================
UPDATE DOCTOR (Admin Only)
================================
*/
router.put("/update/:id", verifyToken, isAdmin, async (req, res) => {
  try {
    const updatedDoctor = await Doctor.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!updatedDoctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    res.json({ 
      message: "Doctor updated successfully", 
      doctor: updatedDoctor 
    });

  } catch (error) {
    console.error("UPDATE DOCTOR ERROR:", error);
    res.status(500).json({ message: "Server Error" });
  }
});

/*
================================
DELETE DOCTOR (Admin Only)
================================
*/
router.delete("/delete/:id", verifyToken, isAdmin, async (req, res) => {
  try {
    const doctor = await Doctor.findByIdAndDelete(req.params.id);

    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    res.json({ message: "Doctor deleted successfully" });

  } catch (error) {
    console.error("DELETE DOCTOR ERROR:", error);
    res.status(500).json({ message: "Server Error" });
  }
});

/*
================================
GET TOP RATED DOCTORS
================================
*/
router.get("/top/rated", async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const doctors = await Doctor.find({ isActive: true })
      .sort({ rating: -1, totalReviews: -1 })
      .limit(parseInt(limit));

    res.json({ doctors });

  } catch (error) {
    console.error("GET TOP DOCTORS ERROR:", error);
    res.status(500).json({ message: "Server Error" });
  }
});

module.exports = router;
