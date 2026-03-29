import { useState, useEffect, useCallback } from "react";
import API from "@/api";

/* ─── constants ─────────────────────────────────────────── */
const STATUS_COLOR = {
  pending:    "#e67e22",
  processing: "#3498db",
  shipped:    "#9b59b6",
  delivered:  "#27ae60",
  cancelled:  "#e74c3c",
};
const STATUSES = ["pending", "processing", "shipped", "delivered", "cancelled"];
const EMPTY_FORM = {
  name: "", description: "", price: "", discountPrice: "",
  category: "", brand: "", stock: "", images: "",
};

/* ─── tiny shared primitives ────────────────────────────── */
const pill = (label, color) => (
  <span style={{
    background: color + "22", border: `1px solid ${color}44`,
    color, borderRadius: 20, padding: "3px 10px", fontSize: 12, fontWeight: 600,
    whiteSpace: "nowrap",
  }}>{label}</span>
);

function Avatar({ name, size = 36 }) {
  const colors = ["#e94560","#4a90e2","#27ae60","#9b59b6","#e67e22","#3498db"];
  const color = colors[(name?.charCodeAt(0) || 0) % colors.length];
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: color + "33", border: `2px solid ${color}66`,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * 0.38, fontWeight: 700, color, flexShrink: 0,
    }}>
      {name?.[0]?.toUpperCase() || "?"}
    </div>
  );
}

function Spinner() {
  return (
    <div style={{ display: "flex", justifyContent: "center", padding: 80 }}>
      <div style={{
        width: 40, height: 40, borderRadius: "50%",
        border: "3px solid rgba(233,69,96,0.2)",
        borderTopColor: "#e94560",
        animation: "spin 0.7s linear infinite",
      }} />
    </div>
  );
}

function EmptyState({ icon, text }) {
  return (
    <div style={{ textAlign: "center", padding: 60, color: "#555" }}>
      <div style={{ fontSize: 40, marginBottom: 12 }}>{icon}</div>
      <div style={{ fontSize: 15 }}>{text}</div>
    </div>
  );
}

/* ─── Product Modal ─────────────────────────────────────── */
function ProductModal({ product, onClose, onSaved, toast }) {
  const [form, setForm] = useState(
    product
      ? {
          name: product.name, description: product.description,
          price: product.price, discountPrice: product.discountPrice || "",
          category: product.category, brand: product.brand || "",
          stock: product.stock, images: product.images?.[0] || "",
        }
      : EMPTY_FORM
  );
  const [saving, setSaving] = useState(false);

  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      price: +form.price,
      discountPrice: form.discountPrice ? +form.discountPrice : 0,
      stock: +form.stock,
      images: form.images ? [form.images] : [],
    };
    try {
      if (product) { await API.products.update(product._id, payload); toast("Product updated"); }
      else          { await API.products.create(payload); toast("Product created"); }
      onSaved();
    } catch (err) { toast(err.message, "error"); }
    finally { setSaving(false); }
  };

  const inp = {
    background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: 10, padding: "11px 14px", color: "#fff", fontSize: 14,
    fontFamily: "'DM Sans', sans-serif", outline: "none", width: "100%",
  };

  return (
    <div
      style={{
        position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)",
        backdropFilter: "blur(4px)", zIndex: 2000,
        display: "flex", alignItems: "center", justifyContent: "center", padding: 20,
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div style={{
        background: "#0f0f1a", border: "1px solid rgba(233,69,96,0.25)",
        borderRadius: 20, padding: 32, width: "100%", maxWidth: 600,
        maxHeight: "90vh", overflowY: "auto",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <h2 style={{ color: "#fff", fontSize: 20, fontWeight: 700, margin: 0 }}>
            {product ? "Edit Product" : "New Product"}
          </h2>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "#666", fontSize: 24, cursor: "pointer", lineHeight: 1 }}>×</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            {[
              ["name",          "Product Name *", "text"],
              ["category",      "Category *",     "text"],
              ["brand",         "Brand",          "text"],
              ["price",         "Price (₹) *",    "number"],
              ["discountPrice", "Discount Price", "number"],
              ["stock",         "Stock *",        "number"],
            ].map(([k, label, type]) => (
              <div key={k} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <label style={{ color: "#888", fontSize: 12, fontWeight: 600 }}>{label}</label>
                <input
                  type={type} value={form[k]} onChange={set(k)}
                  placeholder={label} min={type === "number" ? 0 : undefined}
                  required={["name","category","price","stock"].includes(k)}
                  style={inp}
                />
              </div>
            ))}

            <div style={{ gridColumn: "1 / -1", display: "flex", flexDirection: "column", gap: 6 }}>
              <label style={{ color: "#888", fontSize: 12, fontWeight: 600 }}>Image URL</label>
              <input value={form.images} onChange={set("images")} placeholder="https://…" style={inp} />
              {form.images && (
                <img
                  src={form.images} alt="preview"
                  style={{ height: 80, width: 80, objectFit: "cover", borderRadius: 10, marginTop: 4, border: "1px solid rgba(255,255,255,0.1)" }}
                  onError={(e) => { e.target.style.display = "none"; }}
                />
              )}
            </div>

            <div style={{ gridColumn: "1 / -1", display: "flex", flexDirection: "column", gap: 6 }}>
              <label style={{ color: "#888", fontSize: 12, fontWeight: 600 }}>Description *</label>
              <textarea
                value={form.description} onChange={set("description")}
                placeholder="Product description…" required
                style={{ ...inp, minHeight: 90, resize: "vertical" }}
              />
            </div>
          </div>

          <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
            <button type="submit" disabled={saving} style={{
              flex: 1, background: saving ? "#444" : "linear-gradient(135deg,#e94560,#c23152)",
              border: "none", color: "#fff", padding: 13, borderRadius: 10,
              cursor: saving ? "not-allowed" : "pointer", fontSize: 14, fontWeight: 700,
              fontFamily: "'DM Sans', sans-serif",
            }}>
              {saving ? "Saving…" : product ? "Update Product" : "Create Product"}
            </button>
            <button type="button" onClick={onClose} style={{
              background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)",
              color: "#aaa", padding: "13px 20px", borderRadius: 10,
              cursor: "pointer", fontSize: 14, fontFamily: "'DM Sans', sans-serif",
            }}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ─── Overview Tab ──────────────────────────────────────── */
function OverviewTab({ products, orders, users, onTabChange }) {
  const revenue  = orders.reduce((s, o) => s + (o.totalPrice || 0), 0);
  const pending  = orders.filter((o) => o.status === "pending").length;
  const lowStock = products.filter((p) => p.stock < 5).length;

  const stats = [
    { icon: "📦", label: "Products",       value: products.length,          color: "#4a90e2", tab: "products" },
    { icon: "🛒", label: "Total Orders",   value: orders.length,            color: "#e94560", tab: "orders"   },
    { icon: "👥", label: "Users",          value: users.length,             color: "#9b59b6", tab: "users"    },
    { icon: "💰", label: "Revenue",        value: `₹${revenue.toFixed(0)}`, color: "#27ae60", tab: null       },
    { icon: "⏳", label: "Pending Orders", value: pending,                  color: "#e67e22", tab: "orders"   },
    { icon: "⚠️", label: "Low Stock",      value: lowStock,                 color: "#e74c3c", tab: "products" },
  ];

  const recent = [...orders]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 8);

  return (
    <div>
      <div style={{ marginBottom: 8 }}>
        <h2 style={{ color: "#fff", fontSize: 26, fontWeight: 800, fontFamily: "'Playfair Display', serif", margin: 0 }}>Overview</h2>
        <p style={{ color: "#555", fontSize: 14, marginTop: 4 }}>Your store at a glance</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(185px,1fr))", gap: 16, marginBottom: 40, marginTop: 24 }}>
        {stats.map(({ icon, label, value, color, tab }) => (
          <div
            key={label}
            onClick={() => tab && onTabChange(tab)}
            style={{
              background: `${color}0d`, border: `1px solid ${color}25`,
              borderRadius: 16, padding: "22px 20px",
              cursor: tab ? "pointer" : "default",
              transition: "transform 0.15s, border-color 0.15s",
            }}
            onMouseEnter={(e) => { if (tab) { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.borderColor = color + "55"; } }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = "none"; e.currentTarget.style.borderColor = color + "25"; }}
          >
            <div style={{ fontSize: 24, marginBottom: 10 }}>{icon}</div>
            <div style={{ fontSize: 26, fontWeight: 800, color: "#fff", fontFamily: "'Playfair Display', serif" }}>{value}</div>
            <div style={{ fontSize: 12, color: "#666", marginTop: 4 }}>{label}</div>
          </div>
        ))}
      </div>

      <h3 style={{ color: "#fff", fontSize: 18, fontWeight: 700, marginBottom: 16 }}>Recent Orders</h3>
      <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, overflow: "hidden" }}>
        {recent.length === 0
          ? <EmptyState icon="🛒" text="No orders yet" />
          : (
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                  {["Order ID","Customer","Items","Amount","Status","Date"].map((h) => (
                    <th key={h} style={{ padding: "14px 18px", textAlign: "left", color: "#555", fontSize: 12, fontWeight: 600 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recent.map((o) => (
                  <tr key={o._id} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                    <td style={{ padding: "14px 18px", color: "#888", fontSize: 12, fontFamily: "monospace" }}>
                      #{o._id.slice(-8).toUpperCase()}
                    </td>
                    <td style={{ padding: "14px 18px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <Avatar name={o.user?.name} size={30} />
                        <span style={{ color: "#ddd", fontSize: 14 }}>{o.user?.name || "Guest"}</span>
                      </div>
                    </td>
                    <td style={{ padding: "14px 18px", color: "#888", fontSize: 13 }}>{o.orderItems?.length || 0}</td>
                    <td style={{ padding: "14px 18px", color: "#fff", fontWeight: 600 }}>₹{o.totalPrice?.toFixed(0)}</td>
                    <td style={{ padding: "14px 18px" }}>{pill(o.status, STATUS_COLOR[o.status] || "#666")}</td>
                    <td style={{ padding: "14px 18px", color: "#666", fontSize: 12 }}>
                      {o.createdAt ? new Date(o.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "—"}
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

/* ─── Products Tab ──────────────────────────────────────── */
function ProductsTab({ products, onRefresh, toast }) {
  const [search, setSearch]  = useState("");
  const [modal, setModal]    = useState(undefined); // undefined=closed null=new obj=edit

  const filtered = products.filter((p) =>
    !search ||
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.category?.toLowerCase().includes(search.toLowerCase()) ||
    p.brand?.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product permanently?")) return;
    try { await API.products.delete(id); toast("Product deleted"); onRefresh(); }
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

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <div>
          <h2 style={{ color: "#fff", fontSize: 26, fontWeight: 800, fontFamily: "'Playfair Display', serif", margin: 0 }}>Products</h2>
          <p style={{ color: "#555", fontSize: 14, marginTop: 4 }}>{products.length} total products</p>
        </div>
        <button onClick={() => setModal(null)} style={{
          background: "linear-gradient(135deg,#e94560,#c23152)", border: "none",
          color: "#fff", padding: "10px 22px", borderRadius: 10, cursor: "pointer",
          fontSize: 14, fontWeight: 700, fontFamily: "'DM Sans', sans-serif",
        }}>+ Add Product</button>
      </div>

      <div style={{ position: "relative", marginTop: 20, marginBottom: 20 }}>
        <span style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", fontSize: 15, pointerEvents: "none" }}>🔍</span>
        <input value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, category or brand…"
          style={{
            background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: 10, padding: "10px 14px 10px 40px", color: "#fff",
            fontSize: 14, fontFamily: "'DM Sans', sans-serif", outline: "none", width: 320,
          }} />
      </div>

      <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, overflow: "hidden" }}>
        {filtered.length === 0
          ? <EmptyState icon="📦" text={search ? "No products match your search" : "No products yet"} />
          : (
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                  {["Product","Category","Stock","Price","Actions"].map((h) => (
                    <th key={h} style={{ padding: "14px 18px", textAlign: "left", color: "#555", fontSize: 12, fontWeight: 600 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
                  <tr key={p._id}
                    style={{ borderBottom: "1px solid rgba(255,255,255,0.04)", transition: "background 0.1s" }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.025)"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
                  >
                    <td style={{ padding: "14px 18px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                        <div style={{
                          width: 44, height: 44, borderRadius: 10,
                          background: "rgba(233,69,96,0.1)", overflow: "hidden",
                          flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20,
                        }}>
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
                    <td style={{ padding: "14px 18px" }}>{pill(p.category, "#4a90e2")}</td>
                    <td style={{ padding: "14px 18px" }}>
                      <span style={{ color: p.stock < 5 ? "#e74c3c" : p.stock < 15 ? "#e67e22" : "#27ae60", fontWeight: 600, fontSize: 14 }}>
                        {p.stock < 5 ? "⚠ " : ""}{p.stock}
                      </span>
                    </td>
                    <td style={{ padding: "14px 18px" }}>
                      <div style={{ color: "#fff", fontWeight: 700, fontSize: 15 }}>₹{p.discountPrice || p.price}</div>
                      {p.discountPrice > 0 && (
                        <div style={{ color: "#666", fontSize: 12, textDecoration: "line-through" }}>₹{p.price}</div>
                      )}
                    </td>
                    <td style={{ padding: "14px 18px" }}>
                      <div style={{ display: "flex", gap: 8 }}>
                        <button onClick={() => setModal(p)} style={{ background: "rgba(74,144,226,0.15)", border: "1px solid rgba(74,144,226,0.3)", color: "#4a90e2", padding: "7px 14px", borderRadius: 8, cursor: "pointer", fontSize: 13, fontFamily: "'DM Sans', sans-serif" }}>Edit</button>
                        <button onClick={() => handleDelete(p._id)} style={{ background: "rgba(233,69,96,0.1)", border: "1px solid rgba(233,69,96,0.3)", color: "#e94560", padding: "7px 14px", borderRadius: 8, cursor: "pointer", fontSize: 13, fontFamily: "'DM Sans', sans-serif" }}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
      </div>
      <div style={{ color: "#555", fontSize: 13, marginTop: 12, paddingLeft: 2 }}>
        {filtered.length} of {products.length} products
      </div>
    </div>
  );
}

/* ─── Orders Tab ────────────────────────────────────────── */
function OrdersTab({ orders, onRefresh, toast }) {
  const [filter, setFilter]   = useState("all");
  const [search, setSearch]   = useState("");
  const [expanded, setExpanded] = useState(null);

  const filtered = orders.filter((o) => {
    const matchStatus = filter === "all" || o.status === filter;
    const matchSearch = !search ||
      o._id.toLowerCase().includes(search.toLowerCase()) ||
      o.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
      o.user?.email?.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  const handleStatus = async (orderId, status) => {
    try { await API.orders.updateStatus(orderId, { status }); toast("Order status updated"); onRefresh(); }
    catch (err) { toast(err.message, "error"); }
  };

  const counts = STATUSES.reduce((acc, s) => {
    acc[s] = orders.filter((o) => o.status === s).length;
    return acc;
  }, {});

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ color: "#fff", fontSize: 26, fontWeight: 800, fontFamily: "'Playfair Display', serif", margin: 0 }}>Orders</h2>
        <p style={{ color: "#555", fontSize: 14, marginTop: 4 }}>{orders.length} total orders</p>
      </div>

      {/* status filter pills */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
        <button onClick={() => setFilter("all")} style={{
          background: filter === "all" ? "rgba(233,69,96,0.2)" : "rgba(255,255,255,0.04)",
          border: `1px solid ${filter === "all" ? "#e94560" : "rgba(255,255,255,0.1)"}`,
          color: filter === "all" ? "#e94560" : "#888",
          padding: "7px 16px", borderRadius: 20, cursor: "pointer", fontSize: 13, fontWeight: 600, fontFamily: "'DM Sans', sans-serif",
        }}>All ({orders.length})</button>
        {STATUSES.map((s) => (
          <button key={s} onClick={() => setFilter(s)} style={{
            background: filter === s ? STATUS_COLOR[s] + "22" : "rgba(255,255,255,0.04)",
            border: `1px solid ${filter === s ? STATUS_COLOR[s] : "rgba(255,255,255,0.1)"}`,
            color: filter === s ? STATUS_COLOR[s] : "#888",
            padding: "7px 16px", borderRadius: 20, cursor: "pointer",
            fontSize: 13, fontWeight: 600, fontFamily: "'DM Sans', sans-serif", textTransform: "capitalize",
          }}>{s} ({counts[s] || 0})</button>
        ))}
      </div>

      {/* search */}
      <div style={{ position: "relative", marginBottom: 20 }}>
        <span style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", fontSize: 15, pointerEvents: "none" }}>🔍</span>
        <input value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by order ID or customer…"
          style={{
            background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: 10, padding: "10px 14px 10px 40px", color: "#fff",
            fontSize: 14, fontFamily: "'DM Sans', sans-serif", outline: "none", width: 320,
          }} />
      </div>

      {filtered.length === 0
        ? <EmptyState icon="🛒" text="No orders found" />
        : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {filtered.map((o) => {
              const isOpen = expanded === o._id;
              return (
                <div key={o._id} style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, overflow: "hidden" }}>
                  {/* header row */}
                  <div
                    style={{ padding: "16px 20px", display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap", cursor: "pointer" }}
                    onClick={() => setExpanded(isOpen ? null : o._id)}
                  >
                    <Avatar name={o.user?.name} size={38} />
                    <div style={{ flex: 1, minWidth: 120 }}>
                      <div style={{ color: "#fff", fontWeight: 600, fontSize: 14 }}>{o.user?.name || "Guest"}</div>
                      <div style={{ color: "#666", fontSize: 12 }}>{o.user?.email || ""}</div>
                    </div>
                    <div style={{ color: "#888", fontSize: 12, fontFamily: "monospace" }}>#{o._id.slice(-8).toUpperCase()}</div>
                    <div style={{ color: "#fff", fontWeight: 700 }}>₹{o.totalPrice?.toFixed(0)}</div>
                    <div>{pill(o.status, STATUS_COLOR[o.status] || "#666")}</div>
                    <select
                      value={o.status}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) => handleStatus(o._id, e.target.value)}
                      style={{
                        background: "#0f0f1a", border: "1px solid rgba(255,255,255,0.15)",
                        color: "#ccc", padding: "7px 12px", borderRadius: 8,
                        cursor: "pointer", fontSize: 13, fontFamily: "'DM Sans', sans-serif", outline: "none",
                      }}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s} style={{ background: "#1a1a2e" }}>
                          {s.charAt(0).toUpperCase() + s.slice(1)}
                        </option>
                      ))}
                    </select>
                    <span style={{ color: "#555", fontSize: 18, transition: "transform 0.2s", transform: isOpen ? "rotate(180deg)" : "none", display: "inline-block" }}>▾</span>
                  </div>

                  {/* expandable items */}
                  {isOpen && (
                    <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)", padding: "14px 20px", display: "flex", flexDirection: "column", gap: 10 }}>
                      {(o.orderItems || []).map((item, i) => (
                        <div key={i} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                          <div style={{ width: 36, height: 36, borderRadius: 8, background: "rgba(255,255,255,0.05)", overflow: "hidden", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>
                            {item.image
                              ? <img src={item.image} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} onError={(e) => { e.target.style.display = "none"; }} />
                              : "📦"}
                          </div>
                          <div style={{ flex: 1, color: "#ccc", fontSize: 13 }}>{item.name}</div>
                          <div style={{ color: "#888", fontSize: 13 }}>×{item.quantity}</div>
                          <div style={{ color: "#fff", fontWeight: 600, fontSize: 13 }}>₹{item.price}</div>
                        </div>
                      ))}
                      {o.shippingAddress && (
                        <div style={{ color: "#666", fontSize: 12, marginTop: 4, paddingTop: 10, borderTop: "1px solid rgba(255,255,255,0.05)" }}>
                          📍 {[o.shippingAddress.street, o.shippingAddress.city, o.shippingAddress.state, o.shippingAddress.zip, o.shippingAddress.country].filter(Boolean).join(", ")}
                        </div>
                      )}
                      <div style={{ color: "#555", fontSize: 12 }}>
                        Placed: {o.createdAt ? new Date(o.createdAt).toLocaleString("en-IN") : "—"}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      <div style={{ color: "#555", fontSize: 13, marginTop: 14, paddingLeft: 2 }}>
        {filtered.length} of {orders.length} orders
      </div>
    </div>
  );
}

/* ─── Users Tab ─────────────────────────────────────────── */
function UsersTab({ users, onRefresh, toast }) {
  const [search, setSearch] = useState("");

  const filtered = users.filter((u) =>
    !search ||
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  );

  const toggleRole = async (u) => {
    const newRole = u.role === "admin" ? "user" : "admin";
    if (!window.confirm(`Make ${u.name} a ${newRole}?`)) return;
    try { await API.users.update(u._id, { role: newRole }); toast(`${u.name} is now ${newRole}`); onRefresh(); }
    catch (err) { toast(err.message, "error"); }
  };

  const handleDelete = async (u) => {
    if (!window.confirm(`Delete user "${u.name}"? This cannot be undone.`)) return;
    try { await API.users.delete(u._id); toast("User deleted"); onRefresh(); }
    catch (err) { toast(err.message, "error"); }
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
        <div>
          <h2 style={{ color: "#fff", fontSize: 26, fontWeight: 800, fontFamily: "'Playfair Display', serif", margin: 0 }}>Users</h2>
          <p style={{ color: "#555", fontSize: 14, marginTop: 4 }}>{users.length} registered users</p>
        </div>
        <div style={{ position: "relative" }}>
          <span style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", fontSize: 15, pointerEvents: "none" }}>🔍</span>
          <input value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search users…"
            style={{
              background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: 10, padding: "10px 14px 10px 40px", color: "#fff",
              fontSize: 14, fontFamily: "'DM Sans', sans-serif", outline: "none", width: 240,
            }} />
        </div>
      </div>

      <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, overflow: "hidden" }}>
        {filtered.length === 0
          ? <EmptyState icon="👥" text="No users found" />
          : (
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                  {["User","Email","Role","Joined","Actions"].map((h) => (
                    <th key={h} style={{ padding: "14px 18px", textAlign: "left", color: "#555", fontSize: 12, fontWeight: 600 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((u) => (
                  <tr key={u._id}
                    style={{ borderBottom: "1px solid rgba(255,255,255,0.04)", transition: "background 0.1s" }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.025)"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
                  >
                    <td style={{ padding: "14px 18px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <Avatar name={u.name} size={36} />
                        <span style={{ color: "#fff", fontWeight: 600, fontSize: 14 }}>{u.name}</span>
                      </div>
                    </td>
                    <td style={{ padding: "14px 18px", color: "#888", fontSize: 13 }}>{u.email}</td>
                    <td style={{ padding: "14px 18px" }}>
                      {pill(u.role, u.role === "admin" ? "#e94560" : "#4a90e2")}
                    </td>
                    <td style={{ padding: "14px 18px", color: "#666", fontSize: 13 }}>
                      {u.createdAt ? new Date(u.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—"}
                    </td>
                    <td style={{ padding: "14px 18px" }}>
                      <div style={{ display: "flex", gap: 8 }}>
                        <button onClick={() => toggleRole(u)} style={{
                          background: u.role === "admin" ? "rgba(74,144,226,0.15)" : "rgba(233,69,96,0.1)",
                          border: `1px solid ${u.role === "admin" ? "rgba(74,144,226,0.3)" : "rgba(233,69,96,0.3)"}`,
                          color: u.role === "admin" ? "#4a90e2" : "#e94560",
                          padding: "7px 12px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontFamily: "'DM Sans', sans-serif",
                        }}>{u.role === "admin" ? "→ User" : "→ Admin"}</button>
                        <button onClick={() => handleDelete(u)} style={{
                          background: "rgba(231,76,60,0.1)", border: "1px solid rgba(231,76,60,0.25)",
                          color: "#e74c3c", padding: "7px 12px", borderRadius: 8,
                          cursor: "pointer", fontSize: 12, fontFamily: "'DM Sans', sans-serif",
                        }}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
      </div>
      <div style={{ color: "#555", fontSize: 13, marginTop: 12, paddingLeft: 2 }}>
        {filtered.length} of {users.length} users
      </div>
    </div>
  );
}

/* ─── Main AdminPage ────────────────────────────────────── */
export default function AdminPage({ toast }) {
  const [tab, setTab]           = useState("overview");
  const [products, setProducts] = useState([]);
  const [orders, setOrders]     = useState([]);
  const [users, setUsers]       = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [pd, od, ud] = await Promise.all([
        API.products.getAll("?limit=200"),
        API.orders.getAll(),
        API.users.getAll(),
      ]);
      setProducts(pd.products || []);
      setOrders(od.orders || []);
      setUsers(ud.users || []);
    } catch { /* ignore; individual tabs show empty states */ }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const NAV = [
    { id: "overview", icon: "◈",  label: "Overview" },
    { id: "products", icon: "📦", label: "Products" },
    { id: "orders",   icon: "🛒", label: "Orders"   },
    { id: "users",    icon: "👥", label: "Users"    },
  ];

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#0a0a14", fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      {/* ── Sidebar ── */}
      <aside style={{
        width: 220, flexShrink: 0,
        background: "rgba(255,255,255,0.018)",
        borderRight: "1px solid rgba(255,255,255,0.06)",
        padding: "32px 14px",
        display: "flex", flexDirection: "column", gap: 4,
        position: "sticky", top: 68,
        height: "calc(100vh - 68px)", overflowY: "auto",
      }}>
        <div style={{ paddingLeft: 10, marginBottom: 28 }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: "#444", letterSpacing: 1.5, textTransform: "uppercase" }}>Admin Panel</div>
          <div style={{ fontSize: 18, fontWeight: 800, color: "#fff", fontFamily: "'Playfair Display', serif", marginTop: 4 }}>Dashboard</div>
        </div>

        {NAV.map(({ id, icon, label }) => {
          const active = tab === id;
          return (
            <button key={id} onClick={() => setTab(id)} style={{
              display: "flex", alignItems: "center", gap: 12,
              background: active ? "rgba(233,69,96,0.12)" : "transparent",
              border: `1px solid ${active ? "rgba(233,69,96,0.3)" : "transparent"}`,
              color: active ? "#e94560" : "#666",
              padding: "11px 12px", borderRadius: 10, cursor: "pointer",
              fontSize: 14, fontWeight: active ? 700 : 500,
              fontFamily: "'DM Sans', sans-serif", textAlign: "left",
              transition: "all 0.15s",
            }}
            onMouseEnter={(e) => { if (!active) { e.currentTarget.style.color = "#ccc"; e.currentTarget.style.background = "rgba(255,255,255,0.04)"; } }}
            onMouseLeave={(e) => { if (!active) { e.currentTarget.style.color = "#666"; e.currentTarget.style.background = "transparent"; } }}
            >
              <span style={{ fontSize: 17, width: 22, textAlign: "center" }}>{icon}</span>
              {label}
            </button>
          );
        })}

        {/* sidebar quick counts */}
        <div style={{ marginTop: "auto", paddingTop: 24, borderTop: "1px solid rgba(255,255,255,0.06)" }}>
          {[
            ["Products", products.length, "#4a90e2"],
            ["Orders",   orders.length,   "#e94560"],
            ["Users",    users.length,    "#9b59b6"],
          ].map(([label, val, color]) => (
            <div key={label} style={{ display: "flex", justifyContent: "space-between", padding: "5px 8px", fontSize: 13 }}>
              <span style={{ color: "#555" }}>{label}</span>
              <span style={{ color, fontWeight: 700 }}>{val}</span>
            </div>
          ))}
        </div>
      </aside>

      {/* ── Main content ── */}
      <main style={{ flex: 1, padding: "36px clamp(20px,3vw,48px)", overflowY: "auto", minWidth: 0 }}>
        {loading
          ? <Spinner />
          : (
            <>
              {tab === "overview" && <OverviewTab products={products} orders={orders} users={users} onTabChange={setTab} />}
              {tab === "products" && <ProductsTab products={products} onRefresh={fetchAll} toast={toast} />}
              {tab === "orders"   && <OrdersTab   orders={orders}   onRefresh={fetchAll} toast={toast} />}
              {tab === "users"    && <UsersTab    users={users}     onRefresh={fetchAll} toast={toast} />}
            </>
          )}
      </main>
    </div>
  );
}
