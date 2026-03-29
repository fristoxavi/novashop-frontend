const BASE = "http://localhost:5000/api";

const token = () => localStorage.getItem("nova_admin_token");

const req = async (path, opts = {}) => {
  const res = await fetch(`${BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(token() ? { Authorization: `Bearer ${token()}` } : {}),
    },
    ...opts,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
};

const body = (b) => JSON.stringify(b);

const adminAPI = {
  auth: {
    login:  (b)   => req("/auth/login", { method: "POST", body: body(b) }),
    me:     ()    => req("/auth/me"),
    logout: ()    => req("/auth/logout", { method: "POST" }),
  },
  products: {
    getAll:  (qs = "") => req(`/products${qs}`),
    create:  (b)       => req("/products", { method: "POST", body: body(b) }),
    update:  (id, b)   => req(`/products/${id}`, { method: "PUT", body: body(b) }),
    delete:  (id)      => req(`/products/${id}`, { method: "DELETE" }),
  },
  orders: {
    getAll:       ()       => req("/orders"),
    updateStatus: (id, b)  => req(`/orders/${id}/status`, { method: "PUT", body: body(b) }),
  },
  users: {
    getAll:  ()       => req("/users"),
    update:  (id, b)  => req(`/users/${id}`, { method: "PUT", body: body(b) }),
    delete:  (id)     => req(`/users/${id}`, { method: "DELETE" }),
  },
};

export default adminAPI;
