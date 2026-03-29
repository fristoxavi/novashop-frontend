import { useState } from "react";
import adminAPI from "../api";

const STATUS_COLOR = {
  pending:    "#e67e22",
  processing: "#3498db",
  shipped:    "#9b59b6",
  delivered:  "#27ae60",
  cancelled:  "#e74c3c",
};
const STATUSES = ["pending", "processing", "shipped", "delivered", "cancelled"];

function StatusBadge({ status }) {
  const color = STATUS_COLOR[status] || "#666";
  return (
    <span style={{
      background: color + "22", border: `1px solid ${color}44`,
      color, borderRadius: 20, padding: "4px 12px",
      fontSize: 12, fontWeight: 600, textTransform: "capitalize",
    }}>{status}</span>
  );
}

export default function OrdersPage({ orders, onRefresh, toast }) {
  const [activeTab, setActiveTab] = useState("all");
  const [search, setSearch]       = useState("");
  const [expanded, setExpanded]   = useState(null);

  const filtered = orders.filter((o) => {
    const matchTab    = activeTab === "all" || o.status === activeTab;
    const matchSearch = !search ||
      o._id.toLowerCase().includes(search.toLowerCase()) ||
      o.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
      o.user?.email?.toLowerCase().includes(search.toLowerCase());
    return matchTab && matchSearch;
  });

  const counts = { all: orders.length };
  STATUSES.forEach((s) => { counts[s] = orders.filter((o) => o.status === s).length; });

  const updateStatus = async (orderId, status) => {
    try { await adminAPI.orders.updateStatus(orderId, { status }); toast("Status updated"); onRefresh(); }
    catch (err) { toast(err.message, "error"); }
  };

  return (
    <div>
      {/* header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ color: "#fff", fontSize: 28, fontWeight: 800, margin: 0, fontFamily: "'Playfair Display', serif" }}>Orders</h1>
        <p style={{ color: "#555", fontSize: 14, marginTop: 6 }}>{orders.length} total orders</p>
      </div>

      {/* status tabs */}
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 20 }}>
        {["all", ...STATUSES].map((s) => {
          const color = s === "all" ? "#e94560" : STATUS_COLOR[s];
          const active = activeTab === s;
          return (
            <button key={s} onClick={() => setActiveTab(s)} style={{
              background: active ? color + "22" : "rgba(255,255,255,0.04)",
              border: `1px solid ${active ? color : "rgba(255,255,255,0.1)"}`,
              color: active ? color : "#888",
              padding: "8px 16px", borderRadius: 20, cursor: "pointer",
              fontSize: 13, fontWeight: 600, fontFamily: "'DM Sans', sans-serif",
              textTransform: "capitalize",
            }}>
              {s === "all" ? "All" : s} ({counts[s] || 0})
            </button>
          );
        })}
      </div>

      {/* search */}
      <div style={{ position: "relative", marginBottom: 22, display: "inline-block" }}>
        <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", fontSize: 15, pointerEvents: "none" }}>🔍</span>
        <input value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by order ID or customer…"
          style={{
            background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: 10, padding: "10px 14px 10px 36px", color: "#fff",
            fontSize: 14, fontFamily: "'DM Sans', sans-serif", outline: "none", width: 320,
          }} />
      </div>

      {/* order list */}
      {filtered.length === 0 ? (
        <div style={{ textAlign: "center", padding: 60, color: "#555" }}>
          <div style={{ fontSize: 36, marginBottom: 12 }}>🛒</div>
          <div>No orders found</div>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {filtered.map((o) => {
            const open = expanded === o._id;
            return (
              <div key={o._id} style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, overflow: "hidden" }}>
                {/* row */}
                <div
                  style={{ padding: "16px 22px", display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap", cursor: "pointer" }}
                  onClick={() => setExpanded(open ? null : o._id)}
                >
                  {/* customer */}
                  <div style={{ flex: 1, minWidth: 140 }}>
                    <div style={{ color: "#fff", fontWeight: 600, fontSize: 14 }}>{o.user?.name || "Guest"}</div>
                    <div style={{ color: "#666", fontSize: 12 }}>{o.user?.email || ""}</div>
                  </div>

                  {/* id */}
                  <span style={{ color: "#666", fontSize: 12, fontFamily: "monospace" }}>
                    #{o._id.slice(-8).toUpperCase()}
                  </span>

                  {/* items */}
                  <span style={{ color: "#888", fontSize: 13 }}>
                    {o.orderItems?.length || 0} item{o.orderItems?.length !== 1 ? "s" : ""}
                  </span>

                  {/* amount */}
                  <span style={{ color: "#fff", fontWeight: 700, fontSize: 16, minWidth: 70 }}>
                    ₹{o.totalPrice?.toFixed(0)}
                  </span>

                  {/* status badge */}
                  <StatusBadge status={o.status} />

                  {/* status changer */}
                  <select
                    value={o.status}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => updateStatus(o._id, e.target.value)}
                    style={{
                      background: "#101020", border: "1px solid rgba(255,255,255,0.15)",
                      color: "#ccc", padding: "7px 12px", borderRadius: 8,
                      cursor: "pointer", fontSize: 13, fontFamily: "'DM Sans', sans-serif", outline: "none",
                    }}
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s} style={{ background: "#1a1a2e" }}>
                        {s.charAt(0).toUpperCase() + s.slice(1)}
                      </option>
                    ))}
                  </select>

                  {/* expand chevron */}
                  <span style={{ color: "#555", fontSize: 18, transform: open ? "rotate(180deg)" : "none", display: "inline-block", transition: "transform 0.2s" }}>▾</span>
                </div>

                {/* expanded details */}
                {open && (
                  <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)", padding: "16px 22px" }}>
                    <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 14 }}>
                      {(o.orderItems || []).map((item, i) => (
                        <div key={i} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                          <div style={{ width: 38, height: 38, borderRadius: 8, background: "rgba(255,255,255,0.05)", overflow: "hidden", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>
                            {item.image
                              ? <img src={item.image} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} onError={(e) => { e.target.style.display = "none"; }} />
                              : "📦"}
                          </div>
                          <span style={{ flex: 1, color: "#ccc", fontSize: 14 }}>{item.name}</span>
                          <span style={{ color: "#888", fontSize: 13 }}>×{item.quantity}</span>
                          <span style={{ color: "#fff", fontWeight: 600, fontSize: 14, minWidth: 60, textAlign: "right" }}>₹{item.price}</span>
                        </div>
                      ))}
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px,1fr))", gap: 10, paddingTop: 12, borderTop: "1px solid rgba(255,255,255,0.05)" }}>
                      {o.shippingAddress && (
                        <div>
                          <div style={{ color: "#555", fontSize: 11, marginBottom: 4, fontWeight: 600 }}>SHIPPING ADDRESS</div>
                          <div style={{ color: "#888", fontSize: 13 }}>
                            {[o.shippingAddress.street, o.shippingAddress.city, o.shippingAddress.state, o.shippingAddress.zip, o.shippingAddress.country].filter(Boolean).join(", ")}
                          </div>
                        </div>
                      )}
                      <div>
                        <div style={{ color: "#555", fontSize: 11, marginBottom: 4, fontWeight: 600 }}>PAYMENT</div>
                        <div style={{ color: "#888", fontSize: 13 }}>{o.paymentMethod || "—"} · {o.isPaid ? <span style={{ color: "#27ae60" }}>Paid</span> : <span style={{ color: "#e67e22" }}>Unpaid</span>}</div>
                      </div>
                      <div>
                        <div style={{ color: "#555", fontSize: 11, marginBottom: 4, fontWeight: 600 }}>ORDER DATE</div>
                        <div style={{ color: "#888", fontSize: 13 }}>
                          {o.createdAt ? new Date(o.createdAt).toLocaleString("en-IN") : "—"}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div style={{ color: "#555", fontSize: 13, marginTop: 14 }}>
        Showing {filtered.length} of {orders.length} orders
      </div>
    </div>
  );
}
