import { useState, useRef, useEffect } from "react";

const parseMessageDate = (createdAt) => {
  if (!createdAt) return new Date();
  if (typeof createdAt === 'object' && createdAt._seconds !== undefined) {
    return new Date(createdAt._seconds * 1000);
  }
  return new Date(createdAt);
};

const formatHeaderDate = (date) => {
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (date.toDateString() === today.toDateString()) {
    return "Today";
  }
  if (date.toDateString() === yesterday.toDateString()) {
    return "Yesterday";
  }
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });
};

const formatMessageTime = (date) => {
  return date.toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true
  });
};

function ChatWindow({ currentUser, selectedUser, messages, onSendMessage }) {
  const [text, setText] = useState("");
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  if (!selectedUser) {
    return (
      <div style={styles.emptyContainer}>
        <div style={styles.emptyState}>
          <h2>Welcome to Chat-App</h2>
          <p>Select a user from the sidebar to start a conversation.</p>
        </div>
      </div>
    );
  }

  const handleSend = (e) => {
    e.preventDefault();
    if (text.trim() === "") return;
    onSendMessage(text);
    setText("");
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div style={styles.avatar}>
          {(selectedUser.name || selectedUser.email)[0].toUpperCase()}
        </div>
        <div style={styles.headerInfo}>
          <h3 style={styles.headerName}>{selectedUser.name || selectedUser.email}</h3>
        </div>
      </div>

      <div style={styles.messagesContainer}>
        {messages.map((msg, index) => {
          const isOwn = msg.userId === currentUser.uid;
          const msgDate = parseMessageDate(msg.createdAt);

          // Check if we need to display a date separator banner
          let showDateHeader = false;
          if (index === 0) {
            showDateHeader = true;
          } else {
            const prevMsg = messages[index - 1];
            const prevMsgDate = parseMessageDate(prevMsg.createdAt);
            if (msgDate.toDateString() !== prevMsgDate.toDateString()) {
              showDateHeader = true;
            }
          }

          return (
            <div key={index} style={styles.messageGroup}>
              {showDateHeader && (
                <div style={styles.dateHeaderRow}>
                  <div style={styles.dateHeader}>
                    {formatHeaderDate(msgDate)}
                  </div>
                </div>
              )}
              <div
                style={{
                  ...styles.messageRow,
                  justifyContent: isOwn ? "flex-end" : "flex-start",
                }}
              >
                <div
                  style={{
                    ...styles.messageBubble,
                    backgroundColor: isOwn ? "var(--primary)" : "var(--bg-hover)",
                    color: isOwn ? "#ffffff" : "var(--text-main)",
                    borderRadius: isOwn
                      ? "16px 16px 4px 16px"
                      : "16px 16px 16px 4px",
                  }}
                >
                  <span style={styles.messageText}>{msg.text}</span>
                  <span 
                    style={{
                      ...styles.messageTime,
                      color: isOwn ? "rgba(255, 255, 255, 0.6)" : "var(--text-muted)"
                    }}
                  >
                    {formatMessageTime(msgDate)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSend} style={styles.inputArea}>
        <input
          type="text"
          placeholder="Type a message..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          style={styles.input}
        />
        <button type="submit" style={styles.sendBtn}>
          Send
        </button>
      </form>
    </div>
  );
}

const styles = {
  emptyContainer: {
    flex: 1,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "var(--chat-bg)",
  },
  emptyState: {
    textAlign: "center",
    color: "var(--text-muted)",
    padding: "20px",
    borderRadius: "16px",
    backgroundColor: "rgba(255,255,255,0.02)",
    border: "1px solid var(--border-color)",
  },
  container: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    backgroundColor: "var(--chat-bg)",
    height: "100%",
    animation: "chatEntry 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards",
  },
  header: {
    padding: "20px",
    display: "flex",
    alignItems: "center",
    gap: "16px",
    borderBottom: "1px solid var(--border-color)",
    backgroundColor: "var(--bg-card)",
  },
  avatar: {
    width: "44px",
    height: "44px",
    borderRadius: "50%",
    backgroundColor: "var(--bg-hover)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontWeight: "600",
    color: "white",
  },
  headerInfo: {
    display: "flex",
    flexDirection: "column",
  },
  headerName: {
    margin: 0,
    fontSize: "16px",
    fontWeight: "600",
  },
  messagesContainer: {
    flex: 1,
    padding: "24px",
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  messageRow: {
    display: "flex",
    width: "100%",
    margin: "4px 0",
  },
  messageBubble: {
    maxWidth: "70%",
    padding: "8px 12px 24px 12px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
    position: "relative",
    minWidth: "90px",
  },
  messageText: {
    fontSize: "15px",
    lineHeight: "1.4",
  },
  messageTime: {
    fontSize: "10px",
    position: "absolute",
    bottom: "4px",
    right: "8px",
    fontWeight: "500",
  },
  dateHeaderRow: {
    display: "flex",
    justifyContent: "center",
    width: "100%",
    margin: "16px 0 8px 0",
  },
  dateHeader: {
    padding: "6px 16px",
    borderRadius: "10px",
    backgroundColor: "var(--bg-hover)",
    border: "1px solid var(--border-color)",
    color: "var(--text-muted)",
    fontSize: "12px",
    fontWeight: "600",
    boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
  },
  messageGroup: {
    display: "flex",
    flexDirection: "column",
    width: "100%",
  },
  inputArea: {
    padding: "20px",
    backgroundColor: "var(--bg-card)",
    borderTop: "1px solid var(--border-color)",
    display: "flex",
    gap: "12px",
  },
  input: {
    flex: 1,
    backgroundColor: "var(--bg-dark)",
    border: "1px solid var(--border-color)",
  },
  sendBtn: {
    width: "auto",
    minWidth: "80px",
    padding: "12px 24px",
  },
};

export default ChatWindow;
