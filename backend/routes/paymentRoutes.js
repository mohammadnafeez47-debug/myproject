const express = require("express");
const router = express.Router();
const Razorpay = require("razorpay");
const crypto = require("crypto");
const { verifyToken } = require("../middleware/authMiddleware");
const Appointment = require("../models/Appointment");

// Initialize Razorpay
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || "your_razorpay_key_id",
  key_secret: process.env.RAZORPAY_KEY_SECRET || "your_razorpay_key_secret"
});

/*
================================
CREATE RAZORPAY ORDER
================================
*/
router.post("/create-order", verifyToken, async (req, res) => {
  try {
    const { appointmentId, amount } = req.body;

    if (!appointmentId || !amount) {
      return res.status(400).json({ message: "Appointment ID and amount are required" });
    }

    // Verify appointment exists and belongs to user
    const appointment = await Appointment.findById(appointmentId);

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    if (appointment.patientId !== req.user.id) {
      return res.status(403).json({ message: "Access denied" });
    }

    if (appointment.paymentStatus === "Paid") {
      return res.status(400).json({ message: "Payment already completed for this appointment" });
    }

    // Create Razorpay order
    const options = {
      amount: amount * 100, // Amount in paise
      currency: "INR",
      receipt: `apt_${appointmentId}`,
      payment_capture: 1
    };

    const order = await razorpay.orders.create(options);

    // Update appointment with order details
    appointment.paymentStatus = "Pending";
    await appointment.save();

    res.json({
      success: true,
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      key: process.env.RAZORPAY_KEY_ID
    });

  } catch (error) {
    console.error("CREATE ORDER ERROR:", error);
    res.status(500).json({ 
      message: "Failed to create payment order",
      error: process.env.NODE_ENV === "development" ? error.message : undefined 
    });
  }
});

/*
================================
VERIFY RAZORPAY PAYMENT
================================
*/
router.post("/verify-payment", verifyToken, async (req, res) => {
  try {
    const { 
      razorpay_order_id, 
      razorpay_payment_id, 
      razorpay_signature,
      appointmentId 
    } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !appointmentId) {
      return res.status(400).json({ message: "Missing payment verification details" });
    }

    // Verify signature
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || "your_razorpay_key_secret")
      .update(body.toString())
      .digest("hex");

    const isAuthentic = expectedSignature === razorpay_signature;

    if (!isAuthentic) {
      return res.status(400).json({ 
        success: false,
        message: "Payment verification failed" 
      });
    }

    // Update appointment payment status
    const appointment = await Appointment.findById(appointmentId);

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    if (appointment.patientId !== req.user.id) {
      return res.status(403).json({ message: "Access denied" });
    }

    appointment.paymentStatus = "Paid";
    appointment.paymentId = razorpay_payment_id;
    appointment.status = "Confirmed";
    await appointment.save();

    res.json({
      success: true,
      message: "Payment verified successfully",
      appointment
    });

  } catch (error) {
    console.error("VERIFY PAYMENT ERROR:", error);
    res.status(500).json({ 
      message: "Payment verification failed",
      error: process.env.NODE_ENV === "development" ? error.message : undefined 
    });
  }
});

/*
================================
INITIATE REFUND
================================
*/
router.post("/refund/:appointmentId", verifyToken, async (req, res) => {
  try {
    const { appointmentId } = req.params;
    const { reason } = req.body;

    const appointment = await Appointment.findById(appointmentId);

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    if (appointment.patientId !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ message: "Access denied" });
    }

    if (appointment.paymentStatus !== "Paid") {
      return res.status(400).json({ message: "No payment found for this appointment" });
    }

    if (appointment.status === "Completed") {
      return res.status(400).json({ message: "Cannot refund completed appointments" });
    }

    // Initiate refund
    const refund = await razorpay.payments.refund(appointment.paymentId, {
      amount: appointment.amount * 100, // Full refund
      speed: "normal"
    });

    // Update appointment status
    appointment.paymentStatus = "Refunded";
    appointment.status = "Cancelled";
    appointment.cancellationReason = reason;
    appointment.cancelledAt = new Date();
    await appointment.save();

    res.json({
      success: true,
      message: "Refund initiated successfully",
      refund,
      appointment
    });

  } catch (error) {
    console.error("REFUND ERROR:", error);
    res.status(500).json({ 
      message: "Refund failed",
      error: process.env.NODE_ENV === "development" ? error.message : undefined 
    });
  }
});

/*
================================
WEBHOOK - RAZORPAY EVENTS
================================
*/
router.post("/webhook", async (req, res) => {
  try {
    const signature = req.headers["x-razorpay-signature"];
    const body = JSON.stringify(req.body);

    // Verify webhook signature
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET || "")
      .update(body)
      .digest("hex");

    if (signature !== expectedSignature) {
      return res.status(400).json({ message: "Invalid signature" });
    }

    const event = req.body.event;
    const payload = req.body.payload.payment.entity;

    console.log("Razorpay Webhook Event:", event);

    // Handle different events
    switch (event) {
      case "payment.captured":
        // Payment successful
        console.log("Payment captured:", payload.id);
        break;

      case "payment.failed":
        // Payment failed - update appointment
        const failedAppointment = await Appointment.findOne({ 
          paymentId: payload.id 
        });
        
        if (failedAppointment) {
          failedAppointment.paymentStatus = "Failed";
          await failedAppointment.save();
        }
        break;

      case "refund.created":
        // Refund initiated
        console.log("Refund created:", payload.id);
        break;

      default:
        console.log("Unhandled event:", event);
    }

    res.json({ status: "success" });

  } catch (error) {
    console.error("WEBHOOK ERROR:", error);
    res.status(500).json({ message: "Webhook processing failed" });
  }
});

/*
================================
GET PAYMENT HISTORY
================================
*/
router.get("/history", verifyToken, async (req, res) => {
  try {
    const appointments = await Appointment.find({
      patientId: req.user.id,
      paymentStatus: { $in: ["Paid", "Refunded"] }
    })
      .populate("doctorId", "name specialty")
      .sort({ createdAt: -1 });

    res.json({ payments: appointments });

  } catch (error) {
    console.error("PAYMENT HISTORY ERROR:", error);
    res.status(500).json({ message: "Server Error" });
  }
});

module.exports = router;
