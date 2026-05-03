# 💬 Real-Time Chat Application

A professional, WhatsApp-like real-time chat platform built with React, Node.js, and Socket.io. The application features a clean, responsive, and modern dark-mode glassmorphism aesthetic.

## 🚀 Features

*   **Real-time Messaging:** Instant message delivery and real-time updates using Socket.io.
*   **Modern UI/UX:** A sleek, dark-mode glassmorphism design that feels professional and premium.
*   **Responsive Layout:** Fully responsive chat interface that adapts to various screen sizes (mobile, tablet, desktop) seamlessly.
*   **Authentication:** Secure user authentication using Firebase.
*   **Database:** Firebase integration for robust data storage and retrieval.

## 🛠️ Tech Stack

**Frontend:**
*   React 18 (Vite)
*   Socket.io-client
*   Firebase SDK
*   Vanilla CSS (Modern design patterns, custom palettes, CSS Variables)

**Backend:**
*   Node.js & Express.js
*   Socket.io
*   Firebase Admin SDK
*   JSON Web Tokens (JWT)

## 🏗️ Project Structure

The project is a monorepo structured into two main directories:

*   `/client`: The React frontend application.
*   `/server`: The Node.js/Express backend server.

## ⚙️ Setup Instructions

### Prerequisites
*   Node.js installed on your machine
*   A Firebase project configured

### Server Setup
1. Navigate to the server directory:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up environment variables:
   Create a `.env` file in the `server` directory and add your Firebase Admin credentials and JWT secret.
4. Start the server (development mode):
   ```bash
   npm run dev
   ```

### Client Setup
1. Navigate to the client directory:
   ```bash
   cd client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up environment variables:
   Create a `.env` file in the `client` directory and add your Firebase configuration details.
4. Start the frontend development server:
   ```bash
   npm run dev
   ```

## 🤝 Contributing

Contributions, issues and feature requests are welcome!
