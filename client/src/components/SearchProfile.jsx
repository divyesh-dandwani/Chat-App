import { useState } from "react";
import API_BASE_URL from "../config/api";

function SearchProfile({ searchResult, onSelectUser, fetchContacts }) {
  const { user, relation: initialRelation } = searchResult;
  const [relation, setRelation] = useState(initialRelation);
  const [loading, setLoading] = useState(false);

  const requestId = [user.uid, user.uid /* wait, we need current user uid */].sort().join("_");
  // Let's resolve the current user UID. We can retrieve it from firebase auth or pass it down.
  // Actually, the request ID is calculated on the backend, so we don't even need to construct it here.
  // For respond/cancel, the backend knows the ID format is always sorting current user UID and target UID.
  const getRequestId = () => {
    // We can fetch the current user's UID dynamically or pass it.
    // The easiest is to let the backend generate or handle it, but wait, the requestId is simply `currentUid_targetUid` sorted.
    // Let's pass the currentUser to SearchProfile to construct it easily!
  };

  const handleSendRequest = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/api/requests/send`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ receiverId: user.uid })
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to send request");
      }
      setRelation("pending_sent");
      alert("Chat request sent!");
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelRequest = async (reqId) => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/api/requests/cancel`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ requestId: reqId })
      });
      if (!res.ok) throw new Error("Failed to cancel request");
      setRelation("none");
      alert("Request cancelled.");
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRespond = async (reqId, action) => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/api/requests/respond`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ requestId: reqId, action })
      });
      if (!res.ok) throw new Error(`Failed to ${action} request`);
      
      if (action === "accept") {
        setRelation("accepted");
        fetchContacts();
        onSelectUser(user); // Open chat instantly
      } else {
        setRelation("none");
        alert("Request rejected.");
      }
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const resolvedRequestId = searchResult.currentUserUid 
    ? [searchResult.currentUserUid, user.uid].sort().join("_") 
    : "";

  const initial = user.name ? user.name[0].toUpperCase() : "U";

  return (
    <div style={styles.container} className="glass">
      <div style={styles.profileCard}>
        <div style={styles.avatar}>{initial}</div>
        <h2 style={styles.name}>{user.name}</h2>
        <p style={styles.email}>{user.email}</p>
        {user.phone && <p style={styles.phone}>Phone: {user.phone}</p>}

        <div style={styles.actionContainer}>
          {relation === "none" && (
            <button style={styles.sendBtn} onClick={handleSendRequest} disabled={loading}>
              {loading ? "Sending..." : "Send Chat Request"}
            </button>
          )}

          {relation === "pending_sent" && (
            <div style={styles.pendingContainer}>
              <span style={styles.pendingText}>Request Pending Approval</span>
              <button 
                style={styles.cancelBtn} 
                onClick={() => handleCancelRequest(resolvedRequestId)}
                disabled={loading}
              >
                Cancel Request
              </button>
            </div>
          )}

          {relation === "pending_received" && (
            <div style={styles.receivedContainer}>
              <p style={styles.promptText}>This user has sent you a chat request.</p>
              <div style={styles.btnRow}>
                <button 
                  style={styles.acceptBtn} 
                  onClick={() => handleRespond(resolvedRequestId, "accept")}
                  disabled={loading}
                >
                  Accept
                </button>
                <button 
                  style={styles.rejectBtn} 
                  onClick={() => handleRespond(resolvedRequestId, "reject")}
                  disabled={loading}
                >
                  Reject
                </button>
              </div>
            </div>
          )}

          {relation === "accepted" && (
            <button style={styles.chatBtn} onClick={() => onSelectUser(user)}>
              Message User
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: "flex",
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "var(--chat-bg)",
    height: "100%",
    padding: "40px",
  },
  profileCard: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    padding: "40px",
    borderRadius: "24px",
    backgroundColor: "var(--bg-card)",
    border: "1px solid var(--border-color)",
    width: "100%",
    maxWidth: "400px",
    boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
  },
  avatar: {
    width: "96px",
    height: "96px",
    borderRadius: "50%",
    background: "linear-gradient(135deg, #818cf8, #c084fc)",
    color: "#white",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "36px",
    fontWeight: "700",
    marginBottom: "24px",
    boxShadow: "0 8px 24px rgba(129, 140, 248, 0.4)",
  },
  name: {
    margin: "0 0 8px 0",
    fontSize: "24px",
    fontWeight: "700",
    color: "var(--text-main)",
  },
  email: {
    margin: "0 0 8px 0",
    fontSize: "14px",
    color: "var(--text-muted)",
  },
  phone: {
    margin: "0 0 24px 0",
    fontSize: "14px",
    color: "var(--text-muted)",
    fontWeight: "500",
  },
  actionContainer: {
    width: "100%",
    display: "flex",
    justifyContent: "center",
    marginTop: "16px",
  },
  sendBtn: {
    backgroundColor: "var(--primary)",
    color: "white",
    border: "none",
    borderRadius: "12px",
    padding: "14px 28px",
    fontSize: "15px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.2s",
    width: "100%",
  },
  pendingContainer: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "12px",
    width: "100%",
  },
  pendingText: {
    fontSize: "14px",
    color: "var(--text-muted)",
    fontWeight: "500",
  },
  cancelBtn: {
    backgroundColor: "transparent",
    color: "#ef4444",
    border: "1px solid rgba(239, 68, 68, 0.4)",
    borderRadius: "12px",
    padding: "10px 20px",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.2s",
    width: "100%",
  },
  receivedContainer: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "12px",
    width: "100%",
  },
  promptText: {
    fontSize: "14px",
    color: "var(--success)",
    margin: "0 0 8px 0",
    fontWeight: "600",
  },
  btnRow: {
    display: "flex",
    gap: "12px",
    width: "100%",
  },
  acceptBtn: {
    backgroundColor: "var(--success)",
    color: "white",
    border: "none",
    borderRadius: "12px",
    padding: "12px 20px",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.2s",
    flex: 1,
  },
  rejectBtn: {
    backgroundColor: "transparent",
    color: "var(--text-muted)",
    border: "1px solid var(--border-color)",
    borderRadius: "12px",
    padding: "12px 20px",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.2s",
    flex: 1,
  },
  chatBtn: {
    backgroundColor: "var(--success)",
    color: "white",
    border: "none",
    borderRadius: "12px",
    padding: "14px 28px",
    fontSize: "15px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.2s",
    width: "100%",
  },
};

export default SearchProfile;
