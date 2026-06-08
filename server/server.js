require("dotenv").config();

const { Server } = require("socket.io");
const http = require("http");
const app = require("./src/app");

const db = require("./src/config/firebase");
const jwt = require("jsonwebtoken");

const PORT = process.env.PORT || 5000;

// Create HTTP server
const server = http.createServer(app);

// Initialize Socket.io
const io = new Server(server, {
    cors: {
        origin: "*",
    },
});

app.set("io", io);

io.use((socket, next) => {
    try {
        // 🔥 get token from frontend
        const token = socket.handshake.auth.token;

        if (!token) {
            return next(new Error("No token provided"));
        }

        // 🔥 verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // 🔥 attach user to socket
        socket.user = decoded;

        next(); // allow connection
    } catch (error) {
        next(new Error("Invalid token"));
    }
});

// Socket logic
io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    // Join personal room for targeted notifications
    socket.join(socket.user.uid);
    console.log(`User ${socket.user.uid} joined personal room`);

    // 🔥 User joins a specific chat room
    socket.on("join_chat", (chatId) => {
        socket.join(chatId);
        console.log(`User ${socket.user.uid} joined chat ${chatId}`);
    });

    socket.on("send_message", async (data) => {
        try {
            const { text, chatId } = data;
            
            if (!chatId) return;

            const messageDoc = {
                text: text,
                userId: socket.user.uid,
                email: socket.user.email,
                chatId: chatId,
                createdAt: new Date(),
            };

            await db.collection("messages").add(messageDoc);

            // 🔥 Emit to the specific chat room
            io.to(chatId).emit("receive_message", {
                text: text,
                userId: socket.user.uid,
                email: socket.user.email,
                chatId: chatId,
                createdAt: messageDoc.createdAt.toISOString()
            });
        } catch (error) {
            console.error(error);
        }
    });

    socket.on("disconnect", () => {
        console.log("User disconnected:", socket.id);
    });
});

// Start server
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});