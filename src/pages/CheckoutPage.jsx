import { useState } from "react";
import API from "../api";
import { useCart } from "../context/CartCtx";

export default function CheckoutPage({ setPage, toast }) {
  const { cart, clearCart } = useCart();
  const [form, setForm] = useState({ street: "", city: "", state: "", zip: "", country: "India" });
  const [payMethod, setPayMethod] = useState("cod");
  const [loading, setLoading] = useState(false);

  const itemsTotal = cart.items?.reduce((s, i) => s + i.price * i.quantity, 0) || 0;
  const shipping = itemsTotal > 500 ? 0 : 50;
  const tax = +(itemsTotal * 0.18).toFixed(2);
  const total = +(itemsTotal + shipping + tax).toFixed(2);

  const handleOrder = async (e) => {
    e.preventDefault();
    if (!cart.items?.length) { toast("Cart is empty", "warning"); return; }
    setLoading(true);
    try {
      const orderItems = cart.items.map((i) => ({ product: i.product?._id || i.product, quantity: i.quantity }));
      const d = await API.orders.create({ orderItems, shippingAddress: form, paymentMethod: payMethod });
      await clearCart();
      toast("Order placed successfully! 🎉");
      setPage(`order:${d.order._id}`);
    } catch (err) {
      toast(err.message, "error");
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: 12, padding: "14px 16px", color: "#fff", fontSize: 14,
    fontFamily: "'DM Sans', sans-serif", outline: "none",
  };

  return (
    <div style={{ background: "#0a0a14", minHeight: "100vh", padding: "40px clamp(16px,4vw,60px)", fontFamily: "'DM Sans', sans-serif" }}>
      <div style={{ maxWidth: 1000, margin: "0 auto" }}>
        <button onClick={() => setPage("shop")} style={{ background: "none", border: "none", color: "#aaa", cursor: "pointer", fontSize: 14, marginBottom: 32, fontFamily: "'DM Sans', sans-serif" }}>
          ← Continue Shopping
        </button>
        <h1 style={{ color: "#fff", fontSize: 36, fontWeight: 800, marginBottom: 40, fontFamily: "'Playfair Display', serif" }}>Checkout</h1>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 380px", gap: 40 }}>
          <form onSubmit={handleOrder}>
            {/* Shipping */}
            <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 20, padding: 32, marginBottom: 24 }}>
              <h2 style={{ color: "#fff", fontSize: 20, fontWeight: 700, marginBottom: 24 }}>📍 Shipping Address</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {["street", "city", "state", "zip", "country"].map((f) => (
                  <input
                    key={f} value={form[f]}
                    onChange={(e) => setForm((p) => ({ ...p, [f]: e.target.value }))}
                    placeholder={f.charAt(0).toUpperCase() + f.slice(1)}
                    required style={inputStyle}
                  />
                ))}
              </div>
            </div>

            {/* Payment */}
            <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 20, padding: 32, marginBottom: 24 }}>
              <h2 style={{ color: "#fff", fontSize: 20, fontWeight: 700, marginBottom: 24 }}>💳 Payment Method</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {[["cod", "💵", "Cash on Delivery"], ["card", "💳", "Credit/Debit Card"], ["paypal", "🅿️", "PayPal"]].map(([val, icon, label]) => (
                  <label key={val} style={{ display: "flex", alignItems: "center", gap: 14, padding: "16px 20px", borderRadius: 12, cursor: "pointer", border: `1px solid ${payMethod === val ? "#e94560" : "rgba(255,255,255,0.08)"}`, background: payMethod === val ? "rgba(233,69,96,0.08)" : "rgba(255,255,255,0.02)", transition: "all 0.2s" }}>
                    <input type="radio" value={val} checked={payMethod === val} onChange={() => setPayMethod(val)} style={{ accentColor: "#e94560" }} />
                    <span style={{ fontSize: 20 }}>{icon}</span>
                    <span style={{ color: payMethod === val ? "#fff" : "#aaa", fontWeight: 500, fontSize: 15 }}>{label}</span>
                  </label>
                ))}
              </div>
            </div>

            <button type="submit" disabled={loading} style={{ width: "100%", background: "linear-gradient(135deg, #e94560, #c23152)", border: "none", color: "#fff", padding: "18px", borderRadius: 14, fontSize: 17, fontWeight: 700, cursor: "pointer", fontFamily: "'DM Sans', sans-serif", opacity: loading ? 0.7 : 1, boxShadow: "0 8px 32px rgba(233,69,96,0.3)" }}>
              {loading ? "Placing Order..." : `Place Order · ₹${total}`}
            </button>
          </form>

          {/* Order Summary */}
          <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 20, padding: 28, height: "fit-content", position: "sticky", top: 90 }}>
            <h3 style={{ color: "#fff", fontSize: 18, fontWeight: 700, marginBottom: 24 }}>Order Summary</h3>
            {cart.items?.map((item, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}>
                <span style={{ color: "#aaa", fontSize: 14, maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.product?.name} × {item.quantity}</span>
                <span style={{ color: "#fff", fontSize: 14, fontWeight: 600 }}>₹{(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
            <hr style={{ border: "none", borderTop: "1px solid rgba(255,255,255,0.08)", margin: "20px 0" }} />
            {[["Subtotal", `₹${itemsTotal.toFixed(2)}`], ["Shipping", shipping === 0 ? "FREE" : `₹${shipping}`], ["Tax (18%)", `₹${tax}`]].map(([l, v]) => (
              <div key={l} style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                <span style={{ color: "#888", fontSize: 14 }}>{l}</span>
                <span style={{ color: v === "FREE" ? "#27ae60" : "#ccc", fontSize: 14, fontWeight: 500 }}>{v}</span>
              </div>
            ))}
            <hr style={{ border: "none", borderTop: "1px solid rgba(255,255,255,0.08)", margin: "16px 0" }} />
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "#fff", fontSize: 16, fontWeight: 700 }}>Total</span>
              <span style={{ color: "#e94560", fontSize: 22, fontWeight: 800 }}>₹{total}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}