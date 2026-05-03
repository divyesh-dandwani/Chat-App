const express = require("express");
const router = express.Router();
const db = require("../config/firebase");
const authMiddleware = require("../middlewares/authMiddleware");

router.get("/", authMiddleware, async (req, res) => {
  try {
    const snapshot = await db.collection("users").get();
    const users = [];
    snapshot.forEach((doc) => {
      // Exclude the currently logged-in user
      if (doc.data().uid !== req.user.uid) {
        users.push(doc.data());
      }
    });
    res.json(users);
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).json({ error: "Failed to fetch users" });
  }
});

module.exports = router;
