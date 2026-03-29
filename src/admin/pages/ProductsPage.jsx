import { useState } from "react";
import adminAPI from "../api";

const CATEGORIES = ["Electronics", "Fashion", "Home", "Books", "Sports", "Beauty", "Food", "Toys"];

const EMPTY = { name: "", description: "", price: "", discountPrice: "", category: "", brand: "", stock: "", images: "" };

const INP_STYLE = {
  width: "100%", background: "rgba(255,255,255,0.06)",
  border: "1px solid rgba(255,255,255,0.12)", borderRadius: 10,
  padding: "11px 14px", color: "#fff", fontSize: 14,
  fontFamily: "'DM Sans', sans-serif", outline: "none", boxSizing: "border-box",
};

/* ── Product Form Modal ─────────────────────────────────── */
function ProductModal({ product, toast, onClose, onSaved }) {
  const existingCat = product?.category || "";
  const isPreset    = CATEGORIES.includes(existingCat);

  const [form, setForm] = useState(
    product
      ? { name: product.name, description: product.description, price: product.price,
          discountPrice: product.discountPrice || "", category: product.category,
          brand: product.brand || "", stock: product.stock, images: product.images?.[0] || "" }
      : EMPTY
  );
  const [isCustomCat, setIsCustomCat] = useState(!!existingCat && !isPreset);
  const [saving, setSaving] = useState(false);

  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      price:         Number(form.price),
      discountPrice: form.discountPrice ? Number(form.discountPrice) : 0,
      stock:         Number(form.stock),
      images:        form.images ? [form.images] : [],
    };
    try {
      if (product) { await adminAPI.products.update(product._id, payload); toast("Product updated"); }
      else          { await adminAPI.products.create(payload); toast("Product created"); }
      onSaved();
    } catch (err) {
      toast(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", backdropFilter: "blur(4px)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div style={{ background: "#0f0f1a", border: "1px solid rgba(233,69,96,0.3)", borderRadius: 22, padding: 36, width: "100%", maxWidth: 620, maxHeight: "92vh", overflowY: "auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28 }}>
          <h2 style={{ color: "#fff", fontSize: 20, fontWeight: 700, margin: 0 }}>
            {product ? "Edit Product" : "Add New Product"}
          </h2>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "#555", fontSize: 26, cursor: "pointer", lineHeight: 1, padding: 0 }}>×</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            {/* Product Name */}
            {[
              ["name",          "Product Name",   "text",   true],
              ["brand",         "Brand",          "text",   false],
              ["price",         "Price (₹)",      "number", true],
              ["discountPrice", "Discount Price", "number", false],
              ["stock",         "Stock Quantity", "number", true],
            ].map(([k, label, type, req]) => (
              <div key={k} style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                <label style={{ color: "#888", fontSize: 12, fontWeight: 600 }}>
                  {label.toUpperCase()}{req ? " *" : ""}
                </label>
                <input
                  type={type} value={form[k]} onChange={set(k)}
                  placeholder={label} required={req}
                  min={type === "number" ? 0 : undefined}
                  step={type === "number" ? "any" : undefined}
                  style={INP_STYLE}
                />
              </div>
            ))}

            {/* Category — dropdown + Others free-text */}
            <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
              <label style={{ color: "#888", fontSize: 12, fontWeight: 600 }}>CATEGORY *</label>
              <select
                value={isCustomCat ? "Others" : form.category}
                onChange={(e) => {
                  if (e.target.value === "Others") {
                    setIsCustomCat(true);
                    setForm((p) => ({ ...p, category: "" }));
                  } else {
                    setIsCustomCat(false);
                    setForm((p) => ({ ...p, category: e.target.value }));
                  }
                }}
                style={{ ...INP_STYLE, cursor: "pointer" }}
              >
                <option value="" disabled>Select category…</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c} style={{ background: "#1a1a2e" }}>{c}</option>
                ))}
                <option value="Others" style={{ background: "#1a1a2e" }}>Others (custom)</option>
              </select>

              {isCustomCat && (
                <input
                  value={form.category}
                  onChange={set("category")}
                  placeholder="Enter custom category…"
                  required
                  autoFocus
                  style={{ ...INP_STYLE, marginTop: 6 }}
                />
              )}
            </div>

            {/* image url — full width */}
            <div style={{ gridColumn: "1 / -1", display: "flex", flexDirection: "column", gap: 7 }}>
              <label style={{ color: "#888", fontSize: 12, fontWeight: 600 }}>IMAGE URL</label>
              <input value={form.images} onChange={set("images")} placeholder="https://…" style={INP_STYLE} />
              {form.images && (
                <img
                  src={form.images} alt="preview"
                  style={{ height: 90, width: 90, objectFit: "cover", borderRadius: 12, marginTop: 6, border: "1px solid rgba(255,255,255,0.1)" }}
                  onError={(e) => { e.target.style.display = "none"; }}
                />
              )}
            </div>

            {/* description — full width */}
            <div style={{ gridColumn: "1 / -1", display: "flex", flexDirection: "column", gap: 7 }}>
              <label style={{ color: "#888", fontSize: 12, fontWeight: 600 }}>DESCRIPTION *</label>
              <textarea
                value={form.description} onChange={set("description")}
                placeholder="Describe the product…" required
                style={{ ...INP_STYLE, minHeight: 100, resize: "vertical" }}
              />
            </div>
          </div>

          <div style={{ display: "flex", gap: 12, marginTop: 28 }}>
            <button type="submit" disabled={saving} style={{
              flex: 1, background: saving ? "#333" : "linear-gradient(135deg,#e94560,#c23152)",
              border: "none", color: "#fff", padding: "14px",
              borderRadius: 10, cursor: saving ? "not-allowed" : "pointer",
              fontSize: 15, fontWeight: 700, fontFamily: "'DM Sans', sans-serif",
            }}>
              {saving ? "Saving…" : product ? "Update Product" : "Create Product"}
            </button>
            <button type="button" onClick={onClose} style={{
              background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)",
              color: "#aaa", padding: "14px 22px", borderRadius: 10,
              cursor: "pointer", fontSize: 14, fontFamily: "'DM Sans', sans-serif",
            }}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ── Products Page ──────────────────────────────────────── */
export default function ProductsPage({ products, onRefresh, toast }) {
  const [search, setSearch]   = useState("");
  const [catFilter, setCat]   = useState("all");
  const [modal, setModal]     = useState(undefined); // undefined=closed null=new obj=edit

  const categories = ["all", ...new Set(products.map((p) => p.category).filter(Boolean))];

  const filtered = products.filter((p) => {
    const matchSearch = !search ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.brand?.toLowerCase().includes(search.toLowerCase());
    const matchCat = catFilter === "all" || p.category === catFilter;
    return matchSearch && matchCat;
  });

  const handleDelete = async (p) => {
    if (!window.confirm(`Delete "${p.name}"?`)) return;
    try { await adminAPI.products.delete(p._id); toast("Product deleted"); onRefresh(); }
    catch (err) { toast(err.message, "error"); }
  };

  return (
    <div>
      {modal !== undefined && (
        <ProductModal
          product={modal}
          toast={toast}
          onClose={() => setModal(undefined)}
          onSaved={() => { setModal(undefined); onRefresh(); }}
        />
      )}

      {/* header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28, flexWrap: "wrap", gap: 14 }}>
        <div>
          <h1 style={{ color: "#fff", fontSize: 28, fontWeight: 800, margin: 0, fontFamily: "'Playfair Display', serif" }}>Products</h1>
          <p style={{ color: "#555", fontSize: 14, marginTop: 6 }}>{products.length} products in your store</p>
        </div>
        <button onClick={() => setModal(null)} style={{
          background: "linear-gradient(135deg,#e94560,#c23152)", border: "none",
          color: "#fff", padding: "12px 26px", borderRadius: 10, cursor: "pointer",
          fontSize: 14, fontWeight: 700, fontFamily: "'DM Sans', sans-serif",
        }}>+ Add Product</button>
      </div>

      {/* filters */}
      <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap", alignItems: "center" }}>
        <div style={{ position: "relative" }}>
          <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", fontSize: 15, pointerEvents: "none" }}>🔍</span>
          <input value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products…"
            style={{
              background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: 10, padding: "10px 14px 10px 36px", color: "#fff",
              fontSize: 14, fontFamily: "'DM Sans', sans-serif", outline: "none", width: 240,
            }} />
        </div>
        <select value={catFilter} onChange={(e) => setCat(e.target.value)} style={{
          background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
          borderRadius: 10, padding: "10px 14px", color: "#ccc",
          fontSize: 14, fontFamily: "'DM Sans', sans-serif", outline: "none", cursor: "pointer",
        }}>
          {categories.map((c) => (
            <option key={c} value={c} style={{ background: "#1a1a2e" }}>
              {c === "all" ? "All Categories" : c}
            </option>
          ))}
        </select>
      </div>

      {/* table */}
      <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, overflow: "auto" }}>
        {filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: 56, color: "#555" }}>
            <div style={{ fontSize: 36, marginBottom: 12 }}>📦</div>
            <div>{search || catFilter !== "all" ? "No products match your filters" : "No products yet — add one!"}</div>
          </div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 700 }}>
            <thead>
              <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
                {["Product","Category","Stock","Price","Discount","Actions"].map((h) => (
                  <th key={h} style={{ padding: "14px 18px", textAlign: "left", color: "#555", fontSize: 12, fontWeight: 600, whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p._id}
                  style={{ borderBottom: "1px solid rgba(255,255,255,0.04)", transition: "background 0.12s" }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.028)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
                >
                  {/* product */}
                  <td style={{ padding: "14px 18px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                      <div style={{ width: 50, height: 50, borderRadius: 10, background: "rgba(233,69,96,0.08)", overflow: "hidden", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>
                        {p.images?.[0]
                          ? <img src={p.images[0]} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} onError={(e) => { e.target.style.display = "none"; }} />
                          : "📦"}
                      </div>
                      <div>
                        <div style={{ color: "#fff", fontWeight: 600, fontSize: 14 }}>{p.name}</div>
                        {p.brand && <div style={{ color: "#666", fontSize: 12, marginTop: 2 }}>{p.brand}</div>}
                      </div>
                    </div>
                  </td>

                  {/* category */}
                  <td style={{ padding: "14px 18px" }}>
                    <span style={{ background: "rgba(74,144,226,0.15)", border: "1px solid rgba(74,144,226,0.3)", color: "#4a90e2", borderRadius: 20, padding: "3px 10px", fontSize: 12, fontWeight: 600 }}>
                      {p.category}
                    </span>
                  </td>

                  {/* stock */}
                  <td style={{ padding: "14px 18px" }}>
                    <span style={{
                      color: p.stock === 0 ? "#e74c3c" : p.stock < 5 ? "#e67e22" : p.stock < 15 ? "#f0c040" : "#27ae60",
                      fontWeight: 700, fontSize: 15,
                    }}>
                      {p.stock === 0 ? "Out" : p.stock}
                    </span>
                    {p.stock > 0 && p.stock < 5 && (
                      <div style={{ color: "#e74c3c", fontSize: 11 }}>Low stock!</div>
                    )}
                  </td>

                  {/* price */}
                  <td style={{ padding: "14px 18px", color: "#fff", fontWeight: 700, fontSize: 15 }}>₹{p.price}</td>

                  {/* discount */}
                  <td style={{ padding: "14px 18px" }}>
                    {p.discountPrice > 0
                      ? <span style={{ color: "#27ae60", fontWeight: 700 }}>₹{p.discountPrice}</span>
                      : <span style={{ color: "#444" }}>—</span>}
                  </td>

                  {/* actions */}
                  <td style={{ padding: "14px 18px" }}>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button onClick={() => setModal(p)} style={{
                        background: "rgba(74,144,226,0.15)", border: "1px solid rgba(74,144,226,0.35)",
                        color: "#4a90e2", padding: "7px 14px", borderRadius: 8,
                        cursor: "pointer", fontSize: 13, fontFamily: "'DM Sans', sans-serif",
                      }}>Edit</button>
                      <button onClick={() => handleDelete(p)} style={{
                        background: "rgba(231,76,60,0.1)", border: "1px solid rgba(231,76,60,0.3)",
                        color: "#e74c3c", padding: "7px 14px", borderRadius: 8,
                        cursor: "pointer", fontSize: 13, fontFamily: "'DM Sans', sans-serif",
                      }}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div style={{ color: "#555", fontSize: 13, marginTop: 12 }}>
        Showing {filtered.length} of {products.length} products
      </div>
    </div>
  );
}
