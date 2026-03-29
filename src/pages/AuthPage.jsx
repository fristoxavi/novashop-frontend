import { useState } from "react";
import { useAuth } from "../context/AuthCtx";

export default function AuthPage({ setPage, toast }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();

  const handle = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "login") {
        await login(form.email, form.password);
        toast("Welcome back! 👋");
      } else {
        await register(form.name, form.email, form.password);
        toast("Account created! 🎉");
      }
      setPage("home");
    } catch (err) {
      toast(err.message, "error");
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: "100%", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: 12, padding: "14px 16px", color: "#fff", fontSize: 15,
    fontFamily: "'DM Sans', sans-serif", outline: "none", boxSizing: "border-box",
  };

  return (
    <div style={{ background: "#0a0a14", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 24, fontFamily: "'DM Sans', sans-serif" }}>
      <div style={{ width: "100%", maxWidth: 440 }}>
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🛍️</div>
          <h1 style={{ color: "#fff", fontSize: 32, fontWeight: 800, margin: "0 0 8px", fontFamily: "'Playfair Display', serif" }}>
            {mode === "login" ? "Welcome Back" : "Create Account"}
          </h1>
          <p style={{ color: "#666", fontSize: 15 }}>{mode === "login" ? "Sign in to your account" : "Join NovaShop today"}</p>
        </div>

        <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 20, padding: "40px 36px" }}>
          {/* Toggle */}
          <div style={{ display: "flex", background: "rgba(255,255,255,0.04)", borderRadius: 12, padding: 4, marginBottom: 32 }}>
            {["login", "register"].map((m) => (
              <button key={m} onClick={() => setMode(m)} style={{ flex: 1, background: mode === m ? "linear-gradient(135deg,#e94560,#c23152)" : "none", border: "none", color: mode === m ? "#fff" : "#666", padding: "10px", borderRadius: 10, cursor: "pointer", fontSize: 14, fontWeight: 600, fontFamily: "'DM Sans', sans-serif", transition: "all 0.2s", textTransform: "capitalize" }}>
                {m === "login" ? "Sign In" : "Sign Up"}
              </button>
            ))}
          </div>

          <form onSubmit={handle} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            {mode === "register" && (
              <div>
                <label style={{ color: "#888", fontSize: 13, fontWeight: 600, display: "block", marginBottom: 8 }}>Full Name</label>
                <input value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} placeholder="John Doe" required style={inputStyle} />
              </div>
            )}
            <div>
              <label style={{ color: "#888", fontSize: 13, fontWeight: 600, display: "block", marginBottom: 8 }}>Email Address</label>
              <input type="email" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} placeholder="you@example.com" required style={inputStyle} />
            </div>
            <div>
              <label style={{ color: "#888", fontSize: 13, fontWeight: 600, display: "block", marginBottom: 8 }}>Password</label>
              <input type="password" value={form.password} onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))} placeholder="••••••••" required style={inputStyle} />
            </div>
            <button type="submit" disabled={loading} style={{ background: "linear-gradient(135deg, #e94560, #c23152)", border: "none", color: "#fff", padding: "16px", borderRadius: 12, fontSize: 16, fontWeight: 700, cursor: "pointer", marginTop: 8, fontFamily: "'DM Sans', sans-serif", opacity: loading ? 0.7 : 1, boxShadow: "0 8px 24px rgba(233,69,96,0.3)" }}>
              {loading ? "Please wait..." : mode === "login" ? "Sign In" : "Create Account"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}