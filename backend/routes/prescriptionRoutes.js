const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs").promises;
const { spawn } = require("child_process");
const { verifyToken } = require("../middleware/authMiddleware");
const Prescription = require("../models/Prescription");
const Reminder = require("../models/Reminder");

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = "uploads/prescriptions";
    // Create directory if it doesn't exist (sync for simplicity)
    require("fs").mkdirSync(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, "prescription-" + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: function (req, file, cb) {
    const allowedTypes = /jpeg|jpg|png|pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error("Only images (JPEG, PNG) and PDF files are allowed"));
    }
  }
});

/*
================================
UPLOAD AND ANALYZE PRESCRIPTION
================================
*/
router.post("/upload", verifyToken, upload.single("prescription"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Please upload a prescription file" });
    }

    const { appointmentId, doctorId } = req.body;

    if (!appointmentId || !doctorId) {
      return res.status(400).json({ message: "Appointment ID and Doctor ID are required" });
    }

    // Read file and convert to base64
    const fileBuffer = await fs.readFile(req.file.path);
    const base64Image = fileBuffer.toString("base64");

    // Call Python AI service
    const aiAnalysis = await analyzePrescriptionWithAI(base64Image);

    if (!aiAnalysis.success) {
      return res.status(500).json({ 
        message: "AI analysis failed", 
        error: aiAnalysis.error 
      });
    }

    // Create prescription record
    const prescription = new Prescription({
      appointmentId,
      patientId: req.user.id,
      doctorId,
      prescriptionImage: `/uploads/prescriptions/${req.file.filename}`,
      medicines: aiAnalysis.analysis.medicines || [],
      aiAnalysis: {
        summary: aiAnalysis.analysis.summary,
        warnings: aiAnalysis.analysis.warnings,
        recommendations: aiAnalysis.analysis.recommendations,
        analyzedAt: new Date()
      },
      isAnalyzed: true
    });

    await prescription.save();

    res.status(201).json({
      message: "Prescription uploaded and analyzed successfully",
      prescription,
      aiAnalysis: aiAnalysis.analysis
    });

  } catch (error) {
    console.error("UPLOAD PRESCRIPTION ERROR:", error);
    res.status(500).json({ 
      message: "Server Error",
      error: process.env.NODE_ENV === "development" ? error.message : undefined 
    });
  }
});

/*
================================
GET PATIENT PRESCRIPTIONS
================================
*/
router.get("/my-prescriptions", verifyToken, async (req, res) => {
  try {
    const prescriptions = await Prescription.find({ patientId: req.user.id })
      .populate("doctorId", "name specialty")
      .populate("appointmentId", "date time")
      .sort({ createdAt: -1 });

    res.json({ prescriptions });

  } catch (error) {
    console.error("GET PRESCRIPTIONS ERROR:", error);
    res.status(500).json({ message: "Server Error" });
  }
});

/*
================================
GET PRESCRIPTION BY ID
================================
*/
router.get("/:id", verifyToken, async (req, res) => {
  try {
    const prescription = await Prescription.findById(req.params.id)
      .populate("doctorId", "name specialty qualifications")
      .populate("appointmentId", "date time status");

    if (!prescription) {
      return res.status(404).json({ message: "Prescription not found" });
    }

    // Check authorization
    if (prescription.patientId !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ message: "Access denied" });
    }

    res.json({ prescription });

  } catch (error) {
    console.error("GET PRESCRIPTION ERROR:", error);
    res.status(500).json({ message: "Server Error" });
  }
});

/*
================================
CREATE MEDICINE REMINDERS
================================
*/
router.post("/:id/reminders", verifyToken, async (req, res) => {
  try {
    const prescription = await Prescription.findById(req.params.id);

    if (!prescription) {
      return res.status(404).json({ message: "Prescription not found" });
    }

    if (prescription.patientId !== req.user.id) {
      return res.status(403).json({ message: "Access denied" });
    }

    const { medicineName, reminderTimes, startDate, endDate } = req.body;

    // Find medicine in prescription
    const medicine = prescription.medicines.find(m => m.name === medicineName);

    if (!medicine) {
      return res.status(404).json({ message: "Medicine not found in prescription" });
    }

    // Create reminder
    const reminder = new Reminder({
      patientId: req.user.id,
      prescriptionId: prescription._id,
      medicineName: medicine.name,
      dosage: medicine.dosage,
      frequency: medicine.frequency,
      reminderTimes,
      startDate,
      endDate,
      isActive: true
    });

    await reminder.save();

    res.status(201).json({
      message: "Reminder created successfully",
      reminder
    });

  } catch (error) {
    console.error("CREATE REMINDER ERROR:", error);
    res.status(500).json({ message: "Server Error" });
  }
});

/*
================================
GET ACTIVE REMINDERS
================================
*/
router.get("/reminders/active", verifyToken, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const reminders = await Reminder.find({
      patientId: req.user.id,
      isActive: true,
      startDate: { $lte: today },
      endDate: { $gte: today }
    }).populate("prescriptionId", "medicines");

    res.json({ reminders });

  } catch (error) {
    console.error("GET REMINDERS ERROR:", error);
    res.status(500).json({ message: "Server Error" });
  }
});

/*
================================
MARK REMINDER AS TAKEN
================================
*/
router.post("/reminders/:id/complete", verifyToken, async (req, res) => {
  try {
    const { date, time } = req.body;

    const reminder = await Reminder.findById(req.params.id);

    if (!reminder) {
      return res.status(404).json({ message: "Reminder not found" });
    }

    if (reminder.patientId !== req.user.id) {
      return res.status(403).json({ message: "Access denied" });
    }

    reminder.completedDates.push({
      date: new Date(date),
      time,
      takenAt: new Date()
    });

    await reminder.save();

    res.json({
      message: "Reminder marked as complete",
      reminder
    });

  } catch (error) {
    console.error("COMPLETE REMINDER ERROR:", error);
    res.status(500).json({ message: "Server Error" });
  }
});

// Helper function to call Python AI service
function analyzePrescriptionWithAI(base64Image) {
  return new Promise((resolve, reject) => {
    const pythonProcess = spawn("python3", [
      path.join(__dirname, "../services/prescriptionAnalyzer.py"),
      base64Image
    ]);

    let outputData = "";
    let errorData = "";

    pythonProcess.stdout.on("data", (data) => {
      outputData += data.toString();
    });

    pythonProcess.stderr.on("data", (data) => {
      errorData += data.toString();
    });

    pythonProcess.on("close", (code) => {
      if (code !== 0) {
        reject(new Error(`Python process exited with code ${code}: ${errorData}`));
      } else {
        try {
          const result = JSON.parse(outputData);
          resolve(result);
        } catch (error) {
          reject(new Error(`Failed to parse AI response: ${error.message}`));
        }
      }
    });

    pythonProcess.on("error", (error) => {
      reject(new Error(`Failed to start Python process: ${error.message}`));
    });
  });
}

module.exports = router;
