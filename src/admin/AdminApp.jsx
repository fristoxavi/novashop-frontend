import { useState, useEffect, useCallback } from "react";
import adminAPI from "./api";
import LoginPage    from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import ProductsPage  from "./pages/ProductsPage";
import OrdersPage    from "./pages/OrdersPage";
import UsersPage     from "./pages/UsersPage";

/* ── Toast ──────────────────────────────────────────────── */
function useToast() {
  const [toasts, setToasts] = useState([]);
  const push = useCallback((msg, type = "success") => {
    const id = Date.now();
    setToasts((t) => [...t, { id, msg, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500);
  }, []);
  return { toasts, toast: push };
}

function ToastList({ toasts }) {
  return (
    <div style={{ position: "fixed", bottom: 28, right: 28, zIndex: 9999, display: "flex", flexDirection: "column", gap: 10 }}>
      {toasts.map(({ id, msg, type }) => (
        <div key={id} style={{
          background: type === "error" ? "#c0392b" : "#1e7e34",
          color: "#fff", padding: "13px 20px", borderRadius: 12,
          fontSize: 14, fontWeight: 600, fontFamily: "'DM Sans', sans-serif",
          boxShadow: "0 8px 30px rgba(0,0,0,0.4)",
          animation: "slideUp 0.25s ease",
        }}>{type === "error" ? "✖ " : "✔ "}{msg}</div>
      ))}
    </div>
  );
}

/* ── Sidebar ────────────────────────────────────────────── */
const NAV = [
  { id: "dashboard", icon: "◈",  label: "Dashboard" },
  { id: "products",  icon: "📦", label: "Products"  },
  { id: "orders",    icon: "🛒", label: "Orders"    },
  { id: "users",     icon: "👥", label: "Users"     },
];

function Sidebar({ page, setPage, admin, onLogout, counts }) {
  return (
    <aside style={{
      width: 240, flexShrink: 0, background: "#080812",
      borderRight: "1px solid rgba(255,255,255,0.06)",
      display: "flex", flexDirection: "column",
      position: "fixed", left: 0, top: 0, bottom: 0, zIndex: 100,
      padding: "0 12px",
    }}>
      {/* brand */}
      <div style={{ padding: "28px 10px 24px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 38, height: 38, background: "linear-gradient(135deg,#e94560,#c23152)", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, fontWeight: 900, color: "#fff", fontFamily: "'Playfair Display', serif", flexShrink: 0 }}>N</div>
          <div>
            <div style={{ color: "#fff", fontWeight: 800, fontSize: 16, fontFamily: "'Playfair Display', serif" }}>NovaShop</div>
            <div style={{ color: "#e94560", fontSize: 11, fontWeight: 700, letterSpacing: 1 }}>ADMIN PANEL</div>
          </div>
        </div>
      </div>

      {/* nav links */}
      <nav style={{ padding: "16px 0", flex: 1 }}>
        {NAV.map(({ id, icon, label }) => {
          const active = page === id;
          return (
            <button key={id} onClick={() => setPage(id)} style={{
              width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between",
              background: active ? "rgba(233,69,96,0.12)" : "transparent",
              border: `1px solid ${active ? "rgba(233,69,96,0.28)" : "transparent"}`,
              color: active ? "#e94560" : "#666",
              padding: "11px 12px", borderRadius: 10, cursor: "pointer",
              fontSize: 14, fontWeight: active ? 700 : 500,
              fontFamily: "'DM Sans', sans-serif", textAlign: "left",
              marginBottom: 3, transition: "all 0.12s",
            }}
            onMouseEnter={(e) => { if (!active) { e.currentTarget.style.color = "#bbb"; e.currentTarget.style.background = "rgba(255,255,255,0.04)"; } }}
            onMouseLeave={(e) => { if (!active) { e.currentTarget.style.color = "#666"; e.currentTarget.style.background = "transparent"; } }}
            >
              <span style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ fontSize: 17, width: 20, textAlign: "center" }}>{icon}</span>
                {label}
              </span>
              {counts[id] !== undefined && (
                <span style={{ background: active ? "rgba(233,69,96,0.3)" : "rgba(255,255,255,0.08)", color: active ? "#e94560" : "#555", borderRadius: 20, padding: "2px 8px", fontSize: 12, fontWeight: 700 }}>
                  {counts[id]}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* admin info + logout */}
      <div style={{ padding: "16px 10px 24px", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
          <div style={{ width: 34, height: 34, borderRadius: "50%", background: "rgba(233,69,96,0.2)", border: "2px solid rgba(233,69,96,0.4)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 700, color: "#e94560" }}>
            {admin?.name?.[0]?.toUpperCase() || "A"}
          </div>
          <div style={{ overflow: "hidden" }}>
            <div style={{ color: "#ccc", fontWeight: 600, fontSize: 13, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{admin?.name}</div>
            <div style={{ color: "#e94560", fontSize: 11, fontWeight: 600 }}>Administrator</div>
          </div>
        </div>
        <button onClick={onLogout} style={{
          width: "100%", background: "rgba(231,76,60,0.08)", border: "1px solid rgba(231,76,60,0.2)",
          color: "#e74c3c", padding: "9px 14px", borderRadius: 10,
          cursor: "pointer", fontSize: 13, fontWeight: 600,
          fontFamily: "'DM Sans', sans-serif", textAlign: "center",
        }}>Sign Out</button>
      </div>
    </aside>
  );
}

/* ── AdminApp ───────────────────────────────────────────── */
export default function AdminApp() {
  const [admin, setAdmin]       = useState(null);
  const [authChecked, setChecked] = useState(false);
  const [page, setPage]         = useState("dashboard");
  const [products, setProducts] = useState([]);
  const [orders, setOrders]     = useState([]);
  const [users, setUsers]       = useState([]);
  const [loading, setLoading]   = useState(false);
  const { toasts, toast }       = useToast();

  /* verify existing token on mount */
  useEffect(() => {
    const token = localStorage.getItem("nova_admin_token");
    if (!token) { setChecked(true); return; }
    adminAPI.auth.me()
      .then((d) => {
        if (d.user?.role === "admin") setAdmin(d.user);
        else localStorage.removeItem("nova_admin_token");
      })
      .catch(() => localStorage.removeItem("nova_admin_token"))
      .finally(() => setChecked(true));
  }, []);

  /* fetch all data when admin logs in */
  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [pd, od, ud] = await Promise.all([
        adminAPI.products.getAll("?limit=500"),
        adminAPI.orders.getAll(),
        adminAPI.users.getAll(),
      ]);
      setProducts(pd.products || []);
      setOrders(od.orders   || []);
      setUsers(ud.users     || []);
    } catch { /* handled by individual pages */ }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { if (admin) fetchAll(); }, [admin, fetchAll]);

  const handleLogin = (user) => setAdmin(user);

  const handleLogout = () => {
    adminAPI.auth.logout().catch(() => {});
    localStorage.removeItem("nova_admin_token");
    setAdmin(null);
  };

  const counts = {
    products:  products.length,
    orders:    orders.length,
    users:     users.length,
    dashboard: undefined,
  };

  if (!authChecked) return null; // brief loading before auth check

  if (!admin) return <LoginPage onLogin={handleLogin} />;

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#0a0a14", fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`
        * { box-sizing: border-box; }
        @keyframes slideUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
        @keyframes spin { to { transform: rotate(360deg); } }
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #e9456033; border-radius: 4px; }
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800;900&family=DM+Sans:wght@400;500;600;700;800&display=swap');
      `}</style>

      <Sidebar page={page} setPage={setPage} admin={admin} onLogout={handleLogout} counts={counts} />

      <main style={{ marginLeft: 240, flex: 1, padding: "40px clamp(24px,3vw,56px)", minWidth: 0, overflowY: "auto" }}>
        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", paddingTop: 120 }}>
            <div style={{ width: 44, height: 44, borderRadius: "50%", border: "3px solid rgba(233,69,96,0.2)", borderTopColor: "#e94560", animation: "spin 0.7s linear infinite" }} />
          </div>
        ) : (
          <>
            {page === "dashboard" && <DashboardPage products={products} orders={orders} users={users} />}
            {page === "products"  && <ProductsPage  products={products} onRefresh={fetchAll} toast={toast} />}
            {page === "orders"    && <OrdersPage    orders={orders}     onRefresh={fetchAll} toast={toast} />}
            {page === "users"     && <UsersPage     users={users}       onRefresh={fetchAll} toast={toast} />}
          </>
        )}
      </main>

      <ToastList toasts={toasts} />
    </div>
  );
}
