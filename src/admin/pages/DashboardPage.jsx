const STATUS_COLOR = {
  pending:    "#e67e22",
  processing: "#3498db",
  shipped:    "#9b59b6",
  delivered:  "#27ae60",
  cancelled:  "#e74c3c",
};

function StatCard({ icon, label, value, color, sub }) {
  return (
    <div style={{
      background: color + "0d", border: `1px solid ${color}25`,
      borderRadius: 16, padding: "24px 22px",
    }}>
      <div style={{ fontSize: 28, marginBottom: 12 }}>{icon}</div>
      <div style={{ fontSize: 30, fontWeight: 800, color: "#fff", fontFamily: "'Playfair Display', serif", lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 13, color: "#666", marginTop: 6 }}>{label}</div>
      {sub && <div style={{ fontSize: 12, color: color, marginTop: 4 }}>{sub}</div>}
    </div>
  );
}

export default function DashboardPage({ products, orders, users }) {
  const revenue   = orders.reduce((s, o) => s + (o.totalPrice || 0), 0);
  const pending   = orders.filter((o) => o.status === "pending").length;
  const delivered = orders.filter((o) => o.status === "delivered").length;
  const lowStock  = products.filter((p) => p.stock < 5);
  const recent    = [...orders]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 10);

  return (
    <div>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ color: "#fff", fontSize: 28, fontWeight: 800, margin: 0, fontFamily: "'Playfair Display', serif" }}>Dashboard</h1>
        <p style={{ color: "#555", fontSize: 14, marginTop: 6 }}>Welcome back. Here's what's happening in your store.</p>
      </div>

      {/* Stats grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px,1fr))", gap: 18, marginBottom: 40 }}>
        <StatCard icon="💰" label="Total Revenue"    value={`₹${revenue.toFixed(0)}`} color="#27ae60" />
        <StatCard icon="🛒" label="Total Orders"     value={orders.length}            color="#e94560" sub={`${pending} pending`} />
        <StatCard icon="📦" label="Products"         value={products.length}          color="#4a90e2" sub={`${lowStock.length} low stock`} />
        <StatCard icon="👥" label="Customers"        value={users.length}             color="#9b59b6" />
        <StatCard icon="✅" label="Delivered"        value={delivered}                color="#27ae60" />
        <StatCard icon="⏳" label="Pending Orders"   value={pending}                  color="#e67e22" />
      </div>

      {/* Low stock warning */}
      {lowStock.length > 0 && (
        <div style={{
          background: "rgba(231,76,60,0.07)", border: "1px solid rgba(231,76,60,0.25)",
          borderRadius: 14, padding: "18px 24px", marginBottom: 32,
        }}>
          <div style={{ color: "#e74c3c", fontWeight: 700, fontSize: 15, marginBottom: 12 }}>
            ⚠️ Low Stock Alert ({lowStock.length} products)
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {lowStock.map((p) => (
              <span key={p._id} style={{
                background: "rgba(231,76,60,0.1)", border: "1px solid rgba(231,76,60,0.3)",
                color: "#e74c3c", borderRadius: 20, padding: "4px 12px", fontSize: 13,
              }}>{p.name} ({p.stock} left)</span>
            ))}
          </div>
        </div>
      )}

      {/* Recent orders table */}
      <div style={{ marginBottom: 16, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2 style={{ color: "#fff", fontSize: 18, fontWeight: 700, margin: 0 }}>Recent Orders</h2>
        <span style={{ color: "#555", fontSize: 13 }}>{orders.length} total</span>
      </div>

      <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, overflow: "auto" }}>
        {recent.length === 0 ? (
          <div style={{ textAlign: "center", padding: 48, color: "#555" }}>No orders yet</div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 600 }}>
            <thead>
              <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                {["Order","Customer","Items","Amount","Status","Date"].map((h) => (
                  <th key={h} style={{ padding: "13px 18px", textAlign: "left", color: "#555", fontSize: 12, fontWeight: 600, whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recent.map((o) => (
                <tr key={o._id} style={{ borderBottom: "1px solid rgba(255,255,255,0.035)" }}>
                  <td style={{ padding: "14px 18px", fontFamily: "monospace", color: "#666", fontSize: 13 }}>
                    #{o._id.slice(-8).toUpperCase()}
                  </td>
                  <td style={{ padding: "14px 18px" }}>
                    <div style={{ color: "#ddd", fontWeight: 600, fontSize: 14 }}>{o.user?.name || "Guest"}</div>
                    <div style={{ color: "#666", fontSize: 12 }}>{o.user?.email || ""}</div>
                  </td>
                  <td style={{ padding: "14px 18px", color: "#888", fontSize: 14 }}>{o.orderItems?.length || 0}</td>
                  <td style={{ padding: "14px 18px", color: "#fff", fontWeight: 700, fontSize: 15 }}>₹{o.totalPrice?.toFixed(0)}</td>
                  <td style={{ padding: "14px 18px" }}>
                    <span style={{
                      background: (STATUS_COLOR[o.status] || "#666") + "22",
                      border: `1px solid ${(STATUS_COLOR[o.status] || "#666")}44`,
                      color: STATUS_COLOR[o.status] || "#aaa",
                      borderRadius: 20, padding: "3px 12px", fontSize: 12, fontWeight: 600, textTransform: "capitalize",
                    }}>{o.status}</span>
                  </td>
                  <td style={{ padding: "14px 18px", color: "#666", fontSize: 13, whiteSpace: "nowrap" }}>
                    {o.createdAt ? new Date(o.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
