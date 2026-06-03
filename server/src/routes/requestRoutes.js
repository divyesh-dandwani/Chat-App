const express = require("express");
const router = express.Router();
const db = require("../config/firebase");
const authMiddleware = require("../middlewares/authMiddleware");

// 1. Send Request
router.post("/send", authMiddleware, async (req, res) => {
  try {
    const { receiverId } = req.body;
    const senderId = req.user.uid;

    if (!receiverId) {
      return res.status(400).json({ error: "Receiver ID is required" });
    }

    if (senderId === receiverId) {
      return res.status(400).json({ error: "You cannot send a request to yourself" });
    }

    // Get sender & receiver user details to store inside the request document
    const [senderDoc, receiverDoc] = await Promise.all([
      db.collection("users").doc(senderId).get(),
      db.collection("users").doc(receiverId).get()
    ]);

    if (!senderDoc.exists || !receiverDoc.exists) {
      return res.status(404).json({ error: "User not found" });
    }

    const senderData = senderDoc.data();
    const receiverData = receiverDoc.data();

    // Use sorted ID to uniquely identify this pair's request
    const requestId = [senderId, receiverId].sort().join("_");

    // Check if request already exists
    const existingReq = await db.collection("chatRequests").doc(requestId).get();
    if (existingReq.exists) {
      const status = existingReq.data().status;
      return res.status(400).json({
        error: status === "accepted" ? "You are already contacts" : "A pending request already exists"
      });
    }

    const requestDoc = {
      requestId,
      senderId,
      senderName: senderData.name || "Chat-App User",
      senderEmail: senderData.email,
      senderPhone: senderData.phone || "",
      receiverId,
      receiverName: receiverData.name || "Chat-App User",
      receiverEmail: receiverData.email,
      receiverPhone: receiverData.phone || "",
      status: "pending",
      createdAt: new Date()
    };

    await db.collection("chatRequests").doc(requestId).set(requestDoc);

    // Notify receiver via Sockets
    const io = req.app.get("io");
    if (io) {
      io.to(receiverId).emit("new_request", requestDoc);
    }

    res.json({ message: "Request sent successfully", request: requestDoc });
  } catch (error) {
    console.error("Error sending request:", error);
    res.status(500).json({ error: "Failed to send request" });
  }
});

// 2. Respond to Request (Accept / Reject)
router.post("/respond", authMiddleware, async (req, res) => {
  try {
    const { requestId, action } = req.body; // action: "accept" | "reject"
    const userId = req.user.uid;

    if (!requestId || !action) {
      return res.status(400).json({ error: "Request ID and action are required" });
    }

    const reqRef = db.collection("chatRequests").doc(requestId);
    const reqDoc = await reqRef.get();

    if (!reqDoc.exists) {
      return res.status(404).json({ error: "Request not found" });
    }

    const reqData = reqDoc.data();

    // Ensure only the receiver can accept/reject
    if (reqData.receiverId !== userId) {
      return res.status(403).json({ error: "Unauthorized to respond to this request" });
    }

    if (action === "accept") {
      await reqRef.update({ status: "accepted" });

      // Notify both parties via Sockets
      const io = req.app.get("io");
      if (io) {
        io.to(reqData.senderId).emit("request_accepted", { requestId, partnerId: reqData.receiverId });
        io.to(reqData.receiverId).emit("request_accepted", { requestId, partnerId: reqData.senderId });
      }

      return res.json({ message: "Request accepted" });
    } else if (action === "reject") {
      await reqRef.delete();

      const io = req.app.get("io");
      if (io) {
        io.to(reqData.senderId).emit("request_rejected", { requestId });
      }

      return res.json({ message: "Request rejected" });
    } else {
      return res.status(400).json({ error: "Invalid action" });
    }
  } catch (error) {
    console.error("Error responding to request:", error);
    res.status(500).json({ error: "Failed to respond to request" });
  }
});

// 3. Cancel Request (Sender cancels)
router.post("/cancel", authMiddleware, async (req, res) => {
  try {
    const { requestId } = req.body;
    const userId = req.user.uid;

    if (!requestId) {
      return res.status(400).json({ error: "Request ID is required" });
    }

    const reqRef = db.collection("chatRequests").doc(requestId);
    const reqDoc = await reqRef.get();

    if (!reqDoc.exists) {
      return res.status(404).json({ error: "Request not found" });
    }

    const reqData = reqDoc.data();

    // Ensure only the sender can cancel
    if (reqData.senderId !== userId) {
      return res.status(403).json({ error: "Unauthorized to cancel this request" });
    }

    await reqRef.delete();

    // Notify receiver via Sockets
    const io = req.app.get("io");
    if (io) {
      io.to(reqData.receiverId).emit("request_cancelled", { requestId });
    }

    res.json({ message: "Request cancelled successfully" });
  } catch (error) {
    console.error("Error cancelling request:", error);
    res.status(500).json({ error: "Failed to cancel request" });
  }
});

// 4. Get Sent Requests
router.get("/sent", authMiddleware, async (req, res) => {
  try {
    const snapshot = await db.collection("chatRequests")
      .where("senderId", "==", req.user.uid)
      .where("status", "==", "pending")
      .get();

    const requests = [];
    snapshot.forEach(doc => requests.push(doc.data()));
    res.json(requests);
  } catch (error) {
    console.error("Error fetching sent requests:", error);
    res.status(500).json({ error: "Failed to fetch sent requests" });
  }
});

// 5. Get Received Requests
router.get("/received", authMiddleware, async (req, res) => {
  try {
    const snapshot = await db.collection("chatRequests")
      .where("receiverId", "==", req.user.uid)
      .where("status", "==", "pending")
      .get();

    const requests = [];
    snapshot.forEach(doc => requests.push(doc.data()));
    res.json(requests);
  } catch (error) {
    console.error("Error fetching received requests:", error);
    res.status(500).json({ error: "Failed to fetch received requests" });
  }
});

module.exports = router;
