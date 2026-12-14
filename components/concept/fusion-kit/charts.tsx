/* Product-UI charts, engraved in the kit's teal: rising candles filled, falling ones hollow, the average in ink.
   Colours come from tokens (style, not attributes). Every series is generated from a seed and shown as illustrative. */

const T = { accent: "var(--accent)", soft: "var(--tint-4)", ink: "var(--ink)", paper: "var(--surface)" };

export type Candle = { o: number; h: number; l: number; c: number };

export function candles(seed: number, n: number, trend = 0.5): Candle[] {
  let s = seed * 9301 + 49297;
  const rnd = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  const out: Candle[] = [];
  let p = 100;
  for (let i = 0; i < n; i++) {
    const o = p;
    const c = o + (rnd() - 0.47) * 6 + trend;
    out.push({ o, c, h: Math.max(o, c) + rnd() * 3, l: Math.min(o, c) - rnd() * 3 });
    p = c;
  }
  return out;
}

export const sma = (xs: Candle[], n: number) =>
  xs.map((_, i) => {
    const w = xs.slice(Math.max(0, i - n + 1), i + 1);
    return w.reduce((a, c) => a + c.c, 0) / w.length;
  });

export function CandleSvg({
  data,
  width,
  height,
  bands = true,
  trendline = false,
  label,
}: {
  data: Candle[];
  width: number;
  height: number;
  bands?: boolean;
  trendline?: boolean;
  label: string;
}) {
  const lo = Math.min(...data.map((d) => d.l)) - 4;
  const hi = Math.max(...data.map((d) => d.h)) + 4;
  const step = width / data.length;
  const y = (v: number) => height - ((v - lo) / (hi - lo)) * height;
  const x = (i: number) => i * step + step / 2;
  const avg = sma(data, 8);
  const pts = (arr: number[]) => arr.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const up = avg.map((v) => v + 5);
  const dn = avg.map((v) => v - 5);
  const band = `${pts(up)} ${dn
    .map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`)
    .reverse()
    .join(" ")}`;
  // trend line through two swing lows
  const a = 3;
  const b = data.length - 6;
  return (
    <svg viewBox={`0 0 ${width} ${height}`} width="100%" height={height} preserveAspectRatio="none" role="img" aria-label={label}>
      {bands && <polygon points={band} style={{ fill: T.accent }} fillOpacity="0.07" />}
      {bands && <polyline points={pts(up)} fill="none" style={{ stroke: T.soft }} strokeWidth="1" strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />}
      {bands && <polyline points={pts(dn)} fill="none" style={{ stroke: T.soft }} strokeWidth="1" strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />}
      {data.map((d, i) => {
        const top = y(Math.max(d.o, d.c));
        const bot = y(Math.min(d.o, d.c));
        const rise = d.c >= d.o;
        return (
          <g key={i}>
            <line x1={x(i)} x2={x(i)} y1={y(d.h)} y2={y(d.l)} style={{ stroke: T.accent }} strokeWidth="1" vectorEffect="non-scaling-stroke" />
            <rect
              x={x(i) - step * 0.32}
              y={top}
              width={step * 0.64}
              height={Math.max(1.5, bot - top)}
              style={{ fill: rise ? T.accent : T.paper, stroke: T.accent }}
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
          </g>
        );
      })}
      <polyline points={pts(avg)} fill="none" style={{ stroke: T.ink }} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      {trendline && (
        <>
          <line x1={x(a)} y1={y(data[a].l)} x2={x(b)} y2={y(data[b].l)} style={{ stroke: T.ink }} strokeWidth="1.5" strokeDasharray="0" vectorEffect="non-scaling-stroke" />
          <rect x={x(a) - 3.5} y={y(data[a].l) - 3.5} width="7" height="7" style={{ fill: T.paper, stroke: T.ink }} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          <rect x={x(b) - 3.5} y={y(data[b].l) - 3.5} width="7" height="7" style={{ fill: T.paper, stroke: T.ink }} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        </>
      )}
    </svg>
  );
}

export function LineSvg({ data, width, height, label }: { data: number[]; width: number; height: number; label: string }) {
  const lo = Math.min(...data);
  const hi = Math.max(...data);
  const x = (i: number) => (i / (data.length - 1)) * width;
  const y = (v: number) => height - 4 - ((v - lo) / (hi - lo || 1)) * (height - 8);
  const line = data.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${width} ${height}`} width="100%" height={height} preserveAspectRatio="none" role="img" aria-label={label}>
      <polygon points={`0,${height} ${line} ${width},${height}`} style={{ fill: T.accent }} fillOpacity="0.08" />
      <polyline points={line} fill="none" style={{ stroke: T.accent }} strokeWidth="1.75" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
