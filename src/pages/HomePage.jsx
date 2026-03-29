import { useState, useEffect } from "react";
import API from "../api";
import ProductCard from "../components/ui/ProductCard";

const CATEGORIES = [
  { icon: "💻", name: "Electronics", color: "#4a90e2" },
  { icon: "👗", name: "Fashion", color: "#e94560" },
  { icon: "🏠", name: "Home", color: "#27ae60" },
  { icon: "📚", name: "Books", color: "#f39c12" },
  { icon: "⚽", name: "Sports", color: "#9b59b6" },
  { icon: "💄", name: "Beauty", color: "#e91e8c" },
];

export default function HomePage({ setPage }) {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.products
      .getAll("?limit=4")
      .then((d) => setFeatured(d.products || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif" }}>
      {/* Hero */}
      <div
        style={{
          minHeight: "92vh",
          background: "linear-gradient(135deg, #0a0a14 0%, #1a0a1a 50%, #0a0a14 100%)",
          display: "flex", alignItems: "center", justifyContent: "center",
          textAlign: "center", padding: "80px 24px", position: "relative", overflow: "hidden",
        }}
      >
        <div style={{ position: "absolute", width: 600, height: 600, borderRadius: "50%", background: "radial-gradient(circle, rgba(233,69,96,0.15) 0%, transparent 70%)", top: "50%", left: "50%", transform: "translate(-50%, -50%)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", width: 300, height: 300, borderRadius: "50%", background: "radial-gradient(circle, rgba(74,144,226,0.1) 0%, transparent 70%)", top: "20%", right: "15%", pointerEvents: "none" }} />
        <div style={{ position: "relative", zIndex: 1, maxWidth: 800 }}>
          <div style={{ display: "inline-block", background: "rgba(233,69,96,0.12)", border: "1px solid rgba(233,69,96,0.3)", color: "#e94560", padding: "8px 20px", borderRadius: 100, fontSize: 13, fontWeight: 600, marginBottom: 28, letterSpacing: 1 }}>
            🔥 NEW ARRIVALS EVERY WEEK
          </div>
          <h1 style={{ fontSize: "clamp(44px, 8vw, 88px)", fontWeight: 900, color: "#fff", margin: "0 0 24px", lineHeight: 1.05, fontFamily: "'Playfair Display', serif", letterSpacing: "-2px" }}>
            Shop The{" "}
            <span style={{ background: "linear-gradient(135deg, #e94560, #ff8fa3)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              Future
            </span>
            <br />Of Retail.
          </h1>
          <p style={{ fontSize: 18, color: "#888", lineHeight: 1.7, maxWidth: 540, margin: "0 auto 40px" }}>
            Discover thousands of curated products. Free shipping over ₹500. Premium quality guaranteed.
          </p>
          <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
            <button onClick={() => setPage("shop")} style={{ background: "linear-gradient(135deg, #e94560, #c23152)", border: "none", color: "#fff", padding: "18px 40px", borderRadius: 14, fontSize: 16, fontWeight: 700, cursor: "pointer", fontFamily: "'DM Sans', sans-serif", boxShadow: "0 8px 32px rgba(233,69,96,0.4)" }}>
              Explore Shop →
            </button>
            <button onClick={() => setPage("shop")} style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.15)", color: "#fff", padding: "18px 40px", borderRadius: 14, fontSize: 16, fontWeight: 600, cursor: "pointer", fontFamily: "'DM Sans', sans-serif" }}>
              View Deals
            </button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div style={{ background: "#0d0d1a", padding: "40px clamp(16px,4vw,60px)" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 24 }}>
          {[["10K+", "Products"], ["50K+", "Happy Customers"], ["Free", "Shipping >₹500"], ["24/7", "Support"]].map(([val, label]) => (
            <div key={label} style={{ textAlign: "center", padding: "28px 20px", background: "rgba(255,255,255,0.03)", borderRadius: 16, border: "1px solid rgba(255,255,255,0.06)" }}>
              <div style={{ fontSize: 36, fontWeight: 800, color: "#e94560", fontFamily: "'Playfair Display', serif" }}>{val}</div>
              <div style={{ fontSize: 14, color: "#666", marginTop: 6 }}>{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Categories */}
      <div style={{ background: "#0a0a14", padding: "80px clamp(16px,4vw,60px)" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <h2 style={{ color: "#fff", fontSize: "clamp(28px,4vw,44px)", fontWeight: 800, marginBottom: 8, fontFamily: "'Playfair Display', serif" }}>Shop by Category</h2>
          <p style={{ color: "#666", marginBottom: 48, fontSize: 16 }}>Find exactly what you're looking for</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 16 }}>
            {CATEGORIES.map((c) => (
              <div
                key={c.name} onClick={() => setPage("shop")}
                style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 16, padding: "32px 20px", textAlign: "center", cursor: "pointer", transition: "all 0.25s" }}
                onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-6px)"; e.currentTarget.style.borderColor = c.color + "55"; e.currentTarget.style.background = c.color + "11"; }}
                onMouseLeave={(e) => { e.currentTarget.style.transform = ""; e.currentTarget.style.borderColor = "rgba(255,255,255,0.07)"; e.currentTarget.style.background = "rgba(255,255,255,0.03)"; }}
              >
                <div style={{ fontSize: 40, marginBottom: 12 }}>{c.icon}</div>
                <div style={{ color: "#ccc", fontSize: 14, fontWeight: 600 }}>{c.name}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Featured Products */}
      <div style={{ background: "#0d0d1a", padding: "80px clamp(16px,4vw,60px)" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 48, flexWrap: "wrap", gap: 16 }}>
            <div>
              <h2 style={{ color: "#fff", fontSize: "clamp(28px,4vw,44px)", fontWeight: 800, margin: "0 0 8px", fontFamily: "'Playfair Display', serif" }}>Latest Products</h2>
              <p style={{ color: "#666", fontSize: 16, margin: 0 }}>Fresh drops from our store</p>
            </div>
            <button onClick={() => setPage("shop")} style={{ background: "transparent", border: "1px solid rgba(233,69,96,0.4)", color: "#e94560", padding: "10px 24px", borderRadius: 10, cursor: "pointer", fontSize: 14, fontWeight: 600, fontFamily: "'DM Sans', sans-serif" }}>
              View All →
            </button>
          </div>
          {loading ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px,1fr))", gap: 24 }}>
              {[1, 2, 3, 4].map((i) => (
                <div key={i} style={{ height: 340, background: "rgba(255,255,255,0.04)", borderRadius: 16, animation: "pulse 1.5s infinite" }} />
              ))}
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 24 }}>
              {featured.map((p) => <ProductCard key={p._id} product={p} setPage={setPage} />)}
            </div>
          )}
        </div>
      </div>

      {/* CTA */}
      <div style={{ background: "linear-gradient(135deg, #e94560, #c23152)", padding: "80px clamp(16px,4vw,60px)", textAlign: "center" }}>
        <h2 style={{ color: "#fff", fontSize: "clamp(28px,5vw,52px)", fontWeight: 900, margin: "0 0 16px", fontFamily: "'Playfair Display', serif" }}>Ready to Start Shopping?</h2>
        <p style={{ color: "rgba(255,255,255,0.8)", fontSize: 18, marginBottom: 36 }}>Join 50,000+ satisfied customers today</p>
        <button onClick={() => setPage("shop")} style={{ background: "#fff", border: "none", color: "#e94560", padding: "18px 48px", borderRadius: 14, fontSize: 17, fontWeight: 800, cursor: "pointer", fontFamily: "'DM Sans', sans-serif" }}>
          Shop Now
        </button>
      </div>

      {/* Footer */}
      <footer style={{ background: "#070710", padding: "40px clamp(16px,4vw,60px)", textAlign: "center" }}>
        <div style={{ color: "#e94560", fontSize: 20, fontWeight: 800, fontFamily: "'Playfair Display', serif", marginBottom: 8 }}>NovaShop</div>
        <p style={{ color: "#444", fontSize: 14 }}>© 2025 NovaShop. All rights reserved.</p>
      </footer>
    </div>
  );
}