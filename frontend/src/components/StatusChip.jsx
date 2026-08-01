const MAP = {
  pending: "chip-amber",
  confirmed: "chip-blue",
  processing: "chip-blue",
  shipped: "chip-gold",
  delivered: "chip-green",
  completed: "chip-green",
  cancelled: "chip-red",
  paid: "chip-green",
  active: "chip-green",
};

export default function StatusChip({ value }) {
  const cls = MAP[value] || "chip-gray";
  return (
    <span className={cls}>
      {String(value || "—").toUpperCase()}
    </span>
  );
}
