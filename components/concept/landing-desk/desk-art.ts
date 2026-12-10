// The desk instrument, built once on the server: every static path of the hero figure.
// World units are about 1 px of the real thing: x and y on the floor, z up. The live
// component (DeskFigure.tsx) only moves what this file tags with data-part.
import * as k from "./iso-kit";
import * as G from "./lathe.mjs";
import type { Flat, Plan, Point3, Projection } from "./iso-kit";

export const WIDTH = 1000;
export const HEIGHT = 600;

// ---- layout ------------------------------------------------------------------------------
const PLATE: Plan = { x: -250, y: -112, w: 500, d: 276, r: 12 };
const PLATE_H = 10;
const FOOT_H = 6;

// Monitor: foot, neck, case; the screen faces +y
const FOOT: Plan = { x: -48, y: -82, w: 96, d: 48, r: 9 };
const NECK: Plan = { x: -9, y: -78, w: 18, d: 10, r: 3 };
const CASE: Plan = { x: -106, y: -72, w: 212, d: 14, r: 5 };
const CASE_Z0 = 40;
const CASE_Z1 = 168;
const FRONT = CASE.y + CASE.d; // -58
const BEZEL = { x0: -100, x1: 100, z0: 47, z1: 162, r: 4, depth: 1 };
export const GLASS = { x0: -96, x1: 96, z0: 51, z1: 158, r: 3, depth: 2.4 };

// Keyboard
const KB: Plan = { x: -84, y: -4, w: 168, d: 64, r: 5 };
const KB_Z = 1.6;
const KB_TOP = 8.4;
const U = 9.6;
const KEYS_X = -U * 7.5;
const KEYS_Y = KB.y + 6;
const ROWS: [string, number][][] = [
  [["esc", 1], ["1", 1], ["2", 1], ["3", 1], ["4", 1], ["5", 1], ["6", 1], ["7", 1], ["8", 1], ["9", 1], ["0", 1], ["-", 1], ["=", 1], ["del", 2]],
  [["tab", 1.5], ["q", 1], ["w", 1], ["e", 1], ["r", 1], ["t", 1], ["y", 1], ["u", 1], ["i", 1], ["o", 1], ["p", 1], ["[", 1], ["]", 1], ["\\", 1.5]],
  [["caps", 1.75], ["a", 1], ["s", 1], ["d", 1], ["f", 1], ["g", 1], ["h", 1], ["j", 1], ["k", 1], ["l", 1], [";", 1], ["'", 1], ["enter", 2.25]],
  [["shift", 2.25], ["z", 1], ["x", 1], ["c", 1], ["v", 1], ["b", 1], ["n", 1], ["m", 1], [",", 1], [".", 1], ["/", 1], ["shift2", 2.75]],
  [["ctrl", 1.25], ["alt", 1.25], ["cmd", 1.5], ["space", 7], ["cmd2", 1.5], ["alt2", 1.25], ["fn", 1.25]],
];
const ROW_H = [5.4, 5, 4.6, 4.2, 3.8];

// Watchlist cabinet with three drawers, the top one opens
const CAB: Plan = { x: -232, y: -66, w: 98, d: 98, r: 4 };
const CAB_Z1 = 80;
const CAB_FRONT = CAB.y + CAB.d; // 32
const DRAWERS = [
  { z0: 6, z1: 28 },
  { z0: 30.5, z1: 52.5 },
  { z0: 55, z1: 77 },
];
const OPENING = { x0: -225, x1: -141, z0: 56.2, z1: 75.8 };
export const DRAWER_TRAVEL = 46;

// Phone on a dock on top of the cabinet
const DOCK: Plan = { x: -208, y: -40, w: 50, d: 24, r: 5 };
const PHONE: Plan = { x: -203.5, y: -30, w: 41, d: 5, r: 3 };
const PHONE_Z0 = 86;
const PHONE_Z1 = 166;
export const PHONE_GLASS = { x0: -200.5, x1: -165.5, z0: 92, z1: 160, r: 3 };
const PHONE_FRONT = PHONE.y + PHONE.d;

// Sentiment meter on a riser
const RISER: Plan = { x: 122, y: -62, w: 84, d: 46, r: 5 };
const METER: Plan = { x: 126, y: -58, w: 76, d: 38, r: 6 };
const METER_Z0 = 6;
const METER_Z1 = 74;
const METER_FRONT = METER.y + METER.d; // -20
export const DIAL = { x0: 133, x1: 195, z0: 28, z1: 67, r: 4, depth: 3 };
export const PIVOT = { x: 164, z: 31 };

// News printer and its paper strip
const PRINTER: Plan = { x: 180, y: 24, w: 54, d: 44, r: 6 };
const PRINTER_Z1 = 34;
const PRINTER_FRONT = PRINTER.y + PRINTER.d;
const SLOT = { x0: 186, x1: 226, z0: 6, z1: 9.5 };
export const PAPER = { x0: 188, x1: 224, y0: PRINTER_FRONT, y1: PRINTER_FRONT + 74 };

// Alert bell
const BELL = { x: 136, y: 116, base: 21, dome: 17, domeH: 14 };

// In-tray with the Monday digest
const TRAY: Plan = { x: -44, y: 78, w: 84, d: 52, r: 4 };
const TRAY_H = 9;

// Self-hosted server tower, cabled to the monitor
const SERVER: Plan = { x: 214, y: -100, w: 30, d: 70, r: 4 };
const SERVER_Z1 = 78;
const SERVER_FRONT = SERVER.y + SERVER.d;

// Market selector knob, nine detents
const KNOB = { x: -132, y: 118, r: 13 };
export const MARKET_SPAN = (Math.PI * 4) / 3;
export const MARKET_FROM = -MARKET_SPAN / 2;

// Simple / Terminal slider on the monitor foot
const SLIDER = { x0: 14, x1: 40, y: -40, z: 4 };

export const P: Projection = k.fitProjection(
  [...k.boxCorners(PLATE, -PLATE_H - FOOT_H, 0), ...k.boxCorners(CASE, 0, CASE_Z1), ...k.boxCorners(PHONE, 0, PHONE_Z1)],
  WIDTH,
  HEIGHT,
  { pad: 26, azimuth: 52 },
);

// ---- helpers -----------------------------------------------------------------------------
const at = (point: Point3) => k.iso(point, P);
type Style = Parameters<typeof k.solidSvg>[1];
const S = (paths: k.SolidPaths, style?: Style) => k.solidSvg(paths, style);
const L = (d: string, style?: Parameters<typeof k.lineSvg>[1]) => k.lineSvg(d, style);
const D = (points: Flat[], style?: Parameters<typeof k.dotsSvg>[1]) => k.dotsSvg(points, style);
const byDepth = (points: [number, number][]) => [...points].sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));
export const planeOf = (y: number) => k.sideMatrix([0, y], 0, P, "left");
const flat = (x0: number, z0: number, x1: number, z1: number, r: number, steps = 6) =>
  k.pathOf(k.roundedPlan({ x: x0, y: z0, w: x1 - x0, d: z1 - z0, r }, steps).map(([u, z]) => [u, -z] as Flat), true);
const screws = (points: [number, number][], z: number, ring = 1.8) =>
  L(points.map(([x, y]) => k.ring(x, y, ring, z, P, 14)).join(""), { tone: "lo" }) + D(points.map(([x, y]) => at([x, y, z])), { size: 0.5 });
const sideSlot = (x: number, y: number, z0: number, z1: number, half = 0.8) =>
  k.pathOf(k.roundedPlan({ x: y - half, y: z0, w: half * 2, d: z1 - z0, r: half }, 4).map(([u, z]) => at([x, u, z])), true);

let clips = 0;
// A rounded opening in a +y face, with its inner walls shaded and whatever sits at the back
function recess(box: { x0: number; x1: number; z0: number; z1: number; r: number; depth: number }, y: number, back = "", backClass = "dk-well", inside = "") {
  const { x0, x1, z0, z1, r, depth } = box;
  const id = `dk-clip-${clips++}`;
  const ring = k.roundedPlan({ x: x0, y: z0, w: x1 - x0, d: z1 - z0, r }, 6);
  const cx = (x0 + x1) / 2;
  const cz = (z0 + z1) / 2;
  const { sinA } = k.cameraOf(P);
  const tops: string[] = [];
  const sides: string[][] = [[], [], [], []];
  ring.forEach(([ax, az], index) => {
    const [bx, bz] = ring[(index + 1) % ring.length];
    const length = Math.hypot(bx - ax, bz - az) || 1;
    let [nx, nz] = [(bz - az) / length, -(bx - ax) / length];
    if (nx * (cx - (ax + bx) / 2) + nz * (cz - (az + bz) / 2) < 0) [nx, nz] = [-nx, -nz];
    if (nx <= 0 && nz <= 0) return;
    const quad = k.pathOf([at([ax, y, az]), at([bx, y, bz]), at([bx, y - depth, bz]), at([ax, y - depth, az])], true);
    if (nz >= nx) tops.push(quad);
    else sides[Math.min(3, Math.max(0, Math.floor(((nx * -sinA + 1) / 2) * 4)))].push(quad);
  });
  const shape = flat(x0, z0, x1, z1, r);
  return [
    `<clipPath id="${id}"><path transform="${planeOf(y)}" d="${shape}"/></clipPath>`,
    `<g clip-path="url(#${id})">`,
    `<path class="iso-top" d="${tops.join("")}"/>`,
    ...sides.map((d, shade) => (d.length ? `<path class="iso-shade" data-shade="${shade}" d="${d.join("")}"/>` : "")),
    `<g transform="${planeOf(y - depth)}"><path class="${backClass}" d="${shape}"/>${back}<path class="iso-line" data-tone="faint" d="${shape}"/></g>`,
    inside,
    `</g>`,
    `<g transform="${planeOf(y)}"><path class="iso-line" data-tone="lo" d="${shape}"/></g>`,
  ].join("");
}

// ---- base plate --------------------------------------------------------------------------
function plate() {
  const out = [`<path class="iso-halo" d="${k.haloOf(PLATE, -PLATE_H - FOOT_H, PLATE_H, P)}"/>`];
  for (const [x, y] of byDepth(k.corners(PLATE, 26))) {
    out.push(S(k.cylinder(x, y, 8, -PLATE_H - FOOT_H, 1.8, P, 28), { tone: "lo" }));
    out.push(S(k.cylinder(x, y, 6.2, -PLATE_H - FOOT_H + 1.8, FOOT_H - 1.8, P, 28), { tone: "mid" }));
  }
  out.push(S(k.slabOf(PLATE, -PLATE_H, PLATE_H, P, 8, 1.6), { tone: "mid", inner: L(k.sideSeam(PLATE, -PLATE_H / 2, P, 8), { tone: "faint" }) }));
  out.push(L(k.planOutline(k.insetPlan(PLATE, 6), 0, P), { tone: "lo" }));
  out.push(screws(k.corners(PLATE, 12), 0, 2.4));
  // Ruler strip along the front edge, right of the nameplate
  const strip: Plan = { x: -60, y: PLATE.y + PLATE.d - 15, w: 160, d: 7, r: 1 };
  out.push(S(k.slabOf(strip, 0, 0.6, P, 3), { tone: "lo", crease: "none" }));
  const t = k.topTicks(strip.x + 4, strip.x + strip.w - 4, 4, 5, strip.y + 0.6, 0.6, [2, 3.6], P);
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
  // Nameplate: the one engraved label
  const label: Plan = { x: -236, y: PLATE.y + PLATE.d - 26, w: 74, d: 16, r: 1.6 };
  out.push(S(k.slabOf(label, 0, 0.9, P, 3), { tone: "lo", crease: "none" }));
  out.push(L(k.planOutline(k.insetPlan(label, 1.6), 0.9, P, 3), { tone: "faint" }));
  out.push(k.faceTextSvg(k.topMatrix([label.x + 6, label.y + 10.2], 0.9, P), "OPENSTOCK", { size: 5.4, tone: "mid" }));
  out.push(D([at([label.x + label.w - 4, label.y + 4, 0.9]), at([label.x + label.w - 4, label.y + label.d - 4, 0.9])], { size: 0.45 }));
  return out.join("");
}

// ---- monitor -----------------------------------------------------------------------------
function monitor() {
  const out = [`<path class="iso-halo" d="${k.haloOf(FOOT, 0, 4, P)}"/>`];
  out.push(S(k.slabOf(FOOT, 0, 4, P, 8, 1), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(FOOT, 3), 4, P, 8), { tone: "faint" }));
  // Simple / Terminal slider in a slot on the foot
  const track: Plan = { x: SLIDER.x0 - 3, y: SLIDER.y - 3, w: SLIDER.x1 - SLIDER.x0 + 6, d: 6, r: 3 };
  out.push(S(k.slabOf(track, 4, 0.3, P, 4), { tone: "lo", crease: "none" }));
  out.push(L(k.planOutline(k.insetPlan(track, 1.6), 4.3, P, 4), { tone: "faint" }));
  out.push(D([at([SLIDER.x0, SLIDER.y + 5.2, 4]), at([SLIDER.x1, SLIDER.y + 5.2, 4])], { size: 0.55, tone: "hi" }));
  out.push(
    `<g data-part="slider">${S(k.slabOf({ x: SLIDER.x0 - 3.5, y: SLIDER.y - 2.4, w: 7, d: 4.8, r: 1.4 }, 4.3, 3.4, P, 3, 0.4), { tone: "hi", lit: true })}${L(
      k.lineOnTop([SLIDER.x0, SLIDER.y - 1.4], [SLIDER.x0, SLIDER.y + 1.4], 7.7, P),
      { tone: "mid" },
    )}</g>`,
  );
  // Neck with a cable clip
  out.push(S(k.slabOf(NECK, 4, CASE_Z0 + 8 - 4, P, 3, 0.5), { tone: "mid" }));
  out.push(S(k.slabOf({ x: NECK.x + 2, y: NECK.y - 2, w: NECK.w - 4, d: 2, r: 0.8 }, 18, 6, P, 2), { tone: "lo" }));
  // Case with a top vent field, a side button column and the bezel
  out.push(S(k.slabOf(CASE, CASE_Z0, CASE_Z1 - CASE_Z0, P, 6, 1.2), { tone: "mid", inner: L(k.sideSeam(CASE, CASE_Z0 + 4, P, 6), { tone: "faint" }) }));
  out.push(L(Array.from({ length: 16 }, (_, i) => k.planOutline({ x: -60 + i * 7.6, y: CASE.y + 4.2, w: 3.2, d: 5.6, r: 1.6 }, CASE_Z1, P, 3)).join(""), { tone: "faint" }));
  out.push(L([0, 1, 2].map((i) => sideSlot(CASE.x + CASE.w, CASE.y + 7, 62 + i * 9, 68 + i * 9, 1.1)).join(""), { tone: "lo" }));
  out.push(screen());
  // Chin: status LED and a hairline under the bezel
  out.push(`<g data-part="led">${D([at([BEZEL.x1 - 6, FRONT, 43.6])], { size: 0.9, tone: "hi" })}</g>`);
  return `<g data-part="monitor">${out.join("")}</g>`;
}

function screen() {
  // Everything on the glass is drawn in its own plane: local x, and -z down
  const g = GLASS;
  const grid: string[] = [];
  for (let z = 72; z <= 136; z += 16) grid.push(`M-90 ${-z}H44`);
  for (let x = -74; x <= 44; x += 24) grid.push(`M${x} -60V-140`);
  const tabs = [0, 1, 2]
    .map((i) => `<g data-tab="${i}"><path class="dk-tab" d="${flat(-90 + i * 30, 150, -62 + i * 30, 156.6, 1.4, 3)}"/><text class="dk-tx" x="${-86 + i * 30}" y="-151.4" font-size="3.6"></text></g>`)
    .join("");
  const quotes = Array.from({ length: 8 }, (_, i) => {
    const y = -(134 - i * 9.6);
    return `<g data-q="${i}"><text class="dk-tx" x="51" y="${y}" font-size="3.7"></text><text class="dk-tx" x="91" y="${y}" font-size="3.7" text-anchor="end"></text><text class="dk-ch" x="91" y="${y + 4}" font-size="2.9" text-anchor="end"></text></g>`;
  }).join("");
  const terminal = [
    `<path class="dk-grid" d="${grid.join("")}"/>`,
    tabs,
    `<text class="dk-tx dk-strong" data-t="sym" x="-90" y="-138.5" font-size="7.4"></text>`,
    `<text class="dk-tx" data-t="price" x="-90" y="-131.2" font-size="4.4"></text>`,
    `<text class="dk-ch" data-t="chg" x="-56" y="-131.2" font-size="4"></text>`,
    `<text class="dk-tx dk-dim" data-t="tf" x="44" y="-138.5" font-size="3.4" text-anchor="end">1D · SMA 20</text>`,
    `<g data-t="candles"></g>`,
    `<path class="dk-sma" data-t="sma" d=""/>`,
    `<path class="dk-last" data-t="last" d=""/>`,
    `<g data-t="vol"></g>`,
    `<path class="dk-rule" d="M47 -146H93M47 -55H93M47 -146V-55"/>`,
    `<text class="dk-tx dk-dim" x="51" y="-141" font-size="3">WATCHLIST</text>`,
    quotes,
  ].join("");
  const palette = [
    `<path class="dk-scrim" d="${flat(g.x0, g.z0, g.x1, g.z1, g.r)}"/>`,
    `<path class="dk-pal" d="${flat(-56, 74, 56, 140, 3)}"/>`,
    `<path class="dk-rule" d="M-56 -127H56"/>`,
    `<text class="dk-tx dk-dim" x="-50" y="-131.4" font-size="4.4">⌘K</text>`,
    `<text class="dk-tx dk-strong" data-t="query" x="-38" y="-131.4" font-size="4.4"></text>`,
    `<rect class="dk-caret" data-t="caret" x="-38" y="-135.4" width="0.8" height="5"/>`,
    ...Array.from({ length: 4 }, (_, i) => `<g data-r="${i}"><path class="dk-hit" d="${flat(-53, 117 - i * 10.6 - 7.8, 53, 117 - i * 10.6 + 2.4, 1.6, 3)}"/><text class="dk-tx" x="-48" y="${-(117 - i * 10.6 - 1.2)}" font-size="3.8"></text><text class="dk-tx dk-dim" x="49" y="${-(117 - i * 10.6 - 1.2)}" font-size="3.2" text-anchor="end"></text></g>`),
  ].join("");
  const simple = [
    `<text class="dk-tx dk-dim" x="-88" y="-146" font-size="3.6" data-t="s-name"></text>`,
    `<text class="dk-tx dk-strong" x="-88" y="-131" font-size="11" data-t="s-price"></text>`,
    `<text class="dk-ch" x="-88" y="-123" font-size="4.6" data-t="s-chg"></text>`,
    `<path class="dk-area" data-t="s-area" d=""/>`,
    `<path class="dk-sma" data-t="s-line" d=""/>`,
    `<path class="dk-rule" d="M-88 -62H88"/>`,
    ...["1D", "1W", "1M", "1Y"].map((tf, i) => `<g><path class="${i === 0 ? "dk-chip is-on" : "dk-chip"}" d="${flat(30 + i * 15, 141, 42 + i * 15, 148, 3.5, 4)}"/><text class="dk-tx" x="${36 + i * 15}" y="-143.2" font-size="3.2" text-anchor="middle">${tf}</text></g>`),
  ].join("");
  const back = [
    `<g data-part="screen">`,
    `<path class="dk-glow" d="${flat(-70, 70, 70, 140, 30, 10)}"/>`,
    `<g data-view="terminal">${terminal}</g>`,
    `<g data-view="simple" style="opacity:0">${simple}</g>`,
    `<g data-part="palette" style="opacity:0">${palette}</g>`,
    `</g>`,
  ].join("");
  return recess(BEZEL, FRONT, "", "dk-bezel", recess(GLASS, FRONT - BEZEL.depth, back, "dk-glass"));
}

// ---- keyboard ----------------------------------------------------------------------------
export const KEY_LIST: string[] = [];
function keyboard() {
  const out = [`<path class="iso-halo" d="${k.haloOf(KB, 0, 4, P)}"/>`];
  for (const [x, y] of byDepth(k.corners(KB, 8))) out.push(S(k.cylinder(x, y, 3, 0, KB_Z, P, 16), { tone: "lo" }));
  out.push(S(k.slabOf(KB, KB_Z, KB_TOP - KB_Z, P, 6, 1), { tone: "mid", inner: L(k.sideSeam(KB, KB_Z + 2.4, P, 6), { tone: "faint" }) }));
  const well: Plan = { x: KEYS_X - 1.6, y: KEYS_Y - 1.6, w: U * 15 + 3.2, d: U * 5 + 3.2, r: 2 };
  out.push(L(k.planOutline(well, KB_TOP, P, 4), { tone: "lo" }));
  out.push(D([at([KB.x + 4.5, KB.y + 3, KB_TOP]), at([KB.x + KB.w - 4.5, KB.y + 3, KB_TOP])], { size: 0.45 }));
  // Status lights on the right of the top row
  ROWS.forEach((row, r) => {
    let x = KEYS_X;
    for (const [code, width] of row) {
      const plan: Plan = { x: x + 0.75, y: KEYS_Y + r * U + 0.75, w: width * U - 1.5, d: U - 1.5, r: 1.5 };
      const h = ROW_H[r];
      const index = KEY_LIST.length;
      KEY_LIST.push(code);
      const hot = code === "cmd" || code === "k";
      const dish = k.planOutline(k.insetPlan(plan, code === "space" ? 2 : 1.7), KB_TOP + h, P, 3);
      const mark =
        code === "k"
          ? L(k.lineOnTop([plan.x + 2.4, plan.y + 2.2], [plan.x + 2.4, plan.y + 5.2], KB_TOP + h, P) + k.lineOnTop([plan.x + 4.6, plan.y + 2.2], [plan.x + 2.6, plan.y + 3.7], KB_TOP + h, P) + k.lineOnTop([plan.x + 2.6, plan.y + 3.7], [plan.x + 4.6, plan.y + 5.2], KB_TOP + h, P), { tone: "hi" })
          : code === "cmd"
            ? `<text class="dk-keycap" transform="${k.topMatrix([plan.x + plan.w / 2 - 2.2, plan.y + plan.d / 2 + 1.9], KB_TOP + h, P)}" font-size="5.4">⌘</text>`
            : "";
      out.push(`<g class="dk-key" data-key="${index}"${hot ? ' data-hot=""' : ""}>${S(k.slabOf(plan, KB_TOP, h, P, 3, 0.4), { tone: hot ? "hi" : "mid", crease: "faint", lit: hot })}${L(dish, { tone: "faint" })}${mark}</g>`);
      x += width * U;
    }
  });
  return `<g data-part="keyboard">${out.join("")}</g>`;
}

// ---- watchlist cabinet -------------------------------------------------------------------
function cabinet() {
  const out = [`<path class="iso-halo" d="${k.haloOf(CAB, 0, 8, P)}"/>`];
  out.push(S(k.slabOf(k.insetPlan(CAB, 3), 0, 4, P, 6), { tone: "lo" }));
  out.push(S(k.slabOf(CAB, 4, CAB_Z1 - 4, P, 6, 1.2), { tone: "mid" }));
  out.push(L(Array.from({ length: 7 }, (_, i) => sideSlot(CAB.x + CAB.w, CAB.y + 12 + i * 3.4, 54, 72)).join(""), { tone: "faint" }));
  // Opening behind the top drawer, dark inside
  out.push(`<g transform="${planeOf(CAB_FRONT)}"><path class="dk-dark" d="${flat(OPENING.x0, OPENING.z0, OPENING.x1, OPENING.z1, 1.4)}"/></g>`);
  // The two fixed drawers
  DRAWERS.slice(0, 2).forEach(({ z0, z1 }) => out.push(drawerFront(z0, z1, false)));
  return out.join("");
}

function drawerFront(z0: number, z1: number, live: boolean) {
  const panel: Plan = { x: CAB.x + 5, y: CAB_FRONT, w: CAB.w - 10, d: 2.2, r: 1 };
  const cx = panel.x + panel.w / 2;
  const out = [S(k.slabOf(panel, z0, z1 - z0, P, 3, 0.4), { tone: live ? "hi" : "mid", lit: live })];
  // Label holder: an inset frame with a card in it
  const holder = { x0: cx - 14, x1: cx + 14, z0: z0 + 11, z1: z0 + 18 };
  out.push(`<g transform="${planeOf(panel.y + panel.d)}"><path class="iso-line" data-tone="lo" d="${flat(holder.x0, holder.z0, holder.x1, holder.z1, 0.8, 3)}"/><path class="dk-card" d="${flat(holder.x0 + 1.2, holder.z0 + 1.2, holder.x1 - 1.2, holder.z1 - 1.2, 0.4, 2)}"/>${live ? `<path class="iso-line" data-tone="mid" data-free="" d="M${holder.x0 + 3} ${-(holder.z0 + 3.4)}H${holder.x0 + 17}"/>` : ""}</g>`);
  out.push(D([at([holder.x0 - 2, panel.y + panel.d, holder.z0 + 3.5]), at([holder.x1 + 2, panel.y + panel.d, holder.z0 + 3.5])], { size: 0.45 }));
  // Pull: two posts and a bar
  const py = panel.y + panel.d;
  for (const x of [cx - 10, cx + 10]) out.push(S(k.slabOf({ x: x - 1.4, y: py, w: 2.8, d: 3, r: 0.8 }, z0 + 5, 2.8, P, 2), { tone: "mid" }));
  out.push(S(k.slabOf({ x: cx - 12, y: py + 3, w: 24, d: 2.2, r: 1 }, z0 + 4.8, 3.2, P, 3, 0.3), { tone: live ? "hi" : "mid" }));
  return out.join("");
}

// The top drawer: a box with ten index cards, clipped to the opening, and its front
function drawer() {
  const { z0, z1 } = DRAWERS[2];
  const depth = 70;
  const box: Plan = { x: OPENING.x0 + 2, y: CAB_FRONT - depth, w: OPENING.x1 - OPENING.x0 - 4, d: depth, r: 1 };
  const inner = k.insetPlan(box, 1.6);
  const id = "dk-drawer-clip";
  // The region the box may show in: in front of the cabinet face, inside the opening's section
  const hull = [
    ...[OPENING.x0, OPENING.x1].flatMap((x) => [OPENING.z0, OPENING.z1].flatMap((z) => [at([x, CAB_FRONT, z]), at([x, CAB_FRONT + DRAWER_TRAVEL + 4, z])])),
  ];
  const clip = `<clipPath id="${id}"><path d="${k.pathOf(convexHull(hull), true)}"/></clipPath>`;
  const parts: string[] = [];
  parts.push(S(k.slabOf(box, OPENING.z0 + 0.4, 1.4, P, 2), { tone: "lo" }));
  // Back and side walls as thin slabs; the near wall is the panel
  parts.push(S(k.slabOf({ x: box.x, y: box.y, w: box.w, d: 1.6, r: 0.6 }, OPENING.z0 + 1.8, 13, P, 2), { tone: "mid" }));
  parts.push(S(k.slabOf({ x: box.x, y: box.y, w: 1.6, d: box.d, r: 0.6 }, OPENING.z0 + 1.8, 13, P, 2), { tone: "mid" }));
  // Ten named lists: index cards with staggered tabs, front to back; the first is the starred list
  const cards: string[] = [];
  for (let i = 9; i >= 0; i--) {
    const y = CAB_FRONT - 8 - i * 5.6;
    const card: Plan = { x: inner.x + 2, y, w: inner.w - 4, d: 0.9, r: 0.3 };
    const tab: Plan = { x: inner.x + 4 + ((i * 17) % 52), y, w: 14, d: 0.9, r: 0.3 };
    const hot = i === 0;
    cards.push(`<g data-card="${i}">${S(k.slabOf(card, OPENING.z0 + 1.8, 13.2, P, 2), { tone: hot ? "hi" : "mid", lit: hot, crease: "none" })}${S(k.slabOf(tab, OPENING.z0 + 15, 3.2, P, 2), { tone: hot ? "hi" : "lo", lit: hot, crease: "none" })}</g>`);
  }
  parts.push(...cards);
  parts.push(S(k.slabOf({ x: box.x + box.w - 1.6, y: box.y, w: 1.6, d: box.d, r: 0.6 }, OPENING.z0 + 1.8, 13, P, 2), { tone: "mid" }));
  return `${clip}<g data-part="drawer"><g clip-path="url(#${id})"><g data-part="drawer-box">${parts.join("")}</g></g><g data-part="drawer-front">${drawerFront(z0, z1, true)}</g></g>`;
}

function convexHull(points: Flat[]): Flat[] {
  const pts = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: Flat, a: Flat, b: Flat) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower: Flat[] = [];
  for (const p of pts) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop();
    lower.push(p);
  }
  const upper: Flat[] = [];
  for (const p of [...pts].reverse()) {
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop();
    upper.push(p);
  }
  return [...lower.slice(0, -1), ...upper.slice(0, -1)];
}

function phone() {
  const out = [S(k.slabOf(DOCK, CAB_Z1, 6, P, 5, 0.6), { tone: "lo" })];
  out.push(L(k.planOutline({ x: PHONE.x - 1.5, y: PHONE.y - 1.5, w: PHONE.w + 3, d: PHONE.d + 3, r: 3.6 }, CAB_Z1 + 6, P, 4), { tone: "faint" }));
  out.push(S(k.slabOf(PHONE, PHONE_Z0, PHONE_Z1 - PHONE_Z0, P, 6, 0.6), { tone: "mid" }));
  out.push(L([0, 1].map((i) => sideSlot(PHONE.x + PHONE.w, PHONE.y + 2.5, 138 - i * 12, 146 - i * 12, 0.9)).join(""), { tone: "lo" }));
  const g = PHONE_GLASS;
  const screenArt = [
    `<path class="dk-glass" d="${flat(g.x0, g.z0, g.x1, g.z1, g.r)}"/>`,
    `<path class="dk-pill" d="${flat(-186, 156, -180, 157.6, 0.8, 2)}"/>`,
    `<text class="dk-tx dk-dim" x="${g.x0 + 3}" y="-149" font-size="2.6" data-t="p-name"></text>`,
    `<text class="dk-tx dk-strong" x="${g.x0 + 3}" y="-142" font-size="5.2" data-t="p-price"></text>`,
    `<text class="dk-ch" x="${g.x0 + 3}" y="-137.6" font-size="2.6" data-t="p-chg"></text>`,
    `<path class="dk-area" data-t="p-area" d=""/>`,
    `<path class="dk-sma" data-t="p-line" d=""/>`,
    ...Array.from({ length: 3 }, (_, i) => `<g data-pq="${i}"><path class="dk-rule" d="M${g.x0 + 3} ${-(118 - i * 8)}H${g.x1 - 3}"/><text class="dk-tx" x="${g.x0 + 3}" y="${-(113.6 - i * 8)}" font-size="2.6"></text><text class="dk-ch" x="${g.x1 - 3}" y="${-(113.6 - i * 8)}" font-size="2.6" text-anchor="end"></text></g>`),
  ].join("");
  out.push(`<g transform="${planeOf(PHONE_FRONT)}" data-part="phone-screen">${screenArt}<path class="iso-line" data-tone="lo" d="${flat(g.x0, g.z0, g.x1, g.z1, g.r)}"/></g>`);
  return `<g data-part="phone">${out.join("")}</g>`;
}

// ---- sentiment meter ---------------------------------------------------------------------
export const SOURCES = ["Reddit", "X", "News", "Polymarket"];
function meter() {
  const out = [`<path class="iso-halo" d="${k.haloOf(RISER, 0, 6, P)}"/>`];
  out.push(S(k.slabOf(RISER, 0, METER_Z0, P, 6, 0.8), { tone: "lo" }));
  for (const [x, y] of byDepth(k.corners(RISER, 4))) out.push(D([at([x, y, METER_Z0])], { size: 0.5 }));
  out.push(S(k.slabOf(METER, METER_Z0, METER_Z1 - METER_Z0, P, 6, 1), { tone: "mid", inner: L(k.sideSeam(METER, METER_Z1 - 5, P, 6), { tone: "faint" }) }));
  out.push(L(Array.from({ length: 6 }, (_, i) => sideSlot(METER.x + METER.w, METER.y + 8 + i * 3.6, 30, 56)).join(""), { tone: "faint" }));
  // Zero-adjust knob on the side
  out.push(S(k.slabOf({ x: METER.x + METER.w, y: METER.y + 26, w: 2, d: 6, r: 1 }, 16, 6, P, 2), { tone: "lo" }));
  // Dial face: a bearish-to-bullish arc with ticks, in the face plane
  const R = 26;
  const arc = (r: number, a0: number, a1: number) => {
    const pts: string[] = [];
    for (let i = 0; i <= 40; i++) {
      const a = a0 + ((a1 - a0) * i) / 40;
      pts.push(`${(PIVOT.x + Math.sin(a) * r).toFixed(2)} ${(-(PIVOT.z + Math.cos(a) * r)).toFixed(2)}`);
    }
    return `M${pts.join("L")}`;
  };
  const A = (50 * Math.PI) / 180;
  const ticks: string[] = [];
  const majors: string[] = [];
  for (let i = 0; i <= 20; i++) {
    const a = -A + (2 * A * i) / 20;
    const big = i % 5 === 0;
    const r0 = R - (big ? 4.6 : 2.6);
    const seg = `M${(PIVOT.x + Math.sin(a) * r0).toFixed(2)} ${(-(PIVOT.z + Math.cos(a) * r0)).toFixed(2)}L${(PIVOT.x + Math.sin(a) * R).toFixed(2)} ${(-(PIVOT.z + Math.cos(a) * R)).toFixed(2)}`;
    (big ? majors : ticks).push(seg);
  }
  const face = [
    `<path class="dk-bear" d="${arc(R + 1.6, -A, -A * 0.3)}"/>`,
    `<path class="dk-bull" d="${arc(R + 1.6, A * 0.3, A)}"/>`,
    `<path class="iso-line" data-tone="mid" d="${arc(R, -A, A)}"/>`,
    `<path class="iso-line" data-tone="lo" d="${ticks.join("")}"/>`,
    `<path class="iso-line" data-tone="hi" d="${majors.join("")}"/>`,
    `<g data-part="needle"><path class="dk-needle" d="M${PIVOT.x} ${-PIVOT.z + 3}L${PIVOT.x} ${-(PIVOT.z + R - 1)}"/></g>`,
    `<circle class="dk-hub" cx="${PIVOT.x}" cy="${-PIVOT.z}" r="2.2"/>`,
    `<circle class="dk-hub-in" cx="${PIVOT.x}" cy="${-PIVOT.z}" r="0.8"/>`,
  ].join("");
  out.push(recess(DIAL, METER_FRONT, face, "dk-face"));
  // Four source lamps under the window
  SOURCES.forEach((_, i) => {
    const x = DIAL.x0 + 9 + i * 14.6;
    out.push(`<g transform="${planeOf(METER_FRONT)}"><circle class="dk-lamp-ring" cx="${x}" cy="-17" r="2.6"/><circle class="dk-lamp" data-lamp="${i}" cx="${x}" cy="-17" r="1.5"/></g>`);
  });
  out.push(D([at([METER.x + 5, METER_FRONT, METER_Z1 - 9]), at([METER.x + METER.w - 5, METER_FRONT, METER_Z1 - 9]), at([METER.x + 5, METER_FRONT, METER_Z0 + 4]), at([METER.x + METER.w - 5, METER_FRONT, METER_Z0 + 4])], { size: 0.5 }));
  return `<g data-part="meter">${out.join("")}</g>`;
}

// ---- news printer ------------------------------------------------------------------------
function printer() {
  const out = [`<path class="iso-halo" d="${k.haloOf(PRINTER, 0, 6, P)}"/>`];
  out.push(S(k.slabOf(k.insetPlan(PRINTER, 2.5), 0, 3, P, 6), { tone: "lo" }));
  out.push(S(k.slabOf(PRINTER, 3, PRINTER_Z1 - 3, P, 6, 1), { tone: "mid", inner: L(k.sideSeam(PRINTER, 14, P, 6), { tone: "faint" }) }));
  // Paper roll lid on top with a hinge line and a tear bar
  const lid: Plan = { x: PRINTER.x + 6, y: PRINTER.y + 6, w: PRINTER.w - 12, d: 26, r: 4 };
  out.push(S(k.slabOf(lid, PRINTER_Z1, 1.4, P, 5, 0.5), { tone: "mid" }));
  out.push(L(k.lineOnTop([lid.x + 4, lid.y + 4], [lid.x + lid.w - 4, lid.y + 4], PRINTER_Z1 + 1.4, P), { tone: "lo", free: true }));
  out.push(S(k.slabOf({ x: PRINTER.x + 10, y: PRINTER.y + PRINTER.d - 9, w: PRINTER.w - 20, d: 3, r: 1.2 }, PRINTER_Z1, 2.2, P, 3, 0.4), { tone: "lo" }));
  // Feed button and a ready lamp on top
  out.push(S(k.cylinder(PRINTER.x + PRINTER.w - 10, PRINTER.y + PRINTER.d - 15, 3.2, PRINTER_Z1, 1.4, P, 20, 0.3), { tone: "mid" }));
  out.push(`<g data-part="print-led">${D([at([PRINTER.x + PRINTER.w - 10, PRINTER.y + 4.5, PRINTER_Z1])], { size: 0.8, tone: "hi" })}</g>`);
  // Slot on the front face
  out.push(`<g transform="${planeOf(PRINTER_FRONT)}"><path class="dk-dark" d="${flat(SLOT.x0, SLOT.z0, SLOT.x1, SLOT.z1, 1.2, 3)}"/><path class="iso-line" data-tone="lo" d="${flat(SLOT.x0, SLOT.z0, SLOT.x1, SLOT.z1, 1.2, 3)}"/></g>`);
  return `<g data-part="printer">${out.join("")}</g>`;
}

// The paper strip lies on the plate; its rows are rewritten live
function paper() {
  const { x0, x1, y0, y1 } = PAPER;
  const out = [S(k.slabOf({ x: x0, y: y0, w: x1 - x0, d: y1 - y0, r: 0.4 }, 0, 0.4, P, 2), { tone: "hi", crease: "none", className: "dk-paper" })];
  // Each printed item is laid flat on the strip with topMatrix: a score box and two rule lines
  const rows = [0, 1, 2].map((i) => {
    const y = y1 - 8 - i * 22;
    return `<g data-news="${i}" transform="${k.topMatrix([x0, y], 0.4, P)}"><rect class="dk-score" x="3" y="-5.6" width="9" height="7" rx="1"/><text class="dk-score-tx" x="7.5" y="-0.4" font-size="5" text-anchor="middle"></text><path class="dk-print" data-w="0" d="M15 -3.4H${x1 - x0 - 3}"/><path class="dk-print" data-w="1" d="M15 0.2H${x1 - x0 - 10}"/></g>`;
  });
  out.push(...rows);
  return `<g data-part="paper">${out.join("")}</g>`;
}

// ---- alert bell --------------------------------------------------------------------------
function bell() {
  const { x, y, base, dome, domeH } = BELL;
  const out = [`<path class="iso-halo" d="${k.haloOf({ x: x - base, y: y - base, w: base * 2, d: base * 2, r: base }, 0, 4, P)}"/>`];
  out.push(S(k.cylinder(x, y, base, 0, 3, P, 64, 0.6), { tone: "lo" }));
  out.push(S(k.cylinder(x, y, base - 3, 3, 2.4, P, 56, 0.5), { tone: "mid" }));
  out.push(L(k.radialTicks(x, y, base - 0.8, 24, 6, 3, [1, 1.8], P).minor, { tone: "faint" }));
  // Dome: an ellipsoid turned on the lathe
  const F = G.frameOf([x, y, 5.4], [0, 0, 1], [1, 0, 0], [0, 1, 0]);
  const profile: [number, number, number?][] = [];
  const N = 26;
  for (let i = 0; i <= N; i++) {
    const s = (domeH * i) / N;
    profile.push([s, dome * Math.sqrt(Math.max(0, 1 - (s / domeH) ** 2)), 1]);
  }
  const slope = (s: number) => {
    const t = Math.min(s / domeH, 0.985);
    return (-dome * t) / (domeH * Math.sqrt(1 - t * t));
  };
  const domePaths = G.solidOf(profile, F, P, { smooth: { slope } });
  out.push(`<g data-part="bell-dome">${S(domePaths, { tone: "hi" })}</g>`);
  // Striker: stem and button, pressed on an alert
  const top = 5.4 + domeH;
  out.push(
    `<g data-part="striker">${S(k.cylinder(x, y, 1.3, top - 1, 4.2, P, 16), { tone: "mid" })}${S(k.cylinder(x, y, 4.2, top + 3.2, 2, P, 28, 0.4), { tone: "hi", lit: true })}</g>`,
  );
  return `<g data-part="bell">${out.join("")}</g>`;
}

// ---- market knob -------------------------------------------------------------------------
function knob() {
  const { x, y, r } = KNOB;
  const out = [`<path class="iso-halo" d="${k.haloOf({ x: x - r - 6, y: y - r - 6, w: (r + 6) * 2, d: (r + 6) * 2, r: r + 6 }, 0, 3, P)}"/>`];
  out.push(S(k.cylinder(x, y, r + 7, 0, 1.6, P, 64, 0.5), { tone: "lo" }));
  const t = k.radialTicks(x, y, r + 6.2, 8, 1, 1.6, [2, 3.4], P, MARKET_FROM, MARKET_SPAN);
  out.push(L(t.major, { tone: "mid" }));
  out.push(`<g data-part="knob-dots">${D(Array.from({ length: 9 }, (_, i) => {
    const a = MARKET_FROM + (MARKET_SPAN * i) / 8;
    return at([x + Math.sin(a) * (r + 2.4), y - Math.cos(a) * (r + 2.4), 1.6]);
  }), { size: 0.6, tone: "hi" })}</g>`);
  out.push(S(k.cylinder(x, y, r, 1.6, 8, P, 64, 0.6), { tone: "mid" }));
  out.push(L(k.knurl(x, y, r, 2.4, 8.8, 72, P, 0.3), { tone: "lo" }));
  out.push(L(k.sideArc(x, y, r, 2.4, P, 40), { tone: "faint" }));
  out.push(L(k.ring(x, y, r - 2.4, 9.6, P, 48), { tone: "faint" }));
  // The pointer is drawn in the knob's top plane and turned by the live code
  out.push(`<g data-part="knob-top" transform="${k.topMatrix([x, y], 9.6, P)}"><g data-part="pointer"><path class="dk-pointer" d="M0 2.6L0 ${-(r - 3)}"/><circle class="dk-hub-in" cx="0" cy="${-(r - 5.5)}" r="1"/></g></g>`);
  return `<g data-part="knob">${out.join("")}</g>`;
}

// ---- in-tray -----------------------------------------------------------------------------
function tray() {
  const out = [`<path class="iso-halo" d="${k.haloOf(TRAY, 0, 4, P)}"/>`];
  const t = TRAY;
  out.push(S(k.slabOf(t, 0, 1.6, P, 4, 0.4), { tone: "lo" }));
  // Back and left walls first, then the envelopes, then the right wall and the front lip
  out.push(S(k.slabOf({ x: t.x, y: t.y, w: t.w, d: 2, r: 0.8 }, 1.6, TRAY_H - 1.6, P, 2, 0.3), { tone: "mid" }));
  out.push(S(k.slabOf({ x: t.x, y: t.y, w: 2, d: t.d, r: 0.8 }, 1.6, TRAY_H - 1.6, P, 2, 0.3), { tone: "mid" }));
  const env = (dx: number, dy: number, z: number, hot: boolean) => {
    const e: Plan = { x: t.x + 6 + dx, y: t.y + 7 + dy, w: t.w - 14, d: t.d - 16, r: 0.6 };
    const top = z + 0.8;
    const flap = k.onTop([[e.x + 0.6, e.y + 0.6], [e.x + e.w / 2, e.y + e.d * 0.55], [e.x + e.w - 0.6, e.y + 0.6]], top, P);
    const stamp: Plan = { x: e.x + e.w - 11, y: e.y + e.d - 10, w: 7, d: 7, r: 0.5 };
    return `<g${hot ? ' data-part="envelope"' : ""}>${S(k.slabOf(e, z, 0.8, P, 2), { tone: hot ? "hi" : "mid", lit: hot, crease: "none", className: "dk-env" })}${L(flap, { tone: hot ? "mid" : "lo" })}${hot ? L(k.planOutline(stamp, top, P, 2), { tone: "mid" }) + L(k.lineOnTop([e.x + 6, e.y + e.d - 8], [e.x + 26, e.y + e.d - 8], top, P) + k.lineOnTop([e.x + 6, e.y + e.d - 5], [e.x + 18, e.y + e.d - 5], top, P), { tone: "lo", free: true }) : ""}</g>`;
  };
  out.push(env(2.4, -1.6, 1.6, false), env(0, 0, 2.4, true));
  out.push(S(k.slabOf({ x: t.x + t.w - 2, y: t.y, w: 2, d: t.d, r: 0.8 }, 1.6, TRAY_H - 1.6, P, 2, 0.3), { tone: "mid" }));
  // Front lip with a finger notch
  const lip: Plan = { x: t.x, y: t.y + t.d - 2, w: t.w, d: 2, r: 0.8 };
  out.push(S(k.slabOf(lip, 1.6, TRAY_H - 4.6, P, 2, 0.3), { tone: "mid" }));
  out.push(`<g transform="${planeOf(t.y + t.d)}"><path class="iso-line" data-tone="lo" d="M${t.x + t.w / 2 - 9} ${-(TRAY_H - 3)}A9 3.6 0 0 0 ${t.x + t.w / 2 + 9} ${-(TRAY_H - 3)}"/></g>`);
  return `<g data-part="tray">${out.join("")}</g>`;
}

// ---- server ------------------------------------------------------------------------------
function server() {
  const sv = SERVER;
  const out = [`<path class="iso-halo" d="${k.haloOf(sv, 0, 8, P)}"/>`];
  for (const [x, y] of byDepth(k.corners(sv, 5))) out.push(S(k.cylinder(x, y, 2.6, 0, 2, P, 16), { tone: "lo" }));
  out.push(S(k.slabOf(sv, 2, SERVER_Z1 - 2, P, 5, 1), { tone: "mid", inner: L(k.sideSeam(sv, SERVER_Z1 - 6, P, 5), { tone: "faint" }) }));
  // Side vents run the full height of a panel on the +x face
  out.push(L(Array.from({ length: 9 }, (_, i) => sideSlot(sv.x + sv.w, sv.y + 10 + i * 5.6, 14, 62, 1)).join(""), { tone: "faint" }));
  // Top grille
  out.push(L(k.planOutline(k.insetPlan(sv, 4), SERVER_Z1, P, 4), { tone: "faint" }));
  out.push(D(k.dotGrid(sv.x + 8, sv.y + 9, 4, 12, 4.4, SERVER_Z1, P), { size: 0.45, tone: "lo" }));
  // Front: three drive bays, each with a lamp, and a power ring
  const f = SERVER_FRONT;
  const bays = [0, 1, 2].map((i) => {
    const z0 = 44 - i * 11;
    return `<path class="dk-bay" d="${flat(sv.x + 4, z0, sv.x + sv.w - 4, z0 + 8, 1, 3)}"/><path class="iso-line" data-tone="lo" d="${flat(sv.x + 4, z0, sv.x + sv.w - 4, z0 + 8, 1, 3)}"/><path class="iso-line" data-tone="faint" d="M${sv.x + 7} ${-(z0 + 4)}H${sv.x + sv.w - 11}"/><circle class="dk-bay-led" data-bay="${i}" cx="${sv.x + sv.w - 7.5}" cy="${-(z0 + 4)}" r="0.9"/>`;
  });
  out.push(`<g transform="${planeOf(f)}">${bays.join("")}<circle class="dk-lamp-ring" cx="${sv.x + sv.w / 2}" cy="${-66}" r="3"/><path class="iso-line" data-tone="hi" d="M${sv.x + sv.w / 2} ${-67.8}V${-65.6}"/></g>`);
  out.push(D([at([sv.x + 3.4, f, 8]), at([sv.x + sv.w - 3.4, f, 8]), at([sv.x + 3.4, f, SERVER_Z1 - 4]), at([sv.x + sv.w - 3.4, f, SERVER_Z1 - 4])], { size: 0.45 }));
  // Network port low on the front, where the cable starts
  out.push(`<g transform="${planeOf(f)}"><path class="dk-dark" d="${flat(sv.x + 11, 6, sv.x + 19, 11, 0.6, 2)}"/><path class="iso-line" data-tone="lo" d="${flat(sv.x + 11, 6, sv.x + 19, 11, 0.6, 2)}"/></g>`);
  return `<g data-part="server">${out.join("")}</g>`;
}

// ---- cables ------------------------------------------------------------------------------
function cables() {
  // Keyboard cord to the monitor foot, lying on the plate
  const pts: Point3[] = [
    [KB.x + 30, KB.y, 3.4],
    [KB.x + 30, KB.y - 6, 1.4],
    [-30, -22, 1.4],
    [-24, FOOT.y + FOOT.d + 0.5, 1.4],
  ];
  const cord = `<path class="iso-line dk-cord" data-tone="mid" d="${k.pathOf(pts.map(at))}"/>`;
  const ends = D([at(pts[0]), at(pts[pts.length - 1])], { size: 1, tone: "mid" });
  // Network cable from the server port, along the floor in front of the meter, to the monitor foot
  const sx = SERVER.x + 15;
  const net: Point3[] = [
    [sx, SERVER_FRONT, 8.5],
    [sx, SERVER_FRONT + 4, 1.2],
    [sx, -6, 1.2],
    [114, -6, 1.2],
    [114, -46, 1.2],
    [FOOT.x + FOOT.w + 0.5, -46, 1.2],
  ];
  const line = `<path class="iso-line dk-cord" data-tone="lo" d="${k.pathOf(G.fillet(net, 4, 5).map(at))}"/>`;
  const netEnds = D([at(net[0]), at(net[net.length - 1])], { size: 1, tone: "mid" });
  return cord + ends + line + netEnds;
}

// ---- zoom targets ------------------------------------------------------------------------
type Box = [number, number, number, number];
function boxOf(points: Point3[], pad = 18): Box {
  const flats = points.map(at);
  const xs = flats.map((p) => p[0]);
  const ys = flats.map((p) => p[1]);
  const x0 = Math.min(...xs) - pad;
  const y0 = Math.min(...ys) - pad;
  return [x0, y0, Math.max(...xs) + pad - x0, Math.max(...ys) + pad - y0];
}

export const PARTS: Record<string, Box> = {
  all: [0, 0, WIDTH, HEIGHT],
  screen: boxOf([...k.boxCorners({ x: BEZEL.x0, y: FRONT, w: BEZEL.x1 - BEZEL.x0, d: 1, r: 0 }, BEZEL.z0, BEZEL.z1)], 22),
  keyboard: boxOf([...k.boxCorners(KB, 0, 14)], 24),
  meter: boxOf([...k.boxCorners(RISER, 0, METER_Z1)], 22),
  drawer: boxOf([...k.boxCorners(CAB, 0, CAB_Z1), [CAB.x, CAB_FRONT + DRAWER_TRAVEL + 8, 60]], 20),
  bell: boxOf([...k.boxCorners({ x: BELL.x - BELL.base, y: BELL.y - BELL.base, w: BELL.base * 2, d: BELL.base * 2, r: 0 }, 0, 28)], 30),
  printer: boxOf([...k.boxCorners(PRINTER, 0, PRINTER_Z1), [PAPER.x0, PAPER.y1, 0], [PAPER.x1, PAPER.y1, 0]], 18),
  tray: boxOf([...k.boxCorners(TRAY, 0, TRAY_H)], 26),
  server: boxOf([...k.boxCorners(SERVER, 0, SERVER_Z1), [114, -6, 0]], 16),
  knob: boxOf([...k.boxCorners({ x: KNOB.x - 22, y: KNOB.y - 22, w: 44, d: 44, r: 0 }, 0, 10)], 30),
  phone: boxOf([...k.boxCorners(DOCK, CAB_Z1, PHONE_Z1)], 22),
  views: boxOf([...k.boxCorners(FOOT, 0, 4), [BEZEL.x0, FRONT, 110], [BEZEL.x1, FRONT, 110]], 18),
};

// Screen-space vectors the live code moves parts along
export const MOVES = {
  keyDown: k.axisVector(P, [0, 0, -2.2]),
  drawer: k.axisVector(P, [0, DRAWER_TRAVEL, 0]),
  slider: k.axisVector(P, [SLIDER.x1 - SLIDER.x0, 0, 0]),
  striker: k.axisVector(P, [0, 0, -2.4]),
  paper: k.axisVector(P, [0, 22, 0]),
};

// ---- assemble ----------------------------------------------------------------------------
export function deskSvg() {
  KEY_LIST.length = 0;
  clips = 0;
  // Painter's order: the plate, then groups far to near
  const body = [plate(), monitor(), cables(), meter(), server(), cabinet(), drawer(), phone(), printer(), keyboard(), paper(), tray(), knob(), bell()];
  return k.figureSvg({
    width: WIDTH,
    height: HEIGHT,
    label:
      "An isometric drawing of a trader's desk instrument on a base plate: a monitor showing a live candle chart and a watchlist, a keyboard whose command and K keys open search, a cabinet whose top drawer holds ten index cards of named watchlists, a phone on a dock, a sentiment meter with four source lamps, a server tower for self-hosting, an in-tray holding the Monday digest, a news printer whose paper strip carries AI scores, a service bell for price alerts and a nine-position market selector knob.",
    body,
  });
}
