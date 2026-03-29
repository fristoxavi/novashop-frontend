import { useState } from "react";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { useAuth } from "./context/AuthCtx";
import { useToast } from "./hooks/useToast";
import Navbar from "./components/layout/Navbar";
import CartDrawer from "./components/layout/CartDrawer";
import ToastContainer from "./components/ui/ToastContainer";
import HomePage from "./pages/HomePage";
import ShopPage from "./pages/ShopPage";
import AuthPage from "./pages/AuthPage";
import CheckoutPage from "./pages/CheckoutPage";
import OrdersPage from "./pages/OrdersPage";
import OrderDetailPage from "./pages/OrderDetailPage";
import AdminPage from "./pages/AdminPage";
import ProfilePage from "./pages/ProfilePage";
import ProductDetailPage from "./pages/ProductDetailPage";

function AppInner() {
  const [page, setPage] = useState("home");
  const [cartOpen, setCartOpen] = useState(false);
  const { toasts, toast } = useToast();
  const { user } = useAuth();

  const renderPage = () => {
    if (page.startsWith("product:"))
      return <ProductDetailPage productId={page.split(":")[1]} setPage={setPage} toast={toast} />;
    if (page.startsWith("order:"))
      return <OrderDetailPage orderId={page.split(":")[1]} setPage={setPage} />;
    switch (page) {
      case "shop":     return <ShopPage setPage={setPage} />;
      case "auth":     return <AuthPage setPage={setPage} toast={toast} />;
      case "checkout": return <CheckoutPage setPage={setPage} toast={toast} />;
      case "orders":   return user ? <OrdersPage setPage={setPage} /> : <AuthPage setPage={setPage} toast={toast} />;
      case "admin":    return user?.role === "admin" ? <AdminPage toast={toast} /> : <HomePage setPage={setPage} />;
      case "profile":  return user ? <ProfilePage toast={toast} /> : <AuthPage setPage={setPage} toast={toast} />;
      default:         return <HomePage setPage={setPage} />;
    }
  };

  return (
    <div style={{ background: "#0a0a14", minHeight: "100vh" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800;900&family=DM+Sans:wght@400;500;600;700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0a0a14; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: #0a0a14; }
        ::-webkit-scrollbar-thumb { background: #e94560; border-radius: 3px; }
        input::placeholder, textarea::placeholder { color: #555; }
        select option { background: #1a1a2e; color: #fff; }
        @keyframes slideIn { from { opacity:0; transform: translateX(40px); } to { opacity:1; transform: translateX(0); } }
        @keyframes pulse { 0%,100% { opacity:.5; } 50% { opacity:.8; } }
      `}</style>
      <Navbar page={page} setPage={setPage} cartOpen={cartOpen} setCartOpen={setCartOpen} toast={toast} />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} setPage={setPage} toast={toast} />
      <ToastContainer toasts={toasts} />
      {renderPage()}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <AppInner />
      </CartProvider>
    </AuthProvider>
  );
}
