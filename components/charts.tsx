"use client";

type ChartItem = { label: string; value: number; hint?: string };

export function ColumnChart({
  items,
  formatValue,
  maxValue,
}: {
  items: ChartItem[];
  formatValue?: (value: number) => string;
  maxValue?: number;
}) {
  const max = Math.max(1, maxValue ?? 0, ...items.map((item) => item.value));
  return (
    <div className="flex h-64 items-end gap-3 border-b border-border pb-0">
      {items.map((item) => {
        const height = Math.round((item.value / max) * 100);
        return (
          <div key={item.label} className="flex h-full min-w-0 flex-1 flex-col justify-end">
            <p className="mb-2 text-center font-display text-2xl leading-none text-primary">
              {formatValue ? formatValue(item.value) : item.value}
            </p>
            <div className="flex flex-1 items-end bg-white/5">
              <div
                className="w-full bg-primary"
                style={{ height: `${item.value === 0 ? 2 : Math.max(8, height)}%` }}
                title={`${item.label}: ${formatValue ? formatValue(item.value) : item.value}`}
              />
            </div>
            <p className="mt-2 truncate text-center text-xs text-muted-foreground">{item.label}</p>
            {item.hint ? <p className="truncate text-center text-[11px] text-muted-foreground">{item.hint}</p> : null}
          </div>
        );
      })}
    </div>
  );
}

export function AreaChart({
  items,
  formatValue,
}: {
  items: ChartItem[];
  formatValue?: (value: number) => string;
}) {
  const width = 640;
  const height = 220;
  const padX = 28;
  const padY = 24;
  const max = Math.max(1, ...items.map((item) => item.value));
  const points = items.map((item, index) => {
    const x = items.length === 1 ? width / 2 : padX + (index * (width - padX * 2)) / (items.length - 1);
    const y = height - padY - (item.value / max) * (height - padY * 2);
    return { ...item, x, y };
  });
  const line = points.map((point) => `${point.x},${point.y}`).join(" ");
  const area = `${padX},${height - padY} ${line} ${points.at(-1)?.x ?? padX},${height - padY}`;

  return (
    <div>
      <svg viewBox={`0 0 ${width} ${height}`} className="h-56 w-full" role="img" aria-label="Evolução da receita recebida">
        {[0.25, 0.5, 0.75, 1].map((step) => {
          const y = height - padY - step * (height - padY * 2);
          return <line key={step} x1={padX} x2={width - padX} y1={y} y2={y} stroke="#333333" strokeWidth="1" />;
        })}
        <polygon points={area} fill="rgba(120, 255, 0, 0.16)" />
        <polyline points={line} fill="none" stroke="#78FF00" strokeWidth="3" />
        {points.map((point) => (
          <g key={point.label}>
            <circle cx={point.x} cy={point.y} r="5" fill="#78FF00" />
            <text x={point.x} y={point.y - 12} textAnchor="middle" fill="#78FF00" fontSize="16" fontFamily="var(--font-display), sans-serif">
              {formatValue ? formatValue(point.value) : point.value}
            </text>
          </g>
        ))}
      </svg>
      <div className="mt-1 flex justify-between text-xs text-muted-foreground">
        {items.map((item) => (
          <span key={item.label}>{item.label}</span>
        ))}
      </div>
    </div>
  );
}

export function FunnelChart({ items }: { items: ChartItem[] }) {
  const max = Math.max(1, ...items.map((item) => item.value));
  return (
    <div className="space-y-2">
      {items.map((item) => {
        const width = Math.max(28, Math.round((item.value / max) * 100));
        return (
          <div key={item.label} className="flex items-center gap-3">
            <div className="flex flex-1 justify-center">
              <div className="flex h-11 items-center justify-center bg-primary text-black" style={{ width: `${width}%` }}>
                <span className="font-display text-2xl leading-none">{item.value}</span>
              </div>
            </div>
            <p className="w-44 shrink-0 text-sm">{item.label}</p>
          </div>
        );
      })}
    </div>
  );
}

export function DonutChart({
  items,
  center,
}: {
  items: ChartItem[];
  center: string;
}) {
  const total = items.reduce((sum, item) => sum + item.value, 0);
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const colors = ["#78FF00", "#FFFFFF", "#8A8A8A", "#333333"];
  const slices = items.map((item, index) => ({
    ...item,
    length: total ? (item.value / total) * circumference : 0,
    offset: items.slice(0, index).reduce((sum, previous) => sum + (total ? (previous.value / total) * circumference : 0), 0),
  }));

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row">
      <svg viewBox="0 0 140 140" className="size-40" role="img" aria-label="Distribuição dos alunos">
        <circle cx="70" cy="70" r={radius} fill="none" stroke="#1F1F1F" strokeWidth="16" />
        {slices.map((slice, index) => (
          <circle
            key={slice.label}
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke={colors[index % colors.length]}
            strokeWidth="16"
            strokeDasharray={`${slice.length} ${circumference - slice.length}`}
            strokeDashoffset={-slice.offset}
            transform="rotate(-90 70 70)"
          />
        ))}
        <text x="70" y="76" textAnchor="middle" fill="#78FF00" fontSize="28" fontFamily="var(--font-display), sans-serif">
          {center}
        </text>
      </svg>
      <div className="space-y-2">
        {slices.map((slice, index) => (
          <p key={slice.label} className="flex items-center gap-2 text-sm">
            <span className="size-3" style={{ background: colors[index % colors.length] }} />
            {slice.label}: {slice.value}
          </p>
        ))}
      </div>
    </div>
  );
}
