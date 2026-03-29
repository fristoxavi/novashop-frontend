import { useAuth } from "../../context/AuthCtx";
import { useCart } from "../../context/CartCtx";

export default function CartDrawer({ open, onClose, setPage, toast }) {
  const { cart, updateItem, removeItem, clearCart } = useCart();
  const { user } = useAuth();

  const handleCheckout = () => {
    if (!user) {
      toast("Please sign in to checkout", "warning");
      setPage("auth");
      onClose();
      return;
    }
    if (!cart.items?.length) {
      toast("Your cart is empty", "warning");
      return;
    }
    setPage("checkout");
    onClose();
  };

  return (
    <>
      {open && (
        <div
          onClick={onClose}
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", zIndex: 1001 }}
        />
      )}
      <div
        style={{
          position: "fixed", top: 0, right: 0, height: "100vh",
          width: "min(420px, 95vw)", background: "#0f0f1a",
          borderLeft: "1px solid rgba(233,69,96,0.2)", zIndex: 1002,
          transform: open ? "translateX(0)" : "translateX(100%)",
          transition: "transform 0.35s cubic-bezier(.4,0,.2,1)",
          display: "flex", flexDirection: "column",
          fontFamily: "'DM Sans', sans-serif",
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: "24px", borderBottom: "1px solid rgba(255,255,255,0.08)",
            display: "flex", justifyContent: "space-between", alignItems: "center",
          }}
        >
          <h2 style={{ color: "#fff", margin: 0, fontSize: 22, fontWeight: 700 }}>
            Cart <span style={{ color: "#e94560" }}>({cart.items?.length || 0})</span>
          </h2>
          <button
            onClick={onClose}
            style={{
              background: "rgba(255,255,255,0.06)", border: "none", color: "#fff",
              cursor: "pointer", width: 36, height: 36, borderRadius: 8, fontSize: 18,
            }}
          >
            ×
          </button>
        </div>

        {/* Items */}
        <div style={{ flex: 1, overflowY: "auto", padding: "16px 24px" }}>
          {!cart.items?.length ? (
            <div style={{ textAlign: "center", padding: "60px 0", color: "#666" }}>
              <div style={{ fontSize: 64, marginBottom: 16 }}>🛒</div>
              <p style={{ fontSize: 16 }}>Your cart is empty</p>
            </div>
          ) : (
            cart.items.map((item) => (
              <div
                key={item._id || item.product?._id}
                style={{
                  display: "flex", gap: 14, padding: "16px 0",
                  borderBottom: "1px solid rgba(255,255,255,0.06)", alignItems: "flex-start",
                }}
              >
                <div
                  style={{
                    width: 64, height: 64, background: "rgba(233,69,96,0.1)",
                    borderRadius: 10, display: "flex", alignItems: "center",
                    justifyContent: "center", fontSize: 26, flexShrink: 0,
                  }}
                >
                  {item.product?.images?.[0] ? (
                    <img
                      src={item.product.images[0]} alt=""
                      style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: 10 }}
                    />
                  ) : "📦"}
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ color: "#fff", margin: "0 0 6px", fontSize: 14, fontWeight: 600, lineHeight: 1.3 }}>
                    {item.product?.name || "Product"}
                  </p>
                  <p style={{ color: "#e94560", margin: "0 0 10px", fontSize: 14, fontWeight: 700 }}>
                    ₹{item.price}
                  </p>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    {[-1, null, 1].map((delta, idx) =>
                      delta === null ? (
                        <span key="qty" style={{ color: "#fff", fontSize: 14, fontWeight: 600, minWidth: 20, textAlign: "center" }}>
                          {item.quantity}
                        </span>
                      ) : (
                        <button
                          key={idx}
                          onClick={() => updateItem(item.product?._id || item.product, item.quantity + delta)}
                          style={{
                            width: 28, height: 28, background: "rgba(255,255,255,0.08)",
                            border: "none", color: "#fff", cursor: "pointer", borderRadius: 6, fontSize: 16,
                          }}
                        >
                          {delta === -1 ? "-" : "+"}
                        </button>
                      )
                    )}
                  </div>
                </div>
                <button
                  onClick={() => removeItem(item.product?._id || item.product)}
                  style={{ background: "none", border: "none", color: "#666", cursor: "pointer", fontSize: 18, padding: 4 }}
                >
                  🗑
                </button>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {cart.items?.length > 0 && (
          <div style={{ padding: 24, borderTop: "1px solid rgba(255,255,255,0.08)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
              <span style={{ color: "#aaa", fontSize: 15 }}>Total</span>
              <span style={{ color: "#fff", fontSize: 22, fontWeight: 700 }}>
                ₹{cart.totalPrice?.toFixed(2)}
              </span>
            </div>
            <button
              onClick={handleCheckout}
              style={{
                width: "100%", background: "linear-gradient(135deg, #e94560, #c23152)",
                border: "none", color: "#fff", padding: "16px", borderRadius: 12,
                fontSize: 16, fontWeight: 700, cursor: "pointer", marginBottom: 10,
                fontFamily: "'DM Sans', sans-serif",
              }}
            >
              Proceed to Checkout →
            </button>
            <button
              onClick={() => { clearCart(); toast("Cart cleared"); }}
              style={{
                width: "100%", background: "transparent",
                border: "1px solid rgba(255,255,255,0.1)", color: "#aaa",
                padding: "12px", borderRadius: 12, fontSize: 14, cursor: "pointer",
                fontFamily: "'DM Sans', sans-serif",
              }}
            >
              Clear Cart
            </button>
          </div>
        )}
      </div>
    </>
  );
}