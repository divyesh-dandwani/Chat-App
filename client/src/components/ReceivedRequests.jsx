import { useEffect, useState } from "react";
import API_BASE_URL from "../config/api";

const parseRequestDate = (createdAt) => {
  if (!createdAt) return null;
  if (typeof createdAt === 'object' && createdAt._seconds !== undefined) {
    return new Date(createdAt._seconds * 1000);
  }
  return new Date(createdAt);
};

function ReceivedRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchReceivedRequests = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/api/requests/received`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error("Failed to fetch received requests");
      const data = await res.json();
      setRequests(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReceivedRequests();
  }, []);

  const handleResponse = async (requestId, action) => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/api/requests/respond`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ requestId, action })
      });
      if (!res.ok) throw new Error(`Failed to ${action} request`);
      
      // Remove from list
      setRequests(prev => prev.filter(r => r.requestId !== requestId));
      
      if (action === "accept") {
        alert("Chat request accepted! You can now message them.");
      }
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) {
    return (
      <div style={styles.centerContainer}>
        <p style={styles.messageText}>Loading received requests...</p>
      </div>
    );
  }

  return (
    <div style={styles.container} className="glass">
      <div style={styles.header}>
        <h2 style={styles.title}>Received Chat Requests</h2>
        <p style={styles.subtitle}>Users who would like to start a chat with you.</p>
      </div>

      {error && <div style={styles.errorBox}>{error}</div>}

      <div style={styles.listContainer}>
        {requests.length === 0 ? (
          <div style={styles.emptyState}>
            <p style={styles.messageText}>No pending received requests.</p>
          </div>
        ) : (
          requests.map((req) => {
            const msgDate = parseRequestDate(req.createdAt);
            const dateStr = msgDate && !isNaN(msgDate.getTime())
              ? msgDate.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) 
              : "Unknown date";
            const initial = req.senderName ? req.senderName[0].toUpperCase() : "U";

            return (
              <div key={req.requestId} style={styles.requestItem}>
                <div style={styles.userInfo}>
                  <div style={styles.avatar}>{initial}</div>
                  <div style={styles.details}>
                    <span style={styles.name}>{req.senderName}</span>
                    <span style={styles.subtext}>Email: {req.senderEmail}</span>
                    {req.senderPhone && <span style={styles.subtext}>Phone: {req.senderPhone}</span>}
                    <span style={styles.date}>Received on: {dateStr}</span>
                  </div>
                </div>
                <div style={styles.actions}>
                  <button style={styles.acceptBtn} onClick={() => handleResponse(req.requestId, "accept")}>
                    Accept
                  </button>
                  <button style={styles.rejectBtn} onClick={() => handleResponse(req.requestId, "reject")}>
                    Reject
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

const styles = {
  centerContainer: {
    display: "flex",
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "var(--chat-bg)",
    height: "100%",
  },
  container: {
    display: "flex",
    flexDirection: "column",
    flex: 1,
    height: "100%",
    backgroundColor: "var(--chat-bg)",
    padding: "40px",
    overflowY: "auto",
  },
  header: {
    borderBottom: "1px solid var(--border-color)",
    paddingBottom: "20px",
    marginBottom: "30px",
  },
  title: {
    margin: "0 0 8px 0",
    fontSize: "24px",
    fontWeight: "700",
    background: "linear-gradient(to right, #10b981, #6366f1)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
  },
  subtitle: {
    margin: 0,
    color: "var(--text-muted)",
    fontSize: "14px",
  },
  errorBox: {
    backgroundColor: "rgba(220, 38, 38, 0.2)",
    border: "1px solid rgba(220, 38, 38, 0.4)",
    color: "#fca5a5",
    padding: "12px 16px",
    borderRadius: "12px",
    marginBottom: "20px",
    fontSize: "14px",
  },
  listContainer: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  emptyState: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "60px 20px",
    borderRadius: "16px",
    border: "2px dashed var(--border-color)",
  },
  messageText: {
    color: "var(--text-muted)",
    fontSize: "15px",
    margin: 0,
  },
  requestItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "20px",
    borderRadius: "16px",
    backgroundColor: "var(--bg-card)",
    border: "1px solid var(--border-color)",
    transition: "transform 0.2s ease",
  },
  userInfo: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
  },
  avatar: {
    width: "48px",
    height: "48px",
    borderRadius: "50%",
    background: "linear-gradient(135deg, #10b981, #3b82f6)",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "18px",
    fontWeight: "700",
    boxShadow: "0 4px 10px rgba(16, 185, 129, 0.3)",
  },
  details: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  name: {
    fontSize: "16px",
    fontWeight: "600",
    color: "var(--text-main)",
  },
  subtext: {
    fontSize: "13px",
    color: "var(--text-muted)",
  },
  date: {
    fontSize: "12px",
    color: "#10b981",
    marginTop: "4px",
    fontWeight: "500",
  },
  actions: {
    display: "flex",
    gap: "12px",
  },
  acceptBtn: {
    backgroundColor: "var(--success)",
    color: "#white",
    borderRadius: "10px",
    padding: "8px 16px",
    fontSize: "13px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.2s ease",
    width: "auto",
    border: "none",
  },
  rejectBtn: {
    backgroundColor: "transparent",
    color: "var(--text-muted)",
    border: "1px solid var(--border-color)",
    borderRadius: "10px",
    padding: "8px 16px",
    fontSize: "13px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.2s ease",
    width: "auto",
  },
};

export default ReceivedRequests;
