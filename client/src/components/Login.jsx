import { useState } from "react";
import { auth, db } from "../config/firebase";
import API_BASE_URL from "../config/api";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";

function Login({ setUser }) {
  const [isLogin, setIsLogin] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // 🔐 LOGIN
  const handleAuth = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isLogin) {
        // Login Flow
        const userCred = await signInWithEmailAndPassword(auth, email, password);
        const user = userCred.user;

        // 🔥 Call backend to get JWT
        const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            uid: user.uid,
            email: user.email,
          }),
        });

        if (!res.ok) {
          throw new Error("Failed to authenticate with server.");
        }

        const data = await res.json();
        if (!data.token) throw new Error("Token not received.");

        localStorage.setItem("token", data.token);
        setUser(user);
      } else {
        // Signup Flow
        const userCred = await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );
        const user = userCred.user;

        // 🔥 Store user in Firestore
        await setDoc(doc(db, "users", user.uid), {
          uid: user.uid,
          name: name,
          email: user.email,
          phone: phone,
          createdAt: new Date(),
        });

        setIsLogin(true);
        setError("Signup successful! Please login.");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div className="glass" style={styles.card}>
        <div style={styles.header}>
          <h1 style={styles.title}>Chat App</h1>
          <p style={styles.subtitle}>
            {isLogin ? "Welcome back, sign in to continue" : "Create an account to get started"}
          </p>
        </div>

        {error && (
          <div style={{ ...styles.errorBox, backgroundColor: error.includes("successful") ? "var(--success)" : "rgba(220, 38, 38, 0.2)" }}>
            {error}
          </div>
        )}

        <form onSubmit={handleAuth} style={styles.form}>
          {!isLogin && (
            <>
              <input
                type="text"
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <input
                type="tel"
                placeholder="Phone Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </>
          )}
          <input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
          />

          <button type="submit" disabled={loading}>
            {loading ? "Please wait..." : isLogin ? "Sign In" : "Sign Up"}
          </button>
        </form>

        <div style={styles.footer}>
          <p style={styles.footerText}>
            {isLogin ? "Don't have an account?" : "Already have an account?"}
            <span
              style={styles.toggleLink}
              onClick={() => {
                setIsLogin(!isLogin);
                setError("");
              }}
            >
              {isLogin ? " Sign up" : " Sign in"}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    width: "100%",
    height: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "20px",
  },
  card: {
    width: "100%",
    maxWidth: "420px",
    padding: "40px",
    borderRadius: "24px",
    display: "flex",
    flexDirection: "column",
    gap: "24px",
  },
  header: {
    textAlign: "center",
  },
  title: {
    margin: "0 0 8px 0",
    fontSize: "32px",
    fontWeight: "700",
    background: "linear-gradient(to right, #818cf8, #c084fc)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
  },
  subtitle: {
    margin: 0,
    color: "var(--text-muted)",
    fontSize: "15px",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  errorBox: {
    padding: "12px 16px",
    borderRadius: "8px",
    color: "#fff",
    fontSize: "14px",
    textAlign: "center",
    border: "1px solid rgba(255,255,255,0.1)",
  },
  footer: {
    textAlign: "center",
    marginTop: "8px",
  },
  footerText: {
    color: "var(--text-muted)",
    fontSize: "14px",
    margin: 0,
  },
  toggleLink: {
    color: "var(--primary)",
    cursor: "pointer",
    fontWeight: "600",
    transition: "color 0.2s",
  },
};

export default Login;