import { useState, useRef, useEffect } from "react";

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
          <h2>Welcome to Aura Chat</h2>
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
          return (
            <div
              key={index}
              style={{
                ...styles.messageRow,
                justifyContent: isOwn ? "flex-end" : "flex-start",
              }}
            >
              <div
                style={{
                  ...styles.messageBubble,
                  backgroundColor: isOwn ? "var(--primary)" : "var(--bg-hover)",
                  borderRadius: isOwn
                    ? "16px 16px 4px 16px"
                    : "16px 16px 16px 4px",
                }}
              >
                <span style={styles.messageText}>{msg.text}</span>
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
  },
  messageBubble: {
    maxWidth: "70%",
    padding: "12px 16px",
    color: "white",
    boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
  },
  messageText: {
    fontSize: "15px",
    lineHeight: "1.4",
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
