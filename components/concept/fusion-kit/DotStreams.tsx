// context.dev's hero streams: diagonal bands of 12px-pitch dots, hollow and filled, grey and cobalt, in the margins
// outside the rails. Static (nothing moves), and the same on server and client: the dots come from a fixed hash.

const PITCH = 12;
const R = 3.34;
const COLS = 26; // 312px, wider than any margin; the box clips it
const ROWS = 90; // 1080px

const hash = (x: number, y: number, seed: number) => {
  let h = (x * 374761393 + y * 668265263 + seed * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

type Dot = { cx: number; cy: number; fill: string; stroke: string };

// Two bands per side, each running from the inner edge at the top out to the page edge lower down.
function dots(seed: number, mirror: boolean): Dot[] {
  const out: Dot[] = [];
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const inner = mirror ? col : COLS - 1 - col; // 0 at the rail side
      const d = (((inner * 1.1 + row) % 46) + 46) % 46; // position across the diagonal band
      const edge = Math.abs(d - 9) / 9; // 0 at the band's middle, 1 at its edges
      const r = hash(col, row, seed);
      if (d > 18 || r > 0.78 - edge * 0.5) continue;
      const kind = hash(row, col, seed + 7);
      const cx = (mirror ? col : col) * PITCH + PITCH / 2;
      const cy = row * PITCH + PITCH / 2;
      if (kind < 0.5) out.push({ cx, cy, fill: "none", stroke: "rgba(37, 99, 235, 0.35)" });
      else if (kind < 0.8) out.push({ cx, cy, fill: "rgba(161, 161, 170, 0.22)", stroke: "none" });
      else if (kind < 0.94) out.push({ cx, cy, fill: "rgba(37, 99, 235, 0.45)", stroke: "none" });
      else out.push({ cx, cy, fill: "#2563eb", stroke: "none" });
    }
  }
  return out;
}

const LEFT = dots(11, false);
const RIGHT = dots(29, true);

function Field({ list, side }: { list: Dot[]; side: "l" | "r" }) {
  return (
    <div className={`fx-streams fx-streams-${side}`} aria-hidden="true">
      <svg width={COLS * PITCH} height={ROWS * PITCH} className={`absolute top-0 ${side === "l" ? "right-0" : "left-0"}`}>
        {list.map((d) => (
          <circle key={`${d.cx}:${d.cy}`} cx={d.cx} cy={d.cy} r={d.stroke === "none" ? R : R - 0.5} fill={d.fill} stroke={d.stroke} strokeWidth={1} />
        ))}
      </svg>
    </div>
  );
}

/** Both margins' dot streams. RailSection's streams prop puts them in a hero. */
export default function DotStreams() {
  return (
    <>
      <Field list={LEFT} side="l" />
      <Field list={RIGHT} side="r" />
    </>
  );
}
