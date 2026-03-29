import { useState, useEffect } from "react";
import API from "../api";
import { useAuth } from "../context/AuthCtx";
import { useCart } from "../context/CartCtx";
import Stars from "../components/ui/Stars";

export default function ProductDetailPage({ productId, setPage, toast }) {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [reviewText, setReviewText] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [submitting, setSubmitting] = useState(false);
  const { addToCart } = useCart();
  const { user } = useAuth();

  useEffect(() => {
    setLoading(true);
    API.products.getById(productId)
      .then((d) => setProduct(d.product))
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [productId]);

  const handleAdd = async () => {
    if (!user) { setPage("auth"); return; }
    try { await addToCart(product._id, qty); toast("Added to cart! 🛒"); }
    catch (e) { toast(e.message, "error"); }
  };

  const handleReview = async () => {
    if (!user) { setPage("auth"); return; }
    setSubmitting(true);
    try {
      await API.products.addReview(product._id, { rating: reviewRating, comment: reviewText });
      toast("Review submitted!");
      setReviewText("");
      const d = await API.products.getById(productId);
      setProduct(d.product);
    } catch (e) { toast(e.message, "error"); }
    finally { setSubmitting(false); }
  };

  if (loading) return (
    <div style={{ background: "#0a0a14", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ color: "#e94560", fontSize: 18 }}>Loading...</div>
    </div>
  );

  if (!product) return (
    <div style={{ background: "#0a0a14", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 16 }}>
      <div style={{ fontSize: 64 }}>😕</div>
      <div style={{ color: "#fff", fontSize: 20 }}>Product not found</div>
      <button onClick={() => setPage("shop")} style={{ background: "#e94560", border: "none", color: "#fff", padding: "12px 24px", borderRadius: 10, cursor: "pointer", fontFamily: "'DM Sans', sans-serif" }}>Back to Shop</button>
    </div>
  );

  return (
    <div style={{ background: "#0a0a14", minHeight: "100vh", padding: "40px clamp(16px,4vw,60px)", fontFamily: "'DM Sans', sans-serif" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <button onClick={() => setPage("shop")} style={{ background: "none", border: "none", color: "#aaa", cursor: "pointer", fontSize: 14, marginBottom: 32, display: "flex", alignItems: "center", gap: 8, fontFamily: "'DM Sans', sans-serif" }}>
          ← Back to Shop
        </button>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 60, marginBottom: 80 }}>
          {/* Image */}
          <div style={{ background: "linear-gradient(135deg, rgba(233,69,96,0.08), rgba(74,144,226,0.08))", borderRadius: 24, overflow: "hidden", aspectRatio: "1", display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid rgba(255,255,255,0.06)" }}>
            {product.images?.[0]
              ? <img src={product.images[0]} alt={product.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              : <span style={{ fontSize: 100 }}>📦</span>}
          </div>

          {/* Info */}
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "center" }}>
            <div style={{ fontSize: 12, color: "#e94560", fontWeight: 700, textTransform: "uppercase", letterSpacing: 2, marginBottom: 12 }}>{product.category}</div>
            <h1 style={{ color: "#fff", fontSize: "clamp(24px,3vw,40px)", fontWeight: 800, margin: "0 0 16px", lineHeight: 1.2, fontFamily: "'Playfair Display', serif" }}>{product.name}</h1>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
              <Stars rating={product.rating} size={18} />
              <span style={{ color: "#888", fontSize: 14 }}>{product.numReviews} reviews</span>
            </div>
            <div style={{ marginBottom: 24 }}>
              <span style={{ fontSize: 42, fontWeight: 900, color: "#fff" }}>₹{product.discountPrice || product.price}</span>
              {product.discountPrice > 0 && (
                <>
                  <span style={{ color: "#666", fontSize: 18, textDecoration: "line-through", marginLeft: 14 }}>₹{product.price}</span>
                  <span style={{ background: "#e94560", color: "#fff", fontSize: 13, fontWeight: 700, padding: "4px 12px", borderRadius: 20, marginLeft: 12 }}>
                    Save {Math.round((1 - product.discountPrice / product.price) * 100)}%
                  </span>
                </>
              )}
            </div>
            <p style={{ color: "#888", lineHeight: 1.8, marginBottom: 32, fontSize: 15 }}>{product.description}</p>
            <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 24, flexWrap: "wrap" }}>
              {[{ icon: "🏷️", label: `Brand: ${product.brand || "Generic"}` }, { icon: "📦", label: `Stock: ${product.stock}` }].map((item) => (
                <span key={item.label} style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", color: "#aaa", padding: "8px 14px", borderRadius: 10, fontSize: 13 }}>
                  {item.icon} {item.label}
                </span>
              ))}
            </div>
            {product.stock > 0 && (
              <div style={{ display: "flex", gap: 16, alignItems: "center", marginBottom: 28 }}>
                <div style={{ display: "flex", alignItems: "center", background: "rgba(255,255,255,0.06)", borderRadius: 12, overflow: "hidden", border: "1px solid rgba(255,255,255,0.1)" }}>
                  <button onClick={() => setQty((q) => Math.max(1, q - 1))} style={{ width: 44, height: 44, background: "none", border: "none", color: "#fff", cursor: "pointer", fontSize: 20 }}>-</button>
                  <span style={{ width: 44, textAlign: "center", color: "#fff", fontWeight: 700, fontSize: 16 }}>{qty}</span>
                  <button onClick={() => setQty((q) => Math.min(product.stock, q + 1))} style={{ width: 44, height: 44, background: "none", border: "none", color: "#fff", cursor: "pointer", fontSize: 20 }}>+</button>
                </div>
              </div>
            )}
            <button
              onClick={handleAdd} disabled={product.stock === 0}
              style={{ background: product.stock === 0 ? "rgba(255,255,255,0.06)" : "linear-gradient(135deg, #e94560, #c23152)", border: "none", color: "#fff", padding: "18px 40px", borderRadius: 14, fontSize: 17, fontWeight: 700, cursor: product.stock === 0 ? "not-allowed" : "pointer", fontFamily: "'DM Sans', sans-serif", boxShadow: product.stock > 0 ? "0 8px 32px rgba(233,69,96,0.3)" : "none" }}
            >
              {product.stock === 0 ? "Out of Stock" : "Add to Cart 🛒"}
            </button>
          </div>
        </div>

        {/* Reviews */}
        <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 20, padding: 40 }}>
          <h2 style={{ color: "#fff", fontSize: 26, fontWeight: 700, marginBottom: 32, fontFamily: "'Playfair Display', serif" }}>Customer Reviews</h2>
          {product.reviews?.length === 0 && <p style={{ color: "#666" }}>No reviews yet. Be the first!</p>}
          {product.reviews?.map((r, i) => (
            <div key={i} style={{ borderBottom: "1px solid rgba(255,255,255,0.06)", paddingBottom: 24, marginBottom: 24 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ width: 38, height: 38, background: "linear-gradient(135deg,#e94560,#c23152)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: 14 }}>{r.name?.[0]}</div>
                  <span style={{ color: "#fff", fontWeight: 600 }}>{r.name}</span>
                </div>
                <Stars rating={r.rating} />
              </div>
              <p style={{ color: "#888", fontSize: 14, lineHeight: 1.7, marginLeft: 50 }}>{r.comment}</p>
            </div>
          ))}
          {user && (
            <div style={{ marginTop: 32 }}>
              <h3 style={{ color: "#fff", marginBottom: 20, fontSize: 18 }}>Write a Review</h3>
              <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
                {[1, 2, 3, 4, 5].map((s) => (
                  <button key={s} onClick={() => setReviewRating(s)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 28, filter: s <= reviewRating ? "none" : "grayscale(1)", transition: "all 0.15s" }}>★</button>
                ))}
              </div>
              <textarea value={reviewText} onChange={(e) => setReviewText(e.target.value)} placeholder="Share your thoughts..." style={{ width: "100%", minHeight: 100, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, padding: "14px 16px", color: "#fff", fontSize: 14, resize: "vertical", fontFamily: "'DM Sans', sans-serif", outline: "none", boxSizing: "border-box" }} />
              <button onClick={handleReview} disabled={!reviewText || submitting} style={{ background: "linear-gradient(135deg, #e94560, #c23152)", border: "none", color: "#fff", padding: "12px 28px", borderRadius: 10, marginTop: 14, fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: "'DM Sans', sans-serif", opacity: !reviewText || submitting ? 0.6 : 1 }}>
                Submit Review
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}