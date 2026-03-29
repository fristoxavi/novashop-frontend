import { useState, useEffect } from "react";
import API from "../api";

const STATUS_COLORS = {
  pending: "#e67e22",
  processing: "#3498db",
  shipped: "#9b59b6",
  delivered: "#27ae60",
  cancelled: "#e74c3c",
};
const STEPS = ["pending", "processing", "shipped", "delivered"];
const STEP_ICONS = ["📋", "⚙️", "🚚", "✅"];

export default function OrderDetailPage({ orderId, setPage }) {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.orders
      .getById(orderId)
      .then((d) => setOrder(d.order))
      .catch(() => setOrder(null))
      .finally(() => setLoading(false));
  }, [orderId]);

  if (loading)
    return (
      <div
        style={{
          background: "#0a0a14",
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#e94560",
        }}
      >
        Loading order...
      </div>
    );

  if (!order)
    return (
      <div
        style={{
          background: "#0a0a14",
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
          gap: 16,
        }}
      >
        <div style={{ color: "#fff", fontSize: 20 }}>Order not found</div>
        <button
          onClick={() => setPage("orders")}
          style={{
            background: "#e94560",
            border: "none",
            color: "#fff",
            padding: "12px 24px",
            borderRadius: 10,
            cursor: "pointer",
            fontFamily: "'DM Sans', sans-serif",
          }}
        >
          My Orders
        </button>
      </div>
    );

  const stepIndex = STEPS.indexOf(order.status);

  return (
    <div
      style={{
        background: "#0a0a14",
        minHeight: "100vh",
        padding: "40px clamp(16px,4vw,60px)",
        fontFamily: "'DM Sans', sans-serif",
      }}
    >
      <div style={{ maxWidth: 900, margin: "0 auto" }}>
        <button
          onClick={() => setPage("orders")}
          style={{
            background: "none",
            border: "none",
            color: "#aaa",
            cursor: "pointer",
            fontSize: 14,
            marginBottom: 32,
            fontFamily: "'DM Sans', sans-serif",
          }}
        >
          ← Back to Orders
        </button>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 40,
            flexWrap: "wrap",
            gap: 16,
          }}
        >
          <div>
            <h1
              style={{
                color: "#fff",
                fontSize: 30,
                fontWeight: 800,
                margin: "0 0 6px",
                fontFamily: "'Playfair Display', serif",
              }}
            >
              Order #{order._id.slice(-8).toUpperCase()}
            </h1>
            <p style={{ color: "#666", margin: 0 }}>
              Placed{" "}
              {new Date(order.createdAt).toLocaleDateString("en-IN", {
                dateStyle: "long",
              })}
            </p>
          </div>
          <div
            style={{
              background: (STATUS_COLORS[order.status] || "#666") + "22",
              color: STATUS_COLORS[order.status] || "#aaa",
              border: `1px solid ${STATUS_COLORS[order.status] || "#666"}44`,
              padding: "10px 22px",
              borderRadius: 20,
              fontSize: 15,
              fontWeight: 700,
            }}
          >
            {order.status?.charAt(0).toUpperCase() + order.status?.slice(1)}
          </div>
        </div>

        {/* Progress tracker */}
        {order.status !== "cancelled" && (
          <div
            style={{
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.07)",
              borderRadius: 20,
              padding: "32px",
              marginBottom: 32,
            }}
          >
            <h3
              style={{
                color: "#fff",
                marginBottom: 28,
                fontSize: 17,
                fontWeight: 600,
              }}
            >
              Order Progress
            </h3>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                position: "relative",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: "50%",
                  left: 0,
                  right: 0,
                  height: 2,
                  background: "rgba(255,255,255,0.08)",
                  transform: "translateY(-50%)",
                  zIndex: 0,
                }}
              />
              {STEPS.map((s, i) => (
                <div
                  key={s}
                  style={{
                    flex: 1,
                    textAlign: "center",
                    position: "relative",
                    zIndex: 1,
                  }}
                >
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: "50%",
                      margin: "0 auto 10px",
                      background:
                        i <= stepIndex
                          ? "linear-gradient(135deg,#e94560,#c23152)"
                          : "rgba(255,255,255,0.08)",
                      border: `2px solid ${i <= stepIndex ? "#e94560" : "rgba(255,255,255,0.1)"}`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 16,
                    }}
                  >
                    {i < stepIndex ? "✓" : STEP_ICONS[i]}
                  </div>
                  <div
                    style={{
                      color: i <= stepIndex ? "#fff" : "#555",
                      fontSize: 12,
                      fontWeight: i <= stepIndex ? 700 : 400,
                      textTransform: "capitalize",
                    }}
                  >
                    {s}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div
          style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 28 }}
        >
          {/* Items */}
          <div
            style={{
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.07)",
              borderRadius: 20,
              padding: 28,
            }}
          >
            <h3
              style={{
                color: "#fff",
                fontSize: 18,
                fontWeight: 700,
                marginBottom: 24,
              }}
            >
              Order Items
            </h3>
            {order.orderItems?.map((item, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  gap: 14,
                  padding: "14px 0",
                  borderBottom: "1px solid rgba(255,255,255,0.06)",
                }}
              >
                <div
                  style={{
                    width: 54,
                    height: 54,
                    background: "rgba(233,69,96,0.1)",
                    borderRadius: 10,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 22,
                    flexShrink: 0,
                  }}
                >
                  📦
                </div>
                <div style={{ flex: 1 }}>
                  <p
                    style={{
                      color: "#fff",
                      margin: "0 0 4px",
                      fontSize: 15,
                      fontWeight: 600,
                    }}
                  >
                    {item.name}
                  </p>
                  <p style={{ color: "#888", margin: 0, fontSize: 13 }}>
                    Qty: {item.quantity} × ₹{item.price}
                  </p>
                </div>
                <span style={{ color: "#fff", fontWeight: 700 }}>
                  ₹{(item.price * item.quantity).toFixed(2)}
                </span>
              </div>
            ))}
          </div>

          {/* Summary + Address */}
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div
              style={{
                background: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.07)",
                borderRadius: 20,
                padding: 24,
              }}
            >
              <h3
                style={{
                  color: "#fff",
                  fontSize: 17,
                  fontWeight: 700,
                  marginBottom: 20,
                }}
              >
                💰 Payment Summary
              </h3>
              {[
                ["Items", `₹${order.itemsPrice}`],
                [
                  "Shipping",
                  order.shippingPrice === 0
                    ? "FREE"
                    : `₹${order.shippingPrice}`,
                ],
                ["Tax", `₹${order.taxPrice}`],
              ].map(([l, v]) => (
                <div
                  key={l}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: 12,
                  }}
                >
                  <span style={{ color: "#888", fontSize: 14 }}>{l}</span>
                  <span
                    style={{
                      color: v === "FREE" ? "#27ae60" : "#ccc",
                      fontSize: 14,
                      fontWeight: 500,
                    }}
                  >
                    {v}
                  </span>
                </div>
              ))}
              <hr
                style={{
                  border: "none",
                  borderTop: "1px solid rgba(255,255,255,0.08)",
                  margin: "14px 0",
                }}
              />
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "#fff", fontWeight: 700 }}>Total</span>
                <span
                  style={{ color: "#e94560", fontSize: 22, fontWeight: 800 }}
                >
                  ₹{order.totalPrice}
                </span>
              </div>
              <div
                style={{
                  marginTop: 16,
                  padding: "12px 16px",
                  background: order.isPaid
                    ? "rgba(39,174,96,0.1)"
                    : "rgba(230,126,34,0.1)",
                  borderRadius: 10,
                  textAlign: "center",
                  color: order.isPaid ? "#27ae60" : "#e67e22",
                  fontWeight: 600,
                  fontSize: 14,
                }}
              >
                {order.isPaid ? "✅ Payment Confirmed" : "⏳ Awaiting Payment"}
              </div>
            </div>

            <div
              style={{
                background: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.07)",
                borderRadius: 20,
                padding: 24,
              }}
            >
              <h3
                style={{
                  color: "#fff",
                  fontSize: 17,
                  fontWeight: 700,
                  marginBottom: 16,
                }}
              >
                📍 Delivery Address
              </h3>
              {order.shippingAddress &&
                Object.entries(order.shippingAddress).map(
                  ([k, v]) =>
                    v && (
                      <div
                        key={k}
                        style={{ color: "#888", fontSize: 14, marginBottom: 6 }}
                      >
                        <span
                          style={{
                            color: "#666",
                            fontSize: 12,
                            textTransform: "capitalize",
                          }}
                        >
                          {k}:{" "}
                        </span>
                        <span style={{ color: "#ccc" }}>{v}</span>
                      </div>
                    ),
                )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
