import { useState } from "react";
import adminAPI from "../api";

export default function LoginPage({ onLogin }) {
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const d = await adminAPI.auth.login({ email, password });
      if (d.user?.role !== "admin") {
        setError("Access denied. Admin accounts only.");
        return;
      }
      localStorage.setItem("nova_admin_token", d.token);
      onLogin(d.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const inp = {
    width: "100%", background: "rgba(255,255,255,0.06)",
    border: "1px solid rgba(255,255,255,0.12)", borderRadius: 10,
    padding: "13px 16px", color: "#fff", fontSize: 15,
    fontFamily: "'DM Sans', sans-serif", outline: "none",
    boxSizing: "border-box",
  };

  return (
    <div style={{
      minHeight: "100vh", background: "#0a0a14",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "'DM Sans', sans-serif", padding: 20,
    }}>
      <div style={{
        width: "100%", maxWidth: 420,
        background: "rgba(255,255,255,0.03)",
        border: "1px solid rgba(233,69,96,0.2)",
        borderRadius: 24, padding: "44px 40px",
      }}>
        {/* logo */}
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <div style={{
            width: 56, height: 56, margin: "0 auto 16px",
            background: "linear-gradient(135deg,#e94560,#c23152)",
            borderRadius: 16, display: "flex", alignItems: "center",
            justifyContent: "center", fontSize: 26, fontWeight: 900,
            color: "#fff", fontFamily: "'Playfair Display', serif",
          }}>N</div>
          <h1 style={{ color: "#fff", fontSize: 22, fontWeight: 800, margin: 0, fontFamily: "'Playfair Display', serif" }}>
            NovaShop Admin
          </h1>
          <p style={{ color: "#555", fontSize: 14, marginTop: 6 }}>
            Sign in to manage your store
          </p>
        </div>

        {error && (
          <div style={{
            background: "rgba(233,69,96,0.1)", border: "1px solid rgba(233,69,96,0.3)",
            borderRadius: 10, padding: "12px 16px", color: "#e94560",
            fontSize: 14, marginBottom: 20, textAlign: "center",
          }}>{error}</div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div>
            <label style={{ color: "#888", fontSize: 12, fontWeight: 600, display: "block", marginBottom: 6 }}>
              ADMIN EMAIL
            </label>
            <input
              type="email" value={email} onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@novashop.com" required style={inp}
            />
          </div>
          <div>
            <label style={{ color: "#888", fontSize: 12, fontWeight: 600, display: "block", marginBottom: 6 }}>
              PASSWORD
            </label>
            <input
              type="password" value={password} onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••" required style={inp}
            />
          </div>

          <button type="submit" disabled={loading} style={{
            marginTop: 8, background: loading ? "#333" : "linear-gradient(135deg,#e94560,#c23152)",
            border: "none", color: "#fff", padding: "14px",
            borderRadius: 10, cursor: loading ? "not-allowed" : "pointer",
            fontSize: 15, fontWeight: 700, fontFamily: "'DM Sans', sans-serif",
            transition: "opacity 0.2s",
          }}>
            {loading ? "Signing in…" : "Sign In"}
          </button>
        </form>

        <p style={{ color: "#444", fontSize: 12, textAlign: "center", marginTop: 28 }}>
          This page is restricted to admin accounts only.
        </p>
      </div>
    </div>
  );
}
