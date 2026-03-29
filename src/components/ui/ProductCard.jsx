import { useState } from "react";
import { useAuth } from "../../context/AuthCtx";
import { useCart } from "../../context/CartCtx";
import Stars from "./Stars";

export default function ProductCard({ product, setPage }) {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [adding, setAdding] = useState(false);

  const handleAdd = async (e) => {
    e.stopPropagation();
    if (!user) { setPage("auth"); return; }
    setAdding(true);
    try { await addToCart(product._id); }
    catch { /* silent */ }
    finally { setAdding(false); }
  };

  return (
    <div
      onClick={() => setPage(`product:${product._id}`)}
      style={{
        background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)",
        borderRadius: 18, overflow: "hidden", cursor: "pointer",
        transition: "all 0.25s", position: "relative",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-6px)";
        e.currentTarget.style.borderColor = "rgba(233,69,96,0.4)";
        e.currentTarget.style.boxShadow = "0 20px 60px rgba(233,69,96,0.15)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "";
        e.currentTarget.style.borderColor = "rgba(255,255,255,0.07)";
        e.currentTarget.style.boxShadow = "";
      }}
    >
      <div
        style={{
          height: 200,
          background: "linear-gradient(135deg, rgba(233,69,96,0.08), rgba(74,144,226,0.08))",
          display: "flex", alignItems: "center", justifyContent: "center", position: "relative",
        }}
      >
        {product.images?.[0] ? (
          <img src={product.images[0]} alt={product.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <span style={{ fontSize: 56 }}>📦</span>
        )}
        {product.stock <= 5 && product.stock > 0 && (
          <div style={{ position: "absolute", top: 12, left: 12, background: "#e67e22", color: "#fff", fontSize: 11, fontWeight: 700, padding: "4px 10px", borderRadius: 20 }}>
            Only {product.stock} left!
          </div>
        )}
        {product.stock === 0 && (
          <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span style={{ color: "#fff", fontWeight: 700, fontSize: 14, background: "rgba(0,0,0,0.7)", padding: "8px 16px", borderRadius: 8 }}>Out of Stock</span>
          </div>
        )}
        {product.discountPrice > 0 && (
          <div style={{ position: "absolute", top: 12, right: 12, background: "#e94560", color: "#fff", fontSize: 11, fontWeight: 700, padding: "4px 10px", borderRadius: 20 }}>
            -{Math.round((1 - product.discountPrice / product.price) * 100)}%
          </div>
        )}
      </div>

      <div style={{ padding: "16px 20px 20px" }}>
        <div style={{ fontSize: 11, color: "#e94560", fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>
          {product.category}
        </div>
        <h3 style={{ color: "#fff", margin: "0 0 8px", fontSize: 15, fontWeight: 600, lineHeight: 1.4, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
          {product.name}
        </h3>
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 14 }}>
          <Stars rating={product.rating} />
          <span style={{ color: "#666", fontSize: 12 }}>({product.numReviews})</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <span style={{ color: "#fff", fontSize: 20, fontWeight: 800 }}>
              ₹{product.discountPrice || product.price}
            </span>
            {product.discountPrice > 0 && (
              <span style={{ color: "#666", fontSize: 13, textDecoration: "line-through", marginLeft: 8 }}>
                ₹{product.price}
              </span>
            )}
          </div>
          <button
            onClick={handleAdd}
            disabled={adding || product.stock === 0}
            style={{
              background: product.stock === 0 ? "rgba(255,255,255,0.06)" : "linear-gradient(135deg, #e94560, #c23152)",
              border: "none", color: "#fff", padding: "9px 16px", borderRadius: 10,
              fontSize: 13, fontWeight: 700, cursor: product.stock === 0 ? "not-allowed" : "pointer",
              opacity: adding ? 0.7 : 1, fontFamily: "'DM Sans', sans-serif",
            }}
          >
            {adding ? "..." : product.stock === 0 ? "Sold Out" : "+ Cart"}
          </button>
        </div>
      </div>
    </div>
  );
}