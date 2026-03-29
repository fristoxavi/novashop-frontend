export default function ToastContainer({ toasts }) {
  return (
    <div
      style={{
        position: "fixed",
        top: 24,
        right: 24,
        zIndex: 9999,
        display: "flex",
        flexDirection: "column",
        gap: 10,
      }}
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          style={{
            background:
              t.type === "error"
                ? "#c0392b"
                : t.type === "warning"
                  ? "#e67e22"
                  : "#1a1a2e",
            color: "#fff",
            padding: "14px 20px",
            borderRadius: 10,
            fontSize: 14,
            boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
            borderLeft: `4px solid ${
              t.type === "error"
                ? "#ff6b6b"
                : t.type === "warning"
                  ? "#f9ca24"
                  : "#e94560"
            }`,
            animation: "slideIn 0.3s ease",
            maxWidth: 320,
            fontFamily: "'DM Sans', sans-serif",
          }}
        >
          {t.msg}
        </div>
      ))}
    </div>
  );
}