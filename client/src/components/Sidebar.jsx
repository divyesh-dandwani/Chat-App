import { useState } from "react";
import API_BASE_URL from "../config/api";

function Sidebar({ 
  users, 
  onSelectUser, 
  selectedUser, 
  onLogout, 
  currentUserProfile,
  activeView,
  setActiveView,
  fetchContacts,
  onSelectSearchResult,
  theme,
  setTheme
}) {
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);

  const filteredUsers = users.filter((u) => {
    const searchStr = u.name ? u.name.toLowerCase() : "";
    const emailStr = u.email ? u.email.toLowerCase() : "";
    const q = search.toLowerCase();
    return searchStr.includes(q) || emailStr.includes(q);
  });

  const triggerPhoneSearch = async (phoneQuery) => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/api/users/search?phone=${encodeURIComponent(phoneQuery)}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.status === 404) {
        alert("No user found with this phone number");
        return;
      }
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Search failed");
      }
      const data = await res.json();
      onSelectSearchResult(data);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleKeyDown = async (e) => {
    if (e.key === "Enter" && search.trim()) {
      await triggerPhoneSearch(search.trim());
    }
  };

  const myDisplayName = currentUserProfile?.name || currentUserProfile?.email || "Loading...";

  return (
    <>
      {showModal && (
        <div style={styles.modalOverlay} onClick={() => setShowModal(false)}>
          <div style={styles.modalContent} onClick={(e) => e.stopPropagation()} className="glass">
            <button style={styles.closeBtn} onClick={() => setShowModal(false)}>&times;</button>
            <div style={styles.modalAvatar}>{myDisplayName[0].toUpperCase()}</div>
            <h2 style={styles.modalName}>{currentUserProfile?.name || "Chat-App User"}</h2>
            <p style={styles.modalEmail}>{currentUserProfile?.email}</p>
            <button onClick={onLogout} style={styles.modalLogoutBtn}>Logout</button>
          </div>
        </div>
      )}

      <div style={{...styles.sidebar, width: selectedUser ? '320px' : '400px'}} className="glass">
        <div style={styles.header}>
          <div style={styles.myProfile} onClick={() => setShowModal(true)}>
            <div style={styles.mySmallAvatar}>{myDisplayName[0].toUpperCase()}</div>
            <h2 style={styles.title}>{myDisplayName}</h2>
          </div>
          <div style={styles.btnGroup}>
            <button 
              style={{
                ...styles.iconBtn,
                backgroundColor: activeView === "sent" ? "var(--primary)" : "rgba(255,255,255,0.05)"
              }}
              title="Sent Requests"
              onClick={() => setActiveView(activeView === "sent" ? "chat" : "sent")}
            >
              S
            </button>
            <button 
              style={{
                ...styles.iconBtn,
                backgroundColor: activeView === "received" ? "var(--primary)" : "rgba(255,255,255,0.05)"
              }}
              title="Received Requests"
              onClick={() => setActiveView(activeView === "received" ? "chat" : "received")}
            >
              R
            </button>
            <button 
              style={styles.iconBtn}
              title={theme === "light" ? "Switch to Dark Mode" : "Switch to Light Mode"}
              onClick={() => setTheme(theme === "light" ? "dark" : "light")}
            >
              {theme === "light" ? "🌙" : "☀️"}
            </button>
          </div>
        </div>

        <div style={styles.searchContainer}>
          <input
            type="text"
            placeholder="Search users..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={handleKeyDown}
            style={styles.searchInput}
          />
        </div>

      <div style={styles.userList}>
        {filteredUsers.map((u) => {
          const displayName = u.name || u.email;
          return (
            <div
              key={u.uid}
              style={{
                ...styles.userItem,
                backgroundColor:
                  selectedUser?.uid === u.uid ? "var(--bg-hover)" : "transparent",
              }}
              onClick={() => onSelectUser(u)}
            >
              <div style={styles.avatar}>
                {displayName[0].toUpperCase()}
              </div>
              <div style={styles.userInfo}>
                <span style={styles.userEmail}>{displayName}</span>
              </div>
            </div>
          );
        })}
        {filteredUsers.length === 0 && (
          <p style={styles.noUsers}>No users found.</p>
        )}
      </div>
    </div>
    </>
  );
}

const styles = {
  sidebar: {
    height: "100%",
    borderRight: "1px solid var(--border-color)",
    display: "flex",
    flexDirection: "column",
    backgroundColor: "var(--bg-card)",
    transition: "width 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
  },
  header: {
    padding: "20px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottom: "1px solid var(--border-color)",
  },
  title: {
    margin: 0,
    fontSize: "20px",
    fontWeight: "700",
  },
  logoutBtn: {
    padding: "6px 12px",
    fontSize: "12px",
    backgroundColor: "rgba(220, 38, 38, 0.1)",
    color: "#ef4444",
    border: "1px solid rgba(220, 38, 38, 0.2)",
    minWidth: "auto",
  },
  searchContainer: {
    padding: "16px",
  },
  searchInput: {
    padding: "10px 14px",
    fontSize: "14px",
    borderRadius: "8px",
    backgroundColor: "var(--bg-dark)",
    border: "1px solid var(--border-color)",
    width: "100%",
  },
  userList: {
    flex: 1,
    overflowY: "auto",
  },
  userItem: {
    padding: "16px",
    display: "flex",
    alignItems: "center",
    gap: "12px",
    cursor: "pointer",
    transition: "background-color 0.2s",
    borderBottom: "1px solid rgba(255,255,255,0.05)",
  },
  avatar: {
    width: "40px",
    height: "40px",
    borderRadius: "50%",
    backgroundColor: "var(--primary)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontWeight: "600",
    color: "white",
  },
  userInfo: {
    display: "flex",
    flexDirection: "column",
    flex: 1,
  },
  userEmail: {
    fontSize: "15px",
    fontWeight: "500",
  },
  myProfile: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    cursor: "pointer",
    padding: "4px",
    borderRadius: "8px",
    transition: "background-color 0.2s",
  },
  mySmallAvatar: {
    width: "36px",
    height: "36px",
    borderRadius: "50%",
    backgroundColor: "var(--primary)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontWeight: "700",
    color: "white",
  },
  modalOverlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.4)",
    backdropFilter: "blur(4px)",
    zIndex: 1000,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    position: "relative",
    width: "320px",
    padding: "32px",
    borderRadius: "24px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "16px",
    backgroundColor: "var(--bg-card)",
  },
  closeBtn: {
    position: "absolute",
    top: "16px",
    right: "16px",
    background: "transparent",
    border: "none",
    fontSize: "24px",
    color: "var(--text-muted)",
    cursor: "pointer",
    padding: "0",
    width: "auto",
    minWidth: "auto",
    lineHeight: 1,
  },
  modalAvatar: {
    width: "80px",
    height: "80px",
    borderRadius: "50%",
    backgroundColor: "var(--primary)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontSize: "32px",
    fontWeight: "700",
    color: "white",
    marginBottom: "8px",
  },
  modalName: {
    margin: 0,
    fontSize: "24px",
    fontWeight: "700",
  },
  modalEmail: {
    margin: 0,
    fontSize: "14px",
    color: "var(--text-muted)",
  },
  modalLogoutBtn: {
    marginTop: "16px",
    backgroundColor: "rgba(220, 38, 38, 0.1)",
    color: "#ef4444",
    border: "1px solid rgba(220, 38, 38, 0.2)",
    width: "100%",
  },
  btnGroup: {
    display: "flex",
    gap: "8px",
  },
  iconBtn: {
    width: "36px",
    height: "36px",
    borderRadius: "50%",
    border: "1px solid var(--border-color)",
    backgroundColor: "rgba(255,255,255,0.05)",
    color: "var(--text-main)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontWeight: "700",
    cursor: "pointer",
    transition: "all 0.2s",
    padding: 0,
  },
};

export default Sidebar;
