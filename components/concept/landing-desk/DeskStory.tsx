"use client";

import { memo, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { ALL, HEADLINES, candles, dpFor, fmt, hash, pct, rng, sma, type Bar, type Instrument } from "@/components/concept/data";

type Box = [number, number, number, number];
type Flat = [number, number];

export type Step = { part: string; no: string; kicker: string; title: string; body: ReactNode; facts?: string[] };

type Geometry = {
  svg: string;
  parts: Record<string, Box>;
  moves: { keyDown: Flat; drawer: Flat; slider: Flat; striker: Flat; paper: Flat };
  keys: string[];
  pivot: { x: number; z: number };
  glass: { x0: number; x1: number; z0: number; z1: number };
  phone: { x0: number; x1: number; z0: number; z1: number };
  marketFrom: number;
  marketSpan: number;
  width: number;
  height: number;
};

const MARKETS = ["US", "India", "Germany", "Canada", "Australia", "Saudi Arabia", "Poland", "Crypto", "Forex"];
const WATCH = ["NVDA", "AAPL", "MSFT", "TSLA", "BTC", "RELIANCE", "SAP", "PKO"];
const QUERIES = [
  ["aapl", "AAPL"],
  ["saud", "2222"],
  ["tesla", "TSLA"],
  ["sap", "SAP"],
] as const;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const find = (sym: string) => ALL.find((i) => i.sym === sym) as Instrument;

export default function DeskStory({ geo, intro, steps, outro }: { geo: Geometry; intro: ReactNode; steps: Step[]; outro: ReactNode }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const readRef = useRef<HTMLSpanElement>(null);
  const focusRef = useRef("all");
  const [active, setActive] = useState(-1);

  // Which step is in the middle of the viewport decides what the figure zooms to
  useEffect(() => {
    const els = [...document.querySelectorAll<HTMLElement>("[data-step]")];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.step));
      },
      // On a phone the figure covers the top of the screen, so the reading line sits lower
      { rootMargin: matchMedia("(min-width: 1000px)").matches ? "-45% 0px -45% 0px" : "-64% 0px -30% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    focusRef.current = active < 0 ? "all" : steps[active]?.part ?? "all";
    stageRef.current?.dispatchEvent(new CustomEvent("dk-focus"));
  }, [active, steps]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    return run(stage, geo, focusRef, readRef.current);
  }, [geo]);

  const step = active >= 0 ? steps[active] : null;

  return (
    <div className="dk-story">
      <div className="dk-sticky">
        <figure className="dk-plate">
          <div className="dk-corner dk-tl">
            <span>Fig. 1</span>
            <span className="dk-fig-part" aria-hidden>{step ? `${step.no} · ${step.kicker}` : "Assembly"}</span>
          </div>
          <div className="dk-corner dk-tr">OpenStock desk</div>
          <Stage html={geo.svg} stageRef={stageRef} />
          <figcaption className="dk-corner dk-bl">
            <kbd>⌘K</kbd> to search · click the drawer, bell or knob
          </figcaption>
          <div className="dk-corner dk-br">
            <span ref={readRef} data-readout aria-live="off">NVDA 132.42</span>
          </div>
        </figure>
      </div>

      <div className="dk-steps">
        <div className="dk-intro">{intro}</div>
        {steps.map((s, i) => (
          <section key={s.part + i} data-step={i} className="dk-step" data-on={active === i ? "" : undefined} aria-labelledby={`dk-step-${i}`}>
            <p className="dk-kicker">
              <span className="dk-no">{s.no}</span> {s.kicker}
            </p>
            <h2 id={`dk-step-${i}`} className="dk-h2">{s.title}</h2>
            <div className="dk-body">{s.body}</div>
            {s.facts && (
              <ul className="dk-facts">
                {s.facts.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
        <div className="dk-outro">{outro}</div>
      </div>
    </div>
  );
}

// The SVG is set once and never touched by React again: the live code owns it from then on
const Stage = memo(function Stage({ html, stageRef }: { html: string; stageRef: RefObject<HTMLDivElement | null> }) {
  return (
    <div
      ref={stageRef}
      className="dk-stage iso"
      tabIndex={0}
      role="group"
      aria-label="OpenStock desk. Press Command K to search; click the drawer, bell, knob, printer or switch."
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
});

// ---- the live figure: plain DOM, written on refs, no re-render per frame ---------------------
function run(stage: HTMLDivElement, geo: Geometry, focusRef: { current: string }, readout: HTMLSpanElement | null) {
  const svg = stage.querySelector("svg") as SVGSVGElement;
  const q = <T extends Element = SVGElement>(sel: string) => svg.querySelector(sel) as T | null;
  const qa = <T extends Element = SVGElement>(sel: string) => [...svg.querySelectorAll(sel)] as T[];
  const still = matchMedia("(prefers-reduced-motion: reduce)");

  // --- market simulation: seeded, so every visit plays the same session
  const r = rng(7);
  const now = Math.floor(Date.now() / 60000) * 60;
  const live = new Map<string, { inst: Instrument; price: number; prev: number; bars: Bar[] }>();
  const book = (sym: string) => {
    let s = live.get(sym);
    if (!s) {
      const inst = find(sym);
      const rr = rng(hash(sym + "chg"));
      const prev = inst.price / (1 + (rr() - 0.45) * 0.04);
      s = { inst, price: inst.price, prev, bars: candles(inst, "1D", inst.price, now).slice(-60) };
      live.set(sym, s);
    }
    return s;
  };
  WATCH.forEach(book);
  let tabs = ["NVDA", "AAPL", "BTC"];
  let symbol = "NVDA";
  let market = 0;
  let view: "terminal" | "simple" = "terminal";
  let newsAt = 0;

  // --- elements
  const els = {
    candles: q("[data-t=candles]"),
    vol: q("[data-t=vol]"),
    sma: q("[data-t=sma]"),
    last: q("[data-t=last]"),
    sym: q("[data-t=sym]"),
    price: q("[data-t=price]"),
    chg: q("[data-t=chg]"),
    tf: q("[data-t=tf]"),
    sName: q("[data-t=s-name]"),
    sPrice: q("[data-t=s-price]"),
    sChg: q("[data-t=s-chg]"),
    sArea: q("[data-t=s-area]"),
    sLine: q("[data-t=s-line]"),
    pName: q("[data-t=p-name]"),
    pPrice: q("[data-t=p-price]"),
    pChg: q("[data-t=p-chg]"),
    pArea: q("[data-t=p-area]"),
    pLine: q("[data-t=p-line]"),
    palette: q<SVGGElement>("[data-part=palette]"),
    query: q<SVGTextElement>("[data-t=query]"),
    caret: q("[data-t=caret]"),
    terminal: q<SVGGElement>("[data-view=terminal]"),
    simple: q<SVGGElement>("[data-view=simple]"),
    needle: q("[data-part=needle]"),
    pointer: q("[data-part=pointer]"),
    drawerBox: q("[data-part=drawer-box]"),
    drawerFront: q("[data-part=drawer-front]"),
    slider: q("[data-part=slider]"),
    striker: q("[data-part=striker]"),
    dome: q("[data-part=bell-dome]"),
    printLed: q("[data-part=print-led]"),
    envelope: q("[data-part=envelope]"),
  };
  const quoteRows = qa<SVGGElement>("[data-q]");
  const phoneRows = qa<SVGGElement>("[data-pq]");
  const tabEls = qa<SVGGElement>("[data-tab]");
  const resultRows = qa<SVGGElement>("[data-r]");
  const lamps = qa<SVGCircleElement>("[data-lamp]");
  const newsRows = qa<SVGGElement>("[data-news]");
  const keyEls = geo.keys.map((_, i) => q<SVGGElement>(`[data-key="${i}"]`));
  const keyIndex = (code: string) => geo.keys.indexOf(code);

  const text = (el: Element | null, t: string) => {
    if (el && el.textContent !== t) el.textContent = t;
  };
  const tone = (el: Element | null, up: boolean) => el?.setAttribute("data-dir", up ? "up" : "down");

  // --- drawing the screen
  function chart() {
    const s = book(symbol);
    const bars = s.bars.slice(-34);
    const avg = sma(s.bars, 20).slice(-34);
    const lo = Math.min(...bars.map((b) => b.low));
    const hi = Math.max(...bars.map((b) => b.high));
    const x0 = -86, w = 126, z0 = 64, z1 = 133;
    const step = w / bars.length;
    const Y = (v: number) => -(z0 + ((v - lo) / (hi - lo || 1)) * (z1 - z0));
    let html = "";
    let vol = "";
    const vmax = Math.max(...bars.map((b) => b.volume));
    bars.forEach((b, i) => {
      const x = x0 + i * step + step / 2;
      const up = b.close >= b.open;
      const top = Y(Math.max(b.open, b.close));
      const h = Math.max(0.5, Math.abs(Y(b.open) - Y(b.close)));
      html += `<g data-dir="${up ? "up" : "down"}" class="dk-c"><path d="M${x.toFixed(2)} ${Y(b.high).toFixed(2)}V${Y(b.low).toFixed(2)}"/><rect x="${(x - step * 0.32).toFixed(2)}" y="${top.toFixed(2)}" width="${(step * 0.64).toFixed(2)}" height="${h.toFixed(2)}"/></g>`;
      const vh = (b.volume / vmax) * 8;
      vol += `<rect data-dir="${up ? "up" : "down"}" x="${(x - step * 0.32).toFixed(2)}" y="${(-52 - vh).toFixed(2)}" width="${(step * 0.64).toFixed(2)}" height="${vh.toFixed(2)}"/>`;
    });
    if (els.candles) els.candles.innerHTML = html;
    if (els.vol) els.vol.innerHTML = vol;
    const avgPts = avg.map((p, i) => `${(x0 + (i + (bars.length - avg.length)) * step + step / 2).toFixed(2)} ${Y(p.value).toFixed(2)}`);
    els.sma?.setAttribute("d", avgPts.length ? `M${avgPts.join("L")}` : "");
    const ly = Y(s.price).toFixed(2);
    els.last?.setAttribute("d", `M${x0} ${ly}H${x0 + w + 2}`);

    // Simple view: an area line across the whole glass
    const sx0 = -88, sw = 176, sz0 = 66, sz1 = 116;
    const all = s.bars.slice(-60);
    const slo = Math.min(...all.map((b) => b.close));
    const shi = Math.max(...all.map((b) => b.close));
    const SY = (v: number) => -(sz0 + ((v - slo) / (shi - slo || 1)) * (sz1 - sz0));
    const line = all.map((b, i) => `${(sx0 + (i / (all.length - 1)) * sw).toFixed(2)} ${SY(b.close).toFixed(2)}`);
    els.sLine?.setAttribute("d", `M${line.join("L")}`);
    els.sArea?.setAttribute("d", `M${sx0} -62L${line.join("L")}L${sx0 + sw} -62Z`);

    // Phone: the same stock, small
    const P = geo.phone;
    const px0 = P.x0 + 3, pw = P.x1 - P.x0 - 6, pz0 = 122, pz1 = 134;
    const PY = (v: number) => -(pz0 + ((v - slo) / (shi - slo || 1)) * (pz1 - pz0));
    const pl = all.map((b, i) => `${(px0 + (i / (all.length - 1)) * pw).toFixed(2)} ${PY(b.close).toFixed(2)}`);
    els.pLine?.setAttribute("d", `M${pl.join("L")}`);
    els.pArea?.setAttribute("d", `M${px0} ${-pz0 + 1}L${pl.join("L")}L${px0 + pw} ${-pz0 + 1}Z`);
  }

  function quotes() {
    const s = book(symbol);
    const chg = s.price / s.prev - 1;
    const dp = dpFor(s.price);
    text(els.sym, s.inst.sym);
    text(els.price, `${s.inst.ccy}${fmt(s.price, dp)}`);
    text(els.chg, pct(chg * 100));
    tone(els.chg, chg >= 0);
    text(els.tf, `${MARKETS[market].toUpperCase()} · 1D · SMA 20`);
    text(els.sName, `${s.inst.name} · ${s.inst.exch}`);
    text(els.sPrice, `${s.inst.ccy}${fmt(s.price, dp)}`);
    text(els.sChg, `${pct(chg * 100)} today`);
    tone(els.sChg, chg >= 0);
    text(els.pName, s.inst.sym);
    text(els.pPrice, fmt(s.price, dp));
    text(els.pChg, pct(chg * 100));
    tone(els.pChg, chg >= 0);
    tabEls.forEach((el, i) => {
      text(el.querySelector("text"), tabs[i] ?? "");
      el.toggleAttribute("data-on", tabs[i] === symbol);
    });
    quoteRows.forEach((row, i) => {
      const w = book(WATCH[i]);
      const c = w.price / w.prev - 1;
      const [a, b, d] = [...row.querySelectorAll("text")];
      text(a, w.inst.sym);
      text(b, fmt(w.price, dpFor(w.price)));
      text(d, pct(c * 100));
      tone(d, c >= 0);
      row.toggleAttribute("data-on", WATCH[i] === symbol);
    });
    phoneRows.forEach((row, i) => {
      const w = book(WATCH[i + 1]);
      const c = w.price / w.prev - 1;
      const [a, d] = [...row.querySelectorAll("text")];
      text(a, w.inst.sym);
      text(d, pct(c * 100));
      tone(d, c >= 0);
    });
  }

  // Sentiment: a seeded reading per stock and source, drifting slowly
  function sentimentOf(sym: string, t: number) {
    const rr = rng(hash(sym + "sent"));
    const parts = [0, 1, 2, 3].map((i) => clamp(30 + rr() * 50 + Math.sin(t * 0.25 + i * 1.7) * 6, 5, 95));
    return { parts, total: parts.reduce((a, b) => a + b, 0) / 4 };
  }

  function news() {
    newsAt = (newsAt + 1) % HEADLINES.length;
    newsRows.forEach((row, i) => {
      const n = (newsAt + i) % HEADLINES.length;
      const score = 1 + (hash(HEADLINES[n]) % 10);
      text(row.querySelector("text"), String(score));
      row.toggleAttribute("data-hot", score >= 8);
      const [a, b] = [...row.querySelectorAll<SVGPathElement>(".dk-print")];
      const len = 8 + (hash(HEADLINES[n] + "w") % 12);
      a?.setAttribute("d", `M15 -3.4H${15 + len}`);
      b?.setAttribute("d", `M15 0.2H${15 + Math.max(6, len - 6)}`);
    });
    return HEADLINES[newsAt];
  }

  // --- motion state
  const st = {
    box: [...geo.parts.all] as Box,
    target: [...geo.parts.all] as Box,
    drawer: 0,
    drawerTo: 0,
    slider: 0,
    striker: 0,
    strikeHeld: 0,
    needle: 0,
    knob: geo.marketFrom,
    palette: 0,
    paletteTo: 0,
    view: 0,
    printFlash: 0,
  };
  const keyState = geo.keys.map(() => ({ at: 0, held: 0 }));
  const pressed = new Set<number>();
  function press(code: string, hold = 0.1) {
    const i = keyIndex(code);
    if (i < 0) return;
    keyState[i].held = hold;
    pressed.add(i);
  }

  // --- actions
  let say = "";
  const setSay = (t: string) => {
    say = t;
    if (readout && readout.textContent !== t) readout.textContent = t;
  };
  const priceLine = () => {
    const s = book(symbol);
    return `${s.inst.sym} ${s.inst.ccy}${fmt(s.price, dpFor(s.price))} ${pct((s.price / s.prev - 1) * 100)}`;
  };

  let script: { at: number; fn: () => void }[] = [];
  let clock = 0;
  const later = (dt: number, fn: () => void) => script.push({ at: clock + dt, fn });

  function search(qi: number) {
    const [query, pick] = QUERIES[qi % QUERIES.length];
    press("cmd", 0.32);
    later(0.08, () => press("k", 0.14));
    later(0.2, () => {
      st.paletteTo = 1;
      text(els.query, "");
      results("");
      setSay("⌘K · search every exchange");
    });
    [...query].forEach((ch, i) =>
      later(0.6 + i * 0.16, () => {
        press(ch, 0.09);
        const typed = query.slice(0, i + 1);
        text(els.query, typed);
        results(typed);
      }),
    );
    const done = 0.6 + query.length * 0.16 + 0.7;
    later(done, () => press("enter", 0.12));
    later(done + 0.12, () => {
      st.paletteTo = 0;
      open(pick);
    });
  }
  function results(typed: string) {
    const t = typed.toLowerCase();
    const hits = t ? ALL.filter((i) => i.sym.toLowerCase().includes(t) || i.name.toLowerCase().includes(t)).slice(0, 4) : ALL.slice(0, 4);
    resultRows.forEach((row, i) => {
      const [a, b] = [...row.querySelectorAll("text")];
      text(a, hits[i] ? `${hits[i].sym}  ${hits[i].name}` : "");
      text(b, hits[i] ? hits[i].exch : "");
      row.toggleAttribute("data-on", i === 0 && !!hits[i]);
    });
    const caretX = -38 + (els.query?.getComputedTextLength?.() ?? 0) + 0.6;
    els.caret?.setAttribute("x", caretX.toFixed(2));
  }
  function open(sym: string) {
    book(sym);
    if (!tabs.includes(sym)) tabs = [sym, ...tabs].slice(0, 3);
    symbol = sym;
    chart();
    quotes();
    setSay(`Opened ${sym} as a tab`);
  }
  function toggleDrawer(to?: number) {
    st.drawerTo = to ?? (st.drawerTo ? 0 : 1);
    setSay(st.drawerTo ? "Watchlists · 50 starred, 10 named lists" : priceLine());
  }
  function ring() {
    st.strikeHeld = 0.18;
    const s = book(symbol);
    const level = [20, 50, 100, 200][Math.floor(clock / 7) % 4];
    setSay(`Alert · ${s.inst.sym} crossed its ${level}-day average · emailed`);
  }
  function turnKnob(to?: number) {
    market = to ?? (market + 1) % 9;
    setSay(`Market · ${MARKETS[market]}`);
    quotes();
  }
  function toggleView(to?: "terminal" | "simple") {
    view = to ?? (view === "terminal" ? "simple" : "terminal");
    setSay(view === "simple" ? "Simple view · for everyone" : "Terminal view · keyboard first");
  }
  function digest() {
    els.envelope?.setAttribute("data-new", "");
    later(1.6, () => els.envelope?.removeAttribute("data-new"));
    const names = WATCH.slice(0, 5).join(", ");
    setSay(`Monday digest · ${names}`);
  }
  function host() {
    setSay("Self-hosted · docker compose up -d");
  }
  function print() {
    const h = news();
    const score = 1 + (hash(h) % 10);
    st.printFlash = 1;
    setSay(`${score}/10 · ${h}`);
  }

  // --- the tour: what plays depends on the part in focus
  let tourAt = 0;
  let tourN = 0;
  let userUntil = 0;
  function tour() {
    const f = focusRef.current;
    tourN++;
    if (f === "keyboard" || f === "screen") return search(tourN), 5.2;
    if (f === "views") return toggleView(), 3.2;
    if (f === "drawer") return toggleDrawer(), 3;
    if (f === "bell") return ring(), 3.2;
    if (f === "knob") return turnKnob(), 1.6;
    if (f === "printer") return print(), 3;
    if (f === "tray") return digest(), 3.4;
    if (f === "server") return host(), 4;
    if (f === "meter") {
      const pick = WATCH[tourN % WATCH.length];
      open(pick);
      const sm = sentimentOf(pick, clock);
      setSay(`${pick} sentiment ${Math.round(sm.total)} · ${sm.total >= 50 ? "bullish" : "bearish"}`);
      return 2.6;
    }
    if (f === "phone") return open(WATCH[tourN % WATCH.length]), 2.4;
    // The whole desk: one thing at a time, round the instrument
    const all = [() => (search(tourN), 5.6), () => (toggleDrawer(1), 2.6), () => (toggleDrawer(0), 1.4), () => (ring(), 2.6), () => (turnKnob(), 2), () => (print(), 2.6), () => (digest(), 2.4), () => (toggleView(), 3), () => (toggleView("terminal"), 2.4)];
    return all[tourN % all.length]();
  }

  // --- the loop
  let frame = 0;
  let prev = 0;
  let visible = true;
  let tickAcc = 0;
  const ease = (cur: number, to: number, dt: number, s: number) => (still.matches ? to : cur + (to - cur) * (1 - Math.exp(-dt / s)));
  const tr = (el: Element | null, v: Flat, t: number) => el?.setAttribute("transform", `translate(${(v[0] * t).toFixed(2)} ${(v[1] * t).toFixed(2)})`);

  function fitAspect([x, y, w, h]: Box): Box {
    const want = geo.width / geo.height;
    if (w / h > want) {
      const nh = w / want;
      return [x, y - (nh - h) / 2, w, nh];
    }
    const nw = h * want;
    return [x - (nw - w) / 2, y, nw, h];
  }

  function tick(t: number) {
    const dt = prev ? Math.min((t - prev) / 1000, 1 / 20) : 1 / 60;
    prev = t;
    clock += dt;

    // Scripted events
    if (script.length) {
      const due = script.filter((s) => s.at <= clock);
      script = script.filter((s) => s.at > clock);
      due.forEach((s) => s.fn());
    }
    if (!still.matches && clock > userUntil && clock >= tourAt && !script.length) tourAt = clock + tour();

    // Prices tick about once a second
    tickAcc += dt;
    if (tickAcc > 0.9) {
      tickAcc = 0;
      for (const s of live.values()) {
        s.price *= 1 + (r() - 0.49) * 0.0016;
        const b = s.bars[s.bars.length - 1];
        b.close = s.price;
        b.high = Math.max(b.high, s.price);
        b.low = Math.min(b.low, s.price);
      }
      chart();
      quotes();
      if (!say || clock > userUntil) {
        if (focusRef.current === "all" && !script.length && say.startsWith(book(symbol).inst.sym)) setSay(priceLine());
      }
    }

    // Zoom
    const tb = fitAspect(geo.parts[focusRef.current] ?? geo.parts.all);
    for (let i = 0; i < 4; i++) st.box[i] = ease(st.box[i], tb[i], dt, 0.38);
    svg.setAttribute("viewBox", st.box.map((v) => v.toFixed(1)).join(" "));

    // Keys
    for (const i of pressed) {
      const s = keyState[i];
      s.held = Math.max(0, s.held - dt);
      const want = s.held > 0 ? 1 : 0;
      s.at = ease(s.at, want, dt, want ? 0.025 : 0.07);
      if (Math.abs(want - s.at) < 0.01) s.at = want;
      tr(keyEls[i], geo.moves.keyDown, s.at);
      keyEls[i]?.toggleAttribute("data-down", s.at > 0.5);
      if (!s.held && s.at === 0) pressed.delete(i);
    }

    // Drawer, slider, striker, palette, views
    st.drawer = ease(st.drawer, st.drawerTo, dt, 0.22);
    tr(els.drawerBox, geo.moves.drawer, st.drawer);
    tr(els.drawerFront, geo.moves.drawer, st.drawer);
    const vt = view === "simple" ? 1 : 0;
    st.slider = ease(st.slider, vt, dt, 0.12);
    tr(els.slider, geo.moves.slider, st.slider);
    st.view = ease(st.view, vt, dt, 0.2);
    els.terminal?.setAttribute("style", `opacity:${(1 - st.view).toFixed(3)}`);
    els.simple?.setAttribute("style", `opacity:${st.view.toFixed(3)}`);
    st.strikeHeld = Math.max(0, st.strikeHeld - dt);
    st.striker = ease(st.striker, st.strikeHeld > 0 ? 1 : 0, dt, st.strikeHeld > 0 ? 0.03 : 0.12);
    tr(els.striker, geo.moves.striker, st.striker);
    els.dome?.toggleAttribute("data-ring", st.striker > 0.4);
    st.palette = ease(st.palette, st.paletteTo, dt, 0.08);
    els.palette?.setAttribute("style", `opacity:${st.palette.toFixed(3)}`);
    st.printFlash = Math.max(0, st.printFlash - dt * 1.4);
    els.printLed?.setAttribute("style", `opacity:${(0.35 + st.printFlash * 0.65).toFixed(2)}`);

    // Needle: the average of four sources, with a little spring of its own
    const sm = sentimentOf(symbol, clock);
    const angle = -50 + sm.total;
    st.needle = ease(st.needle, angle, dt, 0.5);
    els.needle?.setAttribute("transform", `rotate(${st.needle.toFixed(2)} ${geo.pivot.x} ${-geo.pivot.z})`);
    lamps.forEach((l, i) => l.setAttribute("data-dir", sm.parts[i] >= 50 ? "up" : "down"));

    // Knob
    const ka = geo.marketFrom + (geo.marketSpan * market) / 8;
    st.knob = ease(st.knob, ka, dt, 0.16);
    els.pointer?.setAttribute("transform", `rotate(${((st.knob * 180) / Math.PI).toFixed(2)})`);

    frame = visible && !document.hidden ? requestAnimationFrame(tick) : 0;
  }
  const start = () => {
    if (!frame && visible) {
      prev = 0;
      frame = requestAnimationFrame(tick);
    }
  };

  // --- input
  const takeOver = () => {
    userUntil = clock + 9;
    script = [];
  };
  const onClick = (e: MouseEvent) => {
    const t = e.target as Element;
    const key = t.closest<SVGGElement>("[data-key]");
    const act = key
      ? () => {
          const code = geo.keys[Number(key.dataset.key)];
          if (code === "cmd" || code === "k") search(tourN++);
          else press(code);
        }
      : t.closest("[data-part=drawer]")
        ? () => toggleDrawer()
        : t.closest("[data-part=bell]")
          ? ring
          : t.closest("[data-part=knob]")
            ? () => turnKnob()
            : t.closest("[data-part=slider]")
              ? () => toggleView()
              : t.closest("[data-part=printer], [data-part=paper]")
                ? print
                : t.closest("[data-part=tray]")
                  ? digest
                  : t.closest("[data-part=server]")
                    ? host
                    : null;
    if (!act) return;
    takeOver();
    act();
    start();
  };
  const onKey = (e: KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      takeOver();
      search(tourN++);
      start();
    }
  };
  stage.addEventListener("click", onClick);
  stage.addEventListener("keydown", onKey);
  stage.addEventListener("dk-focus", () => {
    tourAt = clock + 0.5;
    script = [];
    st.paletteTo = 0;
    if (focusRef.current !== "drawer" && focusRef.current !== "all") st.drawerTo = 0;
    if (focusRef.current !== "views" && focusRef.current !== "all") view = "terminal";
    start();
  });
  const io = new IntersectionObserver(
    (entries) => {
      visible = entries[entries.length - 1].isIntersecting;
      if (visible) start();
    },
    { rootMargin: "80px 0px" },
  );
  io.observe(stage);
  const onVis = () => start();
  document.addEventListener("visibilitychange", onVis);

  // First paint
  chart();
  quotes();
  news();
  results("");
  setSay(priceLine());
  start();

  return () => {
    cancelAnimationFrame(frame);
    io.disconnect();
    stage.removeEventListener("click", onClick);
    stage.removeEventListener("keydown", onKey);
    document.removeEventListener("visibilitychange", onVis);
  };
}
