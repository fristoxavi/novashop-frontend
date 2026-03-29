import { useState, useEffect } from "react";
import API from "../api";

const STATUS_COLORS = { pending: "#e67e22", processing: "#3498db", shipped: "#9b59b6", delivered: "#27ae60", cancelled: "#e74c3c" };
const STATUS_ICONS  = { pending: "⏳", processing: "⚙️", shipped: "🚚", delivered: "✅", cancelled: "❌" };

export default function OrdersPage({ setPage }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.orders.getMy()
      .then((d) => setOrders(d.orders || []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ background: "#0a0a14", minHeight: "100vh", padding: "40px clamp(16px,4vw,60px)", fontFamily: "'DM Sans', sans-serif" }}>
      <div style={{ maxWidth: 900, margin: "0 auto" }}>
        <h1 style={{ color: "#fff", fontSize: 36, fontWeight: 800, marginBottom: 8, fontFamily: "'Playfair Display', serif" }}>My Orders</h1>
        <p style={{ color: "#666", marginBottom: 40 }}>Track and manage your orders</p>

        {loading ? (
          <div style={{ textAlign: "center", padding: 80, color: "#e94560" }}>Loading orders...</div>
        ) : orders.length === 0 ? (
          <div style={{ textAlign: "center", padding: "80px 0" }}>
            <div style={{ fontSize: 72, marginBottom: 20 }}>📦</div>
            <h3 style={{ color: "#fff", fontSize: 22, marginBottom: 12 }}>No orders yet</h3>
            <p style={{ color: "#666", marginBottom: 28 }}>Start shopping to see your orders here</p>
            <button onClick={() => setPage("shop")} style={{ background: "linear-gradient(135deg,#e94560,#c23152)", border: "none", color: "#fff", padding: "14px 32px", borderRadius: 12, cursor: "pointer", fontSize: 15, fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>
              Browse Products
            </button>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {orders.map((order) => (
              <div
                key={order._id} onClick={() => setPage(`order:${order._id}`)}
                style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 18, padding: "24px 28px", cursor: "pointer", transition: "all 0.2s" }}
                onMouseEnter={(e) => { e.currentTarget.style.borderColor = "rgba(233,69,96,0.4)"; e.currentTarget.style.transform = "translateY(-2px)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.07)"; e.currentTarget.style.transform = ""; }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 16 }}>
                  <div>
                    <div style={{ color: "#666", fontSize: 12, marginBottom: 6 }}>ORDER #{order._id.slice(-8).toUpperCase()}</div>
                    <div style={{ color: "#fff", fontSize: 16, fontWeight: 700, marginBottom: 8 }}>
                      {order.orderItems?.length} item{order.orderItems?.length !== 1 ? "s" : ""} · {order.paymentMethod?.toUpperCase()}
                    </div>
                    <div style={{ color: "#888", fontSize: 13 }}>
                      Placed {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ color: "#fff", fontSize: 22, fontWeight: 800 }}>₹{order.totalPrice}</div>
                      <div style={{ color: order.isPaid ? "#27ae60" : "#e67e22", fontSize: 12, marginTop: 4, fontWeight: 600 }}>
                        {order.isPaid ? "✓ Paid" : "⏳ Payment Pending"}
                      </div>
                    </div>
                    <div style={{ background: (STATUS_COLORS[order.status] || "#666") + "22", color: STATUS_COLORS[order.status] || "#aaa", border: `1px solid ${STATUS_COLORS[order.status] || "#666"}44`, padding: "8px 16px", borderRadius: 20, fontSize: 13, fontWeight: 700, display: "flex", alignItems: "center", gap: 6 }}>
                      {STATUS_ICONS[order.status]} {order.status?.charAt(0).toUpperCase() + order.status?.slice(1)}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}