import { useState, useEffect, useCallback } from "react";
import API from "../api";
import ProductCard from "../components/ui/ProductCard";

const CATEGORIES = ["Electronics", "Fashion", "Home", "Books", "Sports", "Beauty", "Food", "Toys"];

export default function ShopPage({ setPage }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [minP, setMinP] = useState("");
  const [maxP, setMaxP] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("keyword", search);
      if (category) params.set("category", category);
      if (minP) params.set("minPrice", minP);
      if (maxP) params.set("maxPrice", maxP);
      params.set("page", currentPage);
      params.set("limit", 12);
      const d = await API.products.getAll(`?${params}`);
      setProducts(d.products || []);
      setTotalPages(d.totalPages || 1);
      setTotal(d.total || 0);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [search, category, minP, maxP, currentPage]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const inputStyle = {
    background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)",
    color: "#fff", padding: "12px 16px", borderRadius: 10, fontSize: 14,
    fontFamily: "'DM Sans', sans-serif", outline: "none",
  };

  return (
    <div style={{ background: "#0a0a14", minHeight: "100vh", fontFamily: "'DM Sans', sans-serif", padding: "40px clamp(16px,4vw,60px)" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <h1 style={{ color: "#fff", fontSize: 36, fontWeight: 800, marginBottom: 8, fontFamily: "'Playfair Display', serif" }}>Our Products</h1>
        <p style={{ color: "#666", marginBottom: 40 }}>{total} products found</p>

        {/* Filters */}
        <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 16, padding: "24px", marginBottom: 40, display: "grid", gridTemplateColumns: "1fr auto auto auto auto", gap: 16, alignItems: "end" }}>
          <input value={search} onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }} placeholder="🔍 Search products..." style={inputStyle} />
          <select value={category} onChange={(e) => { setCategory(e.target.value); setCurrentPage(1); }} style={inputStyle}>
            <option value="">All Categories</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <input value={minP} onChange={(e) => setMinP(e.target.value)} placeholder="Min ₹" style={{ ...inputStyle, width: 90 }} />
          <input value={maxP} onChange={(e) => setMaxP(e.target.value)} placeholder="Max ₹" style={{ ...inputStyle, width: 90 }} />
          <button
            onClick={() => { setSearch(""); setCategory(""); setMinP(""); setMaxP(""); setCurrentPage(1); }}
            style={{ background: "rgba(233,69,96,0.15)", border: "1px solid rgba(233,69,96,0.3)", color: "#e94560", padding: "12px 20px", borderRadius: 10, cursor: "pointer", fontSize: 14, fontFamily: "'DM Sans', sans-serif" }}
          >
            Reset
          </button>
        </div>

        {loading ? (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px,1fr))", gap: 24 }}>
            {[...Array(12)].map((_, i) => <div key={i} style={{ height: 340, background: "rgba(255,255,255,0.04)", borderRadius: 16 }} />)}
          </div>
        ) : products.length === 0 ? (
          <div style={{ textAlign: "center", padding: "80px 0" }}>
            <div style={{ fontSize: 72, marginBottom: 20 }}>🔍</div>
            <h3 style={{ color: "#fff", fontSize: 22 }}>No products found</h3>
            <p style={{ color: "#666" }}>Try adjusting your filters</p>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 24 }}>
            {products.map((p) => <ProductCard key={p._id} product={p} setPage={setPage} />)}
          </div>
        )}

        {totalPages > 1 && (
          <div style={{ display: "flex", justifyContent: "center", gap: 10, marginTop: 48 }}>
            {[...Array(totalPages)].map((_, i) => (
              <button
                key={i} onClick={() => setCurrentPage(i + 1)}
                style={{
                  width: 40, height: 40, borderRadius: 10,
                  background: currentPage === i + 1 ? "linear-gradient(135deg,#e94560,#c23152)" : "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.1)", color: "#fff", cursor: "pointer",
                  fontSize: 14, fontWeight: 600, fontFamily: "'DM Sans', sans-serif",
                }}
              >
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}