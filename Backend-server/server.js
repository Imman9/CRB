// server.js
require("dotenv").config();
const express = require("express");
const axios = require("axios");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// POST /api/pay-mpesa
app.post("/api/pay-mpesa", async (req, res) => {
  const { amount, phone_number } = req.body;

  if (!amount || !phone_number) {
    return res.status(400).json({ error: "Amount and phone number required" });
  }

  try {
    const response = await axios.post(
      "https://payment.intasend.com/api/v1/checkout/mpesa/push/",
      {
        amount,
        phone_number,
        currency: "KES",
        api_ref: `crb-check-${Date.now()}`,
        comment: "CRB Score Check",
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.INTASEND_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    res.status(200).json(response.data);
  } catch (error) {
    if (error.response) {
      // The request was made and the server responded with a status code outside 2xx
      console.error("🔴 IntaSend Error Response:");
      console.error("Status:", error.response.status);
      console.error("Headers:", error.response.headers);
      console.error("Data:", error.response.data);
      res.status(error.response.status).json({
        status: "ERROR",
        message: error.response.data || "IntaSend responded with an error.",
      });
    } else if (error.request) {
      // The request was made but no response was received
      console.error("🔴 No response received from IntaSend:");
      console.error(error.request);
      res.status(500).json({
        status: "ERROR",
        message: "No response received from IntaSend.",
      });
    } else {
      // Something else happened
      console.error("🔴 Unexpected error:", error.message);
      res.status(500).json({
        status: "ERROR",
        message: error.message,
      });
    }
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
