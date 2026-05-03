const express = require("express");
const router = express.Router();
const generateToken = require("../utils/generateToken");

// 🔐 Login route (token generation)
router.post("/login", (req, res) => {
  try {
    // console.log("👉 LOGIN API HIT");
    // console.log("👉 BODY:", req.body);

    const { uid, email } = req.body;

    if (!uid || !email) {
      console.log("❌ Invalid data received");
      return res.status(400).json({ message: "Invalid data" });
    }

    const token = generateToken({ uid, email });

    // console.log("✅ TOKEN GENERATED:", token);

    res.json({ token });
  } catch (error) {
    console.error("❌ ERROR IN LOGIN ROUTE:", error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;