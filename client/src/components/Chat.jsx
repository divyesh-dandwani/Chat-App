import { useEffect, useState, useRef } from "react";
import { io } from "socket.io-client";
import API_BASE_URL from "../config/api";
import { signOut } from "firebase/auth";
import { auth, db } from "../config/firebase";
import { doc, getDoc } from "firebase/firestore";
import Sidebar from "./Sidebar";
import ChatWindow from "./ChatWindow";
import SentRequests from "./SentRequests";
import ReceivedRequests from "./ReceivedRequests";
import SearchProfile from "./SearchProfile";

function Chat({ user, theme, setTheme }) {
  const [currentUserProfile, setCurrentUserProfile] = useState(null);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [chatId, setChatId] = useState(null);
  const [activeView, setActiveView] = useState("chat"); // "chat" | "sent" | "received" | "search_profile"
  const [searchResult, setSearchResult] = useState(null);
  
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

  const fetchContacts = () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    fetch(`${API_BASE_URL}/api/users`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => setUsers(data))
      .catch(err => console.error("Error fetching users:", err));
  };

  useEffect(() => {
    if (!user) return;
    const token = localStorage.getItem("token");
    if (!token) return;

    // Connect socket
    socketRef.current = io(API_BASE_URL, {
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

    // Sockets for real-time contact additions
    socketRef.current.on("request_accepted", (data) => {
      console.log("Real-time request accepted:", data);
      fetchContacts();
    });

    // Fetch the list of users (contacts)
    fetchContacts();

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [user]);

  const handleSelectUser = (u) => {
    setActiveView("chat");
    setSelectedUser(u);
    setSearchResult(null);
    const token = localStorage.getItem("token");
    
    // Generate unique chatId lexicographically 
    const newChatId = [user.uid, u.uid].sort().join("_");
    setChatId(newChatId);
    
    // Clear old messages before loading the new chat to prevent them from staying on screen
    setMessages([]);
    
    // Subscribe to this private room
    socketRef.current.emit("join_chat", newChatId);

    // Fetch chat history
    fetch(`${API_BASE_URL}/api/messages/${newChatId}`, {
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
        activeView={activeView}
        setActiveView={setActiveView}
        fetchContacts={fetchContacts}
        onSelectSearchResult={(res) => {
          setSearchResult({ ...res, currentUserUid: user.uid });
          setActiveView("search_profile");
          setSelectedUser(null);
        }}
        theme={theme}
        setTheme={setTheme}
      />
      {activeView === "chat" ? (
        <ChatWindow 
          currentUser={user} 
          selectedUser={selectedUser} 
          messages={messages} 
          onSendMessage={handleSendMessage} 
        />
      ) : activeView === "sent" ? (
        <SentRequests />
      ) : activeView === "received" ? (
        <ReceivedRequests />
      ) : (
        searchResult && (
          <SearchProfile 
            searchResult={searchResult} 
            onSelectUser={handleSelectUser}
            fetchContacts={fetchContacts}
          />
        )
      )}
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
