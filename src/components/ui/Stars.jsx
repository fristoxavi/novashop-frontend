export default function Stars({ rating, size = 14 }) {
  return (
    <span style={{ display: "inline-flex", gap: 2 }}>
      {[1, 2, 3, 4, 5].map((s) => (
        <span
          key={s}
          style={{
            fontSize: size,
            color: s <= Math.round(rating) ? "#f9ca24" : "#444",
          }}
        >
          ★
        </span>
      ))}
    </span>
  );
}