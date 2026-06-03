const express = require("express");
const router = express.Router();
const db = require("../config/firebase");
const authMiddleware = require("../middlewares/authMiddleware");

// 1. Search User by Phone Number
router.get("/search", authMiddleware, async (req, res) => {
  try {
    const { phone } = req.query;

    if (!phone) {
      return res.status(400).json({ error: "Phone number is required" });
    }

    // Query for user with matching phone
    const snapshot = await db.collection("users")
      .where("phone", "==", phone)
      .limit(1)
      .get();

    if (snapshot.empty) {
      return res.status(404).json({ error: "No user found with this phone number" });
    }

    const matchedUser = snapshot.docs[0].data();

    // Check relationship status
    const requestId = [req.user.uid, matchedUser.uid].sort().join("_");
    const requestDoc = await db.collection("chatRequests").doc(requestId).get();

    let relation = "none";
    if (requestDoc.exists) {
      const data = requestDoc.data();
      if (data.status === "accepted") {
        relation = "accepted";
      } else if (data.status === "pending") {
        relation = data.senderId === req.user.uid ? "pending_sent" : "pending_received";
      }
    }

    res.json({
      user: {
        uid: matchedUser.uid,
        name: matchedUser.name || "Chat-App User",
        email: matchedUser.email,
        phone: matchedUser.phone || "",
      },
      relation
    });
  } catch (error) {
    console.error("Error searching user:", error);
    res.status(500).json({ error: "Failed to search user" });
  }
});

// 2. Get accepted contacts (instead of all users)
router.get("/", authMiddleware, async (req, res) => {
  try {
    const currentUserId = req.user.uid;

    // Fetch accepted requests where current user is sender
    const sentSnapshot = await db.collection("chatRequests")
      .where("senderId", "==", currentUserId)
      .where("status", "==", "accepted")
      .get();

    // Fetch accepted requests where current user is receiver
    const receivedSnapshot = await db.collection("chatRequests")
      .where("receiverId", "==", currentUserId)
      .where("status", "==", "accepted")
      .get();

    const contactIds = [];
    sentSnapshot.forEach(doc => {
      contactIds.push(doc.data().receiverId);
    });
    receivedSnapshot.forEach(doc => {
      contactIds.push(doc.data().senderId);
    });

    if (contactIds.length === 0) {
      return res.json([]);
    }

    // Fetch all user docs for these contactIds
    const users = [];
    // Firestore "in" query has a maximum limit of 30, which is perfectly fine here.
    // For large scale we can batch it, but for our requirements, direct fetch is best.
    const usersSnapshot = await db.collection("users")
      .where("uid", "in", contactIds)
      .get();

    usersSnapshot.forEach(doc => {
      users.push(doc.data());
    });

    res.json(users);
  } catch (error) {
    console.error("Error fetching contacts:", error);
    res.status(500).json({ error: "Failed to fetch contacts" });
  }
});

module.exports = router;
