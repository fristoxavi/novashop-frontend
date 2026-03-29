import { useState } from "react";
import adminAPI from "../api";

export default function UsersPage({ users, onRefresh, toast }) {
  const [search, setSearch]     = useState("");
  const [roleFilter, setRole]   = useState("all");

  const filtered = users.filter((u) => {
    const matchSearch = !search ||
      u.name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === "all" || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  const toggleRole = async (u) => {
    const next = u.role === "admin" ? "user" : "admin";
    if (!window.confirm(`Change ${u.name}'s role to "${next}"?`)) return;
    try { await adminAPI.users.update(u._id, { role: next }); toast(`${u.name} is now a ${next}`); onRefresh(); }
    catch (err) { toast(err.message, "error"); }
  };

  const deactivate = async (u) => {
    if (!window.confirm(`Deactivate "${u.name}"? They will no longer be able to log in.`)) return;
    try { await adminAPI.users.delete(u._id); toast("User deactivated"); onRefresh(); }
    catch (err) { toast(err.message, "error"); }
  };

  const admins = users.filter((u) => u.role === "admin").length;
  const active = users.filter((u) => u.isActive !== false).length;

  return (
    <div>
      {/* header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ color: "#fff", fontSize: 28, fontWeight: 800, margin: 0, fontFamily: "'Playfair Display', serif" }}>Users</h1>
        <p style={{ color: "#555", fontSize: 14, marginTop: 6 }}>
          {users.length} registered · {admins} admin{admins !== 1 ? "s" : ""} · {active} active
        </p>
      </div>

      {/* filters */}
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 20, alignItems: "center" }}>
        <div style={{ position: "relative" }}>
          <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", fontSize: 15, pointerEvents: "none" }}>🔍</span>
          <input value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email…"
            style={{
              background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: 10, padding: "10px 14px 10px 36px", color: "#fff",
              fontSize: 14, fontFamily: "'DM Sans', sans-serif", outline: "none", width: 260,
            }} />
        </div>

        {["all","user","admin"].map((r) => (
          <button key={r} onClick={() => setRole(r)} style={{
            background: roleFilter === r ? "rgba(233,69,96,0.15)" : "rgba(255,255,255,0.04)",
            border: `1px solid ${roleFilter === r ? "rgba(233,69,96,0.4)" : "rgba(255,255,255,0.1)"}`,
            color: roleFilter === r ? "#e94560" : "#888",
            padding: "8px 16px", borderRadius: 20, cursor: "pointer",
            fontSize: 13, fontWeight: 600, fontFamily: "'DM Sans', sans-serif", textTransform: "capitalize",
          }}>{r === "all" ? `All (${users.length})` : `${r}s (${users.filter(u=>u.role===r).length})`}</button>
        ))}
      </div>

      {/* table */}
      <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, overflow: "auto" }}>
        {filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: 56, color: "#555" }}>
            <div style={{ fontSize: 36, marginBottom: 12 }}>👥</div>
            <div>No users found</div>
          </div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 700 }}>
            <thead>
              <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
                {["User","Email","Role","Status","Joined","Actions"].map((h) => (
                  <th key={h} style={{ padding: "13px 18px", textAlign: "left", color: "#555", fontSize: 12, fontWeight: 600, whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => {
                const initColor = ["#e94560","#4a90e2","#27ae60","#9b59b6","#e67e22"][
                  (u.name?.charCodeAt(0) || 0) % 5
                ];
                return (
                  <tr key={u._id}
                    style={{ borderBottom: "1px solid rgba(255,255,255,0.04)", transition: "background 0.12s" }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.028)"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
                  >
                    {/* user */}
                    <td style={{ padding: "14px 18px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <div style={{ width: 38, height: 38, borderRadius: "50%", background: initColor + "30", border: `2px solid ${initColor}55`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, fontWeight: 700, color: initColor, flexShrink: 0 }}>
                          {u.name?.[0]?.toUpperCase() || "?"}
                        </div>
                        <span style={{ color: "#fff", fontWeight: 600, fontSize: 14 }}>{u.name}</span>
                      </div>
                    </td>

                    {/* email */}
                    <td style={{ padding: "14px 18px", color: "#888", fontSize: 13 }}>{u.email}</td>

                    {/* role */}
                    <td style={{ padding: "14px 18px" }}>
                      <span style={{
                        background: u.role === "admin" ? "rgba(233,69,96,0.15)" : "rgba(74,144,226,0.15)",
                        border: `1px solid ${u.role === "admin" ? "rgba(233,69,96,0.35)" : "rgba(74,144,226,0.35)"}`,
                        color: u.role === "admin" ? "#e94560" : "#4a90e2",
                        borderRadius: 20, padding: "3px 12px", fontSize: 12, fontWeight: 600,
                      }}>{u.role}</span>
                    </td>

                    {/* status */}
                    <td style={{ padding: "14px 18px" }}>
                      <span style={{
                        color: u.isActive === false ? "#e74c3c" : "#27ae60",
                        fontWeight: 600, fontSize: 13,
                      }}>
                        {u.isActive === false ? "⬤ Inactive" : "⬤ Active"}
                      </span>
                    </td>

                    {/* joined */}
                    <td style={{ padding: "14px 18px", color: "#666", fontSize: 13, whiteSpace: "nowrap" }}>
                      {u.createdAt ? new Date(u.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—"}
                    </td>

                    {/* actions */}
                    <td style={{ padding: "14px 18px" }}>
                      <div style={{ display: "flex", gap: 8 }}>
                        <button onClick={() => toggleRole(u)} style={{
                          background: u.role === "admin" ? "rgba(74,144,226,0.12)" : "rgba(233,69,96,0.1)",
                          border: `1px solid ${u.role === "admin" ? "rgba(74,144,226,0.3)" : "rgba(233,69,96,0.3)"}`,
                          color: u.role === "admin" ? "#4a90e2" : "#e94560",
                          padding: "7px 12px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontFamily: "'DM Sans', sans-serif", whiteSpace: "nowrap",
                        }}>{u.role === "admin" ? "Make User" : "Make Admin"}</button>

                        {u.isActive !== false && (
                          <button onClick={() => deactivate(u)} style={{
                            background: "rgba(231,76,60,0.08)", border: "1px solid rgba(231,76,60,0.25)",
                            color: "#e74c3c", padding: "7px 12px", borderRadius: 8,
                            cursor: "pointer", fontSize: 12, fontFamily: "'DM Sans', sans-serif",
                          }}>Deactivate</button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <div style={{ color: "#555", fontSize: 13, marginTop: 12 }}>
        Showing {filtered.length} of {users.length} users
      </div>
    </div>
  );
}
