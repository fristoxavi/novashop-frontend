import { useState } from "react";
import API from "../api";
import { useAuth } from "../context/AuthCtx";

export default function ProfilePage({ toast }) {
  const { user } = useAuth();
  const [form, setForm] = useState({ name: user?.name || "", email: user?.email || "", password: "" });
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { name: form.name, email: form.email };
      if (form.password) payload.password = form.password;
      await API.auth.updateMe(payload);
      toast("Profile updated successfully!");
    } catch (err) {
      toast(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ background: "#0a0a14", minHeight: "100vh", padding: "60px clamp(16px,4vw,60px)", fontFamily: "'DM Sans', sans-serif", display: "flex", justifyContent: "center" }}>
      <div style={{ width: "100%", maxWidth: 520 }}>
        <div style={{ textAlign: "center", marginBottom: 48 }}>
          <div style={{ width: 88, height: 88, background: "linear-gradient(135deg,#e94560,#c23152)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, fontWeight: 800, color: "#fff", margin: "0 auto 16px", fontFamily: "'Playfair Display', serif" }}>
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <h1 style={{ color: "#fff", fontSize: 28, fontWeight: 800, margin: "0 0 6px", fontFamily: "'Playfair Display', serif" }}>{user?.name}</h1>
          <span style={{ background: user?.role === "admin" ? "rgba(233,69,96,0.15)" : "rgba(74,144,226,0.15)", color: user?.role === "admin" ? "#e94560" : "#4a90e2", border: `1px solid ${user?.role === "admin" ? "rgba(233,69,96,0.3)" : "rgba(74,144,226,0.3)"}`, padding: "4px 14px", borderRadius: 20, fontSize: 13, fontWeight: 700 }}>
            {user?.role?.toUpperCase()}
          </span>
        </div>

        <form onSubmit={handleSave} style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 20, padding: "36px" }}>
          <h3 style={{ color: "#fff", marginBottom: 28, fontSize: 18, fontWeight: 700 }}>Update Profile</h3>
          {[["name", "Full Name", "text"], ["email", "Email Address", "email"], ["password", "New Password (leave blank to keep)", "password"]].map(([f, label, type]) => (
            <div key={f} style={{ marginBottom: 20 }}>
              <label style={{ color: "#888", fontSize: 13, fontWeight: 600, display: "block", marginBottom: 8 }}>{label}</label>
              <input
                type={type} value={form[f]}
                onChange={(e) => setForm((p) => ({ ...p, [f]: e.target.value }))}
                placeholder={label}
                style={{ width: "100%", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, padding: "14px 16px", color: "#fff", fontSize: 15, fontFamily: "'DM Sans', sans-serif", outline: "none", boxSizing: "border-box" }}
              />
            </div>
          ))}
          <button type="submit" disabled={saving} style={{ width: "100%", background: "linear-gradient(135deg,#e94560,#c23152)", border: "none", color: "#fff", padding: "16px", borderRadius: 12, fontSize: 16, fontWeight: 700, cursor: "pointer", fontFamily: "'DM Sans', sans-serif", opacity: saving ? 0.7 : 1 }}>
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>
    </div>
  );
}