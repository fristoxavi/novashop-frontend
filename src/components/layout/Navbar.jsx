import { useState } from "react";
// import { useAuth } from "../../context/AuthContext";
// import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthCtx";
import { useCart } from "../../context/CartCtx";

export default function Navbar({
  page,
  setPage,
  cartOpen,
  setCartOpen,
  toast,
}) {
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setPage("home");
    toast("Logged out successfully");
  };

  return (
    <nav
      style={{
        position: "sticky",
        top: 0,
        zIndex: 1000,
        background: "rgba(10,10,20,0.97)",
        backdropFilter: "blur(20px)",
        borderBottom: "1px solid rgba(233,69,96,0.2)",
        padding: "0 clamp(16px, 4vw, 60px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        height: 68,
        fontFamily: "'DM Sans', sans-serif",
      }}
    >
      <div
        onClick={() => setPage("home")}
        style={{
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          gap: 10,
        }}
      >
        <div
          style={{
            width: 36,
            height: 36,
            background: "linear-gradient(135deg, #e94560, #c23152)",
            borderRadius: 10,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 18,
            fontWeight: 900,
            color: "#fff",
            fontFamily: "'Playfair Display', serif",
          }}
        >
          N
        </div>
        <span
          style={{
            fontSize: 22,
            fontWeight: 700,
            color: "#fff",
            letterSpacing: "-0.5px",
          }}
        >
          Nova<span style={{ color: "#e94560" }}>Shop</span>
        </span>
      </div>

      <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
        {["home", "shop"].map((p) => (
          <button
            key={p}
            onClick={() => setPage(p)}
            style={{
              background: page === p ? "rgba(233,69,96,0.15)" : "transparent",
              color: page === p ? "#e94560" : "#aaa",
              border: "none",
              cursor: "pointer",
              padding: "8px 16px",
              borderRadius: 8,
              fontSize: 14,
              fontWeight: 500,
              textTransform: "capitalize",
              transition: "all 0.2s",
              fontFamily: "'DM Sans', sans-serif",
            }}
          >
            {p}
          </button>
        ))}

        {user && (
          <button
            onClick={() => setPage("orders")}
            style={{
              background:
                page === "orders" ? "rgba(233,69,96,0.15)" : "transparent",
              color: page === "orders" ? "#e94560" : "#aaa",
              border: "none",
              cursor: "pointer",
              padding: "8px 16px",
              borderRadius: 8,
              fontSize: 14,
              fontWeight: 500,
              transition: "all 0.2s",
              fontFamily: "'DM Sans', sans-serif",
            }}
          >
            Orders
          </button>
        )}

        {user?.role === "admin" && (
          <button
            onClick={() => setPage("admin")}
            style={{
              background:
                page === "admin" ? "rgba(233,69,96,0.15)" : "transparent",
              color: page === "admin" ? "#e94560" : "#aaa",
              border: "none",
              cursor: "pointer",
              padding: "8px 16px",
              borderRadius: 8,
              fontSize: 14,
              fontWeight: 500,
              transition: "all 0.2s",
              fontFamily: "'DM Sans', sans-serif",
            }}
          >
            Admin
          </button>
        )}

        <button
          onClick={() => setCartOpen(!cartOpen)}
          style={{
            position: "relative",
            background: "rgba(255,255,255,0.06)",
            border: "1px solid rgba(255,255,255,0.1)",
            color: "#fff",
            cursor: "pointer",
            padding: "8px 14px",
            borderRadius: 10,
            fontSize: 18,
            transition: "all 0.2s",
            display: "flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          🛒
          {itemCount > 0 && (
            <span
              style={{
                position: "absolute",
                top: -6,
                right: -6,
                background: "#e94560",
                color: "#fff",
                borderRadius: "50%",
                width: 20,
                height: 20,
                fontSize: 11,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 700,
              }}
            >
              {itemCount}
            </span>
          )}
        </button>

        {user ? (
          <div style={{ position: "relative" }}>
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              style={{
                background: "linear-gradient(135deg, #e94560, #c23152)",
                border: "none",
                color: "#fff",
                cursor: "pointer",
                padding: "8px 14px",
                borderRadius: 10,
                fontSize: 14,
                fontWeight: 600,
                display: "flex",
                alignItems: "center",
                gap: 8,
                fontFamily: "'DM Sans', sans-serif",
              }}
            >
              <span
                style={{
                  width: 28,
                  height: 28,
                  background: "rgba(255,255,255,0.2)",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 13,
                  fontWeight: 700,
                }}
              >
                {user.name?.[0]?.toUpperCase()}
              </span>
              {user.name?.split(" ")[0]}
            </button>
            {menuOpen && (
              <div
                style={{
                  position: "absolute",
                  top: "calc(100% + 8px)",
                  right: 0,
                  background: "#1a1a2e",
                  border: "1px solid rgba(233,69,96,0.3)",
                  borderRadius: 12,
                  padding: 8,
                  minWidth: 160,
                  boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
                  zIndex: 10,
                }}
              >
                {[
                  { label: "👤 Profile", page: "profile" },
                  { label: "📦 My Orders", page: "orders" },
                ].map((item) => (
                  <button
                    key={item.page}
                    onClick={() => {
                      setPage(item.page);
                      setMenuOpen(false);
                    }}
                    style={{
                      width: "100%",
                      background: "none",
                      border: "none",
                      color: "#ccc",
                      padding: "10px 14px",
                      borderRadius: 8,
                      cursor: "pointer",
                      textAlign: "left",
                      fontSize: 14,
                      fontFamily: "'DM Sans', sans-serif",
                    }}
                  >
                    {item.label}
                  </button>
                ))}
                <hr
                  style={{
                    border: "none",
                    borderTop: "1px solid rgba(255,255,255,0.1)",
                    margin: "4px 0",
                  }}
                />
                <button
                  onClick={() => {
                    handleLogout();
                    setMenuOpen(false);
                  }}
                  style={{
                    width: "100%",
                    background: "none",
                    border: "none",
                    color: "#e94560",
                    padding: "10px 14px",
                    borderRadius: 8,
                    cursor: "pointer",
                    textAlign: "left",
                    fontSize: 14,
                    fontFamily: "'DM Sans', sans-serif",
                  }}
                >
                  🚪 Logout
                </button>
              </div>
            )}
          </div>
        ) : (
          <button
            onClick={() => setPage("auth")}
            style={{
              background: "linear-gradient(135deg, #e94560, #c23152)",
              border: "none",
              color: "#fff",
              cursor: "pointer",
              padding: "9px 20px",
              borderRadius: 10,
              fontSize: 14,
              fontWeight: 600,
              fontFamily: "'DM Sans', sans-serif",
            }}
          >
            Sign In
          </button>
        )}
      </div>
    </nav>
  );
}
