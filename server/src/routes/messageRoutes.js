const express = require("express");
const router = express.Router();
const db = require("../config/firebase");
const authMiddleware = require("../middlewares/authMiddleware");

router.get("/messages/:chatId", authMiddleware, async (req, res) => {
  try {
    const { chatId } = req.params;
    
    // We filter by chatId (removed orderBy to prevent Firebase Index requirement)
    const snapshot = await db
      .collection("messages")
      .where("chatId", "==", chatId)
      .get();

    const messages = snapshot.docs.map((doc) => doc.data());

    // Sort in memory instead of Firebase
    messages.sort((a, b) => {
      let timeA = 0;
      if (a.createdAt) {
        timeA = typeof a.createdAt.toDate === 'function' ? a.createdAt.toDate().getTime() : new Date(a.createdAt).getTime();
      }
      
      let timeB = 0;
      if (b.createdAt) {
        timeB = typeof b.createdAt.toDate === 'function' ? b.createdAt.toDate().getTime() : new Date(b.createdAt).getTime();
      }
      
      // Ensure NaN fallback 
      if (isNaN(timeA)) timeA = 0;
      if (isNaN(timeB)) timeB = 0;

      return timeA - timeB;
    });

    res.json(messages);
  } catch (error) {
    console.error("Error fetching messages:", error);
    res.status(500).json({ error: "Failed to fetch messages" });
  }
});

module.exports = router;