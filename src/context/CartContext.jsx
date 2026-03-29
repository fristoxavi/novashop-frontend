import { useState, useEffect, useCallback } from "react";
import API from "../api";
import { useAuth } from "./AuthCtx";
import { CartCtx } from "./CartCtx";

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState({ items: [], totalPrice: 0 });
  const [cartLoading, setCartLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!user) return setCart({ items: [], totalPrice: 0 });
    setCartLoading(true);
    try {
      const d = await API.cart.get();
      setCart(d.cart || { items: [], totalPrice: 0 });
    } catch {
      setCart({ items: [], totalPrice: 0 });
    } finally {
      setCartLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addToCart = async (productId, quantity = 1) => {
    const d = await API.cart.add({ productId, quantity });
    setCart(d.cart);
  };

  const updateItem = async (pid, qty) => {
    const d = await API.cart.update(pid, { quantity: qty });
    setCart(d.cart);
  };

  const removeItem = async (pid) => {
    const d = await API.cart.remove(pid);
    setCart(d.cart);
  };

  const clearCart = async () => {
    await API.cart.clear();
    setCart({ items: [], totalPrice: 0 });
  };

  const itemCount = cart.items?.reduce((s, i) => s + i.quantity, 0) || 0;

  return (
    <CartCtx.Provider
      value={{ cart, cartLoading, itemCount, addToCart, updateItem, removeItem, clearCart, fetchCart }}
    >
      {children}
    </CartCtx.Provider>
  );
}