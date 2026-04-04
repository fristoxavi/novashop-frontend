const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const getHeaders = () => {
  const token = localStorage.getItem("ecom_token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

const req = async (endpoint, options = {}) => {
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    headers: getHeaders(),
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
};

const API = {
  auth: {
    register: (b) =>
      req("/auth/register", { method: "POST", body: JSON.stringify(b) }),
    login: (b) =>
      req("/auth/login", { method: "POST", body: JSON.stringify(b) }),
    logout: () => req("/auth/logout", { method: "POST" }),
    getMe: () => req("/auth/me"),
    updateMe: (b) =>
      req("/auth/me", { method: "PUT", body: JSON.stringify(b) }),
  },
  products: {
    getAll: (p = "") => req(`/products${p}`),
    getById: (id) => req(`/products/${id}`),
    create: (b) =>
      req("/products", { method: "POST", body: JSON.stringify(b) }),
    update: (id, b) =>
      req(`/products/${id}`, { method: "PUT", body: JSON.stringify(b) }),
    delete: (id) => req(`/products/${id}`, { method: "DELETE" }),
    addReview: (id, b) =>
      req(`/products/${id}/reviews`, {
        method: "POST",
        body: JSON.stringify(b),
      }),
  },
  cart: {
    get: () => req("/cart"),
    add: (b) => req("/cart", { method: "POST", body: JSON.stringify(b) }),
    update: (pid, b) =>
      req(`/cart/${pid}`, { method: "PUT", body: JSON.stringify(b) }),
    remove: (pid) => req(`/cart/${pid}`, { method: "DELETE" }),
    clear: () => req("/cart", { method: "DELETE" }),
  },
  orders: {
    create: (b) => req("/orders", { method: "POST", body: JSON.stringify(b) }),
    getMy: () => req("/orders/my"),
    getById: (id) => req(`/orders/${id}`),
    getAll: () => req("/orders"),
    updateStatus: (id, b) =>
      req(`/orders/${id}/status`, { method: "PUT", body: JSON.stringify(b) }),
  },
  users: {
    getAll: () => req("/users"),
    update: (id, b) => req(`/users/${id}`, { method: "PUT", body: JSON.stringify(b) }),
    delete: (id) => req(`/users/${id}`, { method: "DELETE" }),
  },
};

export default API;