export function BarList({
  items,
  formatValue,
  maxValue,
}: {
  items: { label: string; value: number; hint?: string }[];
  formatValue?: (value: number) => string;
  maxValue?: number;
}) {
  const max = Math.max(1, maxValue ?? 0, ...items.map((item) => item.value));
  return (
    <div className="space-y-3">
      {items.map((item) => (
        <div key={item.label}>
          <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
            <span>{item.label}</span>
            <span className="text-muted-foreground">
              {formatValue ? formatValue(item.value) : item.value}
              {item.hint ? `, ${item.hint}` : ""}
            </span>
          </div>
          <div className="h-2 bg-secondary">
            <div className="h-2 bg-primary" style={{ width: `${Math.round((item.value / max) * 100)}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}
