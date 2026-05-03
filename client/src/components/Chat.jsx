import { useEffect, useState, useRef } from "react";
import { io } from "socket.io-client";
import { signOut } from "firebase/auth";
import { auth, db } from "../config/firebase";
import { doc, getDoc } from "firebase/firestore";
import Sidebar from "./Sidebar";
import ChatWindow from "./ChatWindow";

function Chat({ user }) {
  const [currentUserProfile, setCurrentUserProfile] = useState(null);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [chatId, setChatId] = useState(null);
  
  const socketRef = useRef(null);
  const chatIdRef = useRef(null);

  useEffect(() => {
    chatIdRef.current = chatId;
  }, [chatId]);

  // Fetch current user details from Firestore
  useEffect(() => {
    if (user) {
      getDoc(doc(db, "users", user.uid)).then((d) => {
        if (d.exists()) {
          setCurrentUserProfile(d.data());
        } else {
          setCurrentUserProfile({ email: user.email, name: "User" });
        }
      }).catch(err => console.log("Profile fetch err:", err));
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const token = localStorage.getItem("token");
    if (!token) return;

    // Connect socket
    socketRef.current = io("http://localhost:5000", {
      transports: ["websocket"],
      auth: { token },
    });

    socketRef.current.on("receive_message", (data) => {
      setMessages((prev) => {
        // Only append to screen if the message belongs to our currently open chat
        if (data.chatId === chatIdRef.current) {
          return [...prev, data];
        }
        return prev;
      });
    });

    // Handle silent reconnections
    socketRef.current.on("connect", () => {
      if (chatIdRef.current) {
         socketRef.current.emit("join_chat", chatIdRef.current);
      }
    });

    // Fetch the list of users
    fetch("http://localhost:5000/api/users", {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => setUsers(data))
      .catch(err => console.error("Error fetching users:", err));

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [user]);

  const handleSelectUser = (u) => {
    setSelectedUser(u);
    const token = localStorage.getItem("token");
    
    // Generate unique chatId lexicographically 
    const newChatId = [user.uid, u.uid].sort().join("_");
    setChatId(newChatId);
    
    // Clear old messages before loading the new chat to prevent them from staying on screen
    setMessages([]);
    
    // Subscribe to this private room
    socketRef.current.emit("join_chat", newChatId);

    // Fetch chat history
    fetch(`http://localhost:5000/api/messages/${newChatId}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => {
        if (!res.ok) throw new Error("Could not fetch messages");
        return res.json();
      })
      .then(data => setMessages(data))
      .catch(err => console.error("Error fetching messages:", err));
  };

  const handleSendMessage = (text) => {
    if (!socketRef.current || !chatId) return;
    
    socketRef.current.emit("send_message", {
      text,
      chatId
    });
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      localStorage.removeItem("token");
    } catch (error) {
      console.error("Logout error", error);
    }
  };

  return (
    <div style={styles.appContainer}>
      <Sidebar 
        users={users} 
        onSelectUser={handleSelectUser} 
        selectedUser={selectedUser} 
        onLogout={handleLogout} 
        currentUserProfile={currentUserProfile}
      />
      <ChatWindow 
        currentUser={user} 
        selectedUser={selectedUser} 
        messages={messages} 
        onSendMessage={handleSendMessage} 
      />
    </div>
  );
}

const styles = {
  appContainer: {
    display: "flex",
    width: "100vw",
    height: "100vh",
    overflow: "hidden",
  }
};

export default Chat;
