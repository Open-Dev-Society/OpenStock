/* eslint-disable */
// Delivered by Originkit · stack: nextjs · styling: tailwind
"use client";

// Delivered by Originkit · stack: framer
// Paste into a Framer code component. Property controls included.
import * as React from "react"
import { useEffect, useRef, useState } from "react"
/**
 * Rolling Counter: a number between a minus and a plus. Every digit is a strip
 * of 0–9 behind a window, and changing the number rolls the strips to their
 * new digits like an odometer.
 *
 * Each column counts, it does not show: its target is the number of whole
 * tens, hundreds… in the value, so 9 → 10 moves the ones column forward one
 * more step (9 → 0) and the tens forward one, never a strip running back down
 * through eight digits. One spring per column, and they go in turn: a change
 * reaches the ones first and each column to the left a little later, so a
 * carry ripples up the number. Press a button for one step; hold it and it
 * repeats, faster and in bigger steps the longer you hold. Or drag the number
 * up or down, a step every few pixels; let go while moving and it coasts.
 *
 * Icons from Lucide (lucide.dev), ISC licensed.
 *
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight any
 * @framerIntrinsicWidth 1100
 * @framerIntrinsicHeight 600
 */

type Theme = "dark" | "light"

/** The number: where it starts and the range the keys and drag keep it in. */
interface Count {
    value: number
    min: number
    max: number
}
/** The − and + keys. Colours left on a theme's own colour follow Theme. */
interface Buttons {
    buttonColor: string
    iconColor: string
    /** Icon size, px. */
    iconSize: number
    /** Stroke thickness of the icon, in its 24-unit drawing, so it holds at any size. */
    iconWeight: number
}
/** How the digits roll. */
interface Motion {
    bounce: number
    stagger: number
    blur: number
}

export interface RollingCounterProps {
    count?: Partial<Count>
    /** Colour behind the counter, filling the frame. */
    background?: string
    theme: Theme
    /** Typeface of the number. Size sets the digit window's height. */
    font?: React.CSSProperties
    /** Colour of the number. Left on a theme's own colour, it follows Theme. */
    textColor?: string
    /** Size of the whole counter, in % of its design size. */
    scale: number
    corner: number
    buttons?: Partial<Buttons>
    motion?: Partial<Motion>
    sound: boolean
    soundVolume: number
    onChange: (value: number) => void
    style?: React.CSSProperties
}

const PLACES = 5
const MAX = 10 ** PLACES - 1
/* the window a digit is seen through, at the design type size; it grows with the Font size */
const CELL = 46
const TYPE = 30
/* a step of drag, px */
const PX = 12
/* the slab's inset round the buttons; the buttons are upright keys the full
   height of the inside, the same height as the digit window, so every edge of
   the box is the same 5px from something */
const PAD = 5
const BTN_W = 40
/* air between a key and the digits */
const NUM_PAD = 10

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

function palette(theme: Theme) {
    return theme === "light"
        ? { slab: "#ffffff", line: "rgba(20,20,19,0.1)", key: "#f3f1ec", keyHover: "#ebe8e1", text: "#141413", soft: "rgba(20,20,19,0.55)", ring: "rgba(20,20,19,0.35)", shadow: "0 1px 2px rgba(0,0,0,0.05), 0 10px 26px -12px rgba(0,0,0,0.2)" }
        : { slab: "#1a1a1c", line: "rgba(255,255,255,0.08)", key: "#262628", keyHover: "#2e2e31", text: "#f7f7f7", soft: "rgba(255,255,255,0.6)", ring: "rgba(255,255,255,0.4)", shadow: "0 1px 2px rgba(0,0,0,0.3), 0 10px 26px -12px rgba(0,0,0,0.6)" }
}

const DARK = palette("dark")
const LIGHT = palette("light")
const SYSTEM_SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif'
const DEFAULT_FONT: React.CSSProperties = { fontFamily: "Inter", fontWeight: 600, fontSize: TYPE, letterSpacing: "-0.01em" }

/* "r,g,b,a" for a hex or rgb()/rgba() colour, so a pick compares with a theme's
   own colour whichever form the panel hands it back in. */
function rgbaKey(c?: string) {
    if (!c) return ""
    const s = c.trim().toLowerCase()
    const h = s.match(/^#([0-9a-f]{3,8})$/)
    if (h) {
        let x = h[1]
        if (x.length <= 4) x = x.split("").map((ch) => ch + ch).join("")
        const n = (i: number) => parseInt(x.slice(i, i + 2), 16)
        return `${n(0)},${n(2)},${n(4)},${x.length === 8 ? +(n(6) / 255).toFixed(2) : 1}`
    }
    const m = s.match(/^rgba?\(([^)]+)\)$/)
    if (m) {
        const p = m[1].split(/[\s,/]+/).filter(Boolean).map(Number)
        return `${p[0]},${p[1]},${p[2]},${p[3] ?? 1}`
    }
    return s
}
const KEY_GROUNDS = [rgbaKey(DARK.key), rgbaKey(LIGHT.key)]
const TEXT_GROUNDS = [rgbaKey(DARK.text), rgbaKey(LIGHT.text)]
/* A colour left on either theme's own value was not picked, so it follows
   Theme; any other colour wins. */
const themed = (picked: string | undefined, own: string, grounds: string[]) => (!picked || grounds.includes(rgbaKey(picked)) ? own : picked)

/* ---- Spring --------------------------------------------------------------
 * 0..100 into stiffness and per-frame decay, chosen by damping ratio. Frames,
 * not milliseconds: damping is raised to dt. */
const springOf = (tune: number) => ({ k: 0.08 + (tune / 100) * 0.16, d: 0.62 + (tune / 100) * 0.2 })

/* ---- Sound ---------------------------------------------------------------
 * Tiny synthesized cue, no files and no network. Silent unless the `sound`
 * prop is on, and only from a real action: a tick per step, a touch higher
 * going up than down, floored so a fast hold or fling stays a texture. */
let tickAt = 0

function playTick(volume = 0.5, pitch = 1) {
    if (typeof window === "undefined" || volume <= 0) return
    const stamp = Date.now()
    if (stamp - tickAt < 40) return
    tickAt = stamp
    try {
        const w = window as any
        const AC = w.AudioContext || w.webkitAudioContext
        if (!AC) return
        const ctx: AudioContext = (w.__okAudio = w.__okAudio || new AC())
        if (ctx.state === "suspended") ctx.resume()
        const t0 = ctx.currentTime
        const out = ctx.createGain()
        out.gain.value = Math.min(1, volume) * 0.4
        out.connect(ctx.destination)
        const o = ctx.createOscillator()
        const g = ctx.createGain()
        o.type = "triangle"
        o.frequency.setValueAtTime(2300 * pitch, t0)
        o.frequency.exponentialRampToValueAtTime(1900 * pitch, t0 + 0.035)
        g.gain.setValueAtTime(0.0001, t0)
        g.gain.exponentialRampToValueAtTime(0.5, t0 + 0.006)
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.035)
        o.connect(g)
        g.connect(out)
        o.start(t0)
        o.stop(t0 + 0.06)
    } catch {
        /* audio blocked or unsupported: stay silent */
    }
}

type Col = { pos: number; vel: number; target: number; due: number[]; next: number[] }

type IconProps = { size: number; weight: number }
const Minus = ({ size, weight }: IconProps) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={weight} strokeLinecap="round" aria-hidden>
        <path d="M5 12h14" />
    </svg>
)
const Plus = ({ size, weight }: IconProps) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={weight} strokeLinecap="round" aria-hidden>
        <path d="M5 12h14" />
        <path d="M12 5v14" />
    </svg>
)

const DEFAULT_COUNT: Count = { value: 95, min: 0, max: MAX }
const DEFAULT_BUTTONS: Buttons = { buttonColor: DARK.key, iconColor: DARK.text, iconSize: 16, iconWeight: 2.2 }
const DEFAULT_MOTION: Motion = { bounce: 45, stagger: 45, blur: 50 }

export default function RollingCounter(props: RollingCounterProps) {
    const { count, background = "transparent", scale, corner, theme, font, textColor, buttons, motion, sound, soundVolume, onChange, style } = props
    const { value: start, min: lo, max: hi } = { ...DEFAULT_COUNT, ...count }
    const { buttonColor, iconColor, iconSize, iconWeight } = { ...DEFAULT_BUTTONS, ...buttons }
    const { bounce, stagger, blur } = { ...DEFAULT_MOTION, ...motion }
    const c = palette(theme)
    const f = { ...DEFAULT_FONT, ...font }
    const size = clamp(parseFloat(String(f.fontSize)) || TYPE, 8, 200)
    // The digit window keeps the design's proportion to the type.
    const cell = Math.round(size * (CELL / TYPE))
    const H = cell + PAD * 2
    const ls = typeof f.letterSpacing === "number" ? `${f.letterSpacing}px` : f.letterSpacing && f.letterSpacing !== "normal" ? f.letterSpacing : "0px"
    const ink = themed(textColor, c.text, TEXT_GROUNDS)
    const icon = themed(iconColor, c.text, TEXT_GROUNDS)
    const key = themed(buttonColor, c.key, KEY_GROUNDS)
    const keyHover = key === c.key ? c.keyHover : `color-mix(in srgb, ${key} 88%, ${icon})`
    const min = clamp(Math.round(lo), 0, MAX)
    const max = clamp(Math.round(hi), min, MAX)
    const first = clamp(Math.round(start), min, max)

    const [still, setStill] = useState(false)
    useEffect(() => setStill(!!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches), [])
    const [value, setValue] = useState(first)
    const val = useRef(first)
    const root = useRef<HTMLDivElement | null>(null)
    const strips = useRef<(HTMLSpanElement | null)[]>([])
    const cols = useRef<Col[]>(
        Array.from({ length: PLACES }, (_, p) => {
            const n = Math.floor(first / 10 ** p)
            return { pos: n, vel: 0, target: n, due: [], next: [] }
        })
    )
    const raf = useRef(0)
    const knobs = useRef({ bounce, stagger, blur, sound, soundVolume, onChange, still, min, max, cell })
    knobs.current = { bounce, stagger, blur, sound, soundVolume, onChange, still, min, max, cell }

    const paint = () => {
        cols.current.forEach((col, p) => {
            const el = strips.current[p]
            if (!el) return
            const m = ((col.pos % 10) + 10) % 10
            const smear = Math.min(3, Math.abs(col.vel) * 2.4) * (knobs.current.blur / 50)
            el.style.transform = `translateY(${(-m * knobs.current.cell).toFixed(2)}px)`
            el.style.filter = smear > 0.15 ? `blur(${smear.toFixed(2)}px)` : ""
        })
    }

    const run = () => {
        if (raf.current) return
        let prev = 0
        const tick = (t: number) => {
            const dt = prev ? clamp((t - prev) / 16.67, 0, 2.5) : 1
            prev = t
            const { k, d } = springOf(knobs.current.bounce)
            const now = performance.now()
            let busy = false
            for (const col of cols.current) {
                // Targets that have waited their turn.
                while (col.due.length && col.due[0] <= now) {
                    col.due.shift()
                    col.target = col.next.shift()!
                }
                if (col.due.length) busy = true
                // A column far from home jumps most of the way in whole turns first; it looks the same.
                const gap = col.target - col.pos
                if (Math.abs(gap) > 24) col.pos += Math.round((gap - Math.sign(gap) * 24) / 10) * 10
                col.vel += (col.target - col.pos) * k * dt
                col.vel *= Math.pow(d, dt)
                col.pos += col.vel * dt
                if (Math.abs(col.target - col.pos) < 0.004 && Math.abs(col.vel) < 0.004) {
                    col.pos = col.target
                    col.vel = 0
                } else busy = true
            }
            paint()
            raf.current = busy ? requestAnimationFrame(tick) : 0
        }
        raf.current = requestAnimationFrame(tick)
    }

    useEffect(() => {
        paint()
    }, [blur, cell])
    useEffect(
        () => () => {
            cancelAnimationFrame(raf.current)
            raf.current = 0
        },
        []
    )

    // The one way the number changes.
    const bump = (n: number) => {
        const k = knobs.current
        const v = clamp(val.current + n, k.min, k.max)
        if (v === val.current) return
        if (k.sound) playTick(k.soundVolume, v > val.current ? 1.06 : 0.94)
        val.current = v
        setValue(v)
        k.onChange?.(v)
        const now = performance.now()
        cols.current.forEach((col, p) => {
            const to = Math.floor(v / 10 ** p)
            if (k.still) {
                col.pos = col.target = to
                col.vel = 0
                col.due = []
                col.next = []
                return
            }
            col.due.push(now + p * k.stagger)
            col.next.push(to)
        })
        if (k.still) paint()
        else run()
    }

    // The value control resets the count when it is edited.
    useEffect(() => {
        if (first === val.current) return
        bump(first - val.current)
    }, [first])
    // Min or Max moved past a count reached by the keys: roll it back inside.
    useEffect(() => {
        const v = clamp(val.current, min, max)
        if (v !== val.current) bump(v - val.current)
    }, [min, max])

    // Holding a button: ones, faster after a while, then tens after a second and a half.
    const hold = useRef({ t: 0, since: 0 })
    const release = () => {
        clearTimeout(hold.current.t)
        hold.current.t = 0
    }
    useEffect(() => release, [])
    const press = (e: React.PointerEvent, dir: 1 | -1) => {
        if (e.pointerType === "mouse" && e.button !== 0) return
        release()
        bump(dir)
        hold.current.since = performance.now()
        const repeat = () => {
            const held = performance.now() - hold.current.since
            bump(dir * (held > 1500 ? 10 : 1))
            hold.current.t = window.setTimeout(repeat, held > 900 ? 55 : 90)
        }
        hold.current.t = window.setTimeout(repeat, 380)
    }

    // Taking the number itself. Drag is measured in the block's own px, so a step is the same in a scaled frame.
    const drag = useRef<{ y: number; acc: number; v: number; t: number; k: number } | null>(null)
    const fling = useRef(0)
    useEffect(() => () => cancelAnimationFrame(fling.current), [])
    const steps = (acc: number) => {
        const n = acc > 0 ? Math.floor(acc / PX) : Math.ceil(acc / PX)
        if (n) bump(n)
        return acc - n * PX
    }

    const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
        cancelAnimationFrame(fling.current)
        try {
            e.currentTarget.setPointerCapture(e.pointerId)
        } catch {
            /* a scripted pointer */
        }
        const r = root.current
        const k = r && r.offsetWidth ? r.getBoundingClientRect().width / r.offsetWidth : 1
        drag.current = { y: e.clientY, acc: 0, v: 0, t: performance.now(), k: k || 1 }
    }
    const onMove = (e: React.PointerEvent) => {
        const g = drag.current
        if (!g) return
        const now = performance.now()
        // Up is more.
        const dy = (g.y - e.clientY) / g.k
        g.y = e.clientY
        const dt = Math.max(1, now - g.t)
        g.t = now
        g.v = g.v * 0.6 + (dy / dt) * 0.4
        g.acc = steps(g.acc + dy)
    }
    const onUp = (e: React.PointerEvent<HTMLDivElement>) => {
        const g = drag.current
        drag.current = null
        try {
            e.currentTarget.releasePointerCapture(e.pointerId)
        } catch {
            /* never captured */
        }
        if (!g || knobs.current.still) return
        // A hand that stopped before letting go threw nothing.
        let v = performance.now() - g.t > 90 ? 0 : g.v * 16.67
        if (Math.abs(v) < 2) return
        let acc = g.acc
        const coast = () => {
            acc = steps(acc + v)
            v *= 0.94
            if (Math.abs(v) > 0.4) fling.current = requestAnimationFrame(coast)
        }
        fling.current = requestAnimationFrame(coast)
    }

    const shown = Math.max(1, String(value).length)
    const r = clamp(corner, 0, H / 2)
    // Concentric: the keys' corner is the slab's less its inset.
    const inner = Math.max(0, r - PAD)

    const keyStyle: React.CSSProperties = {
        width: BTN_W,
        height: cell,
        flex: "none",
        padding: 0,
        border: 0,
        borderRadius: inner,
        background: key,
        color: icon,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        touchAction: "manipulation",
        transition: "background-color .15s, transform .12s",
    }

    return (
        // The frame: fills it edge to edge with the Background and centres the counter in it.
        <div style={{ width: "100%", height: "100%", ...style, display: "flex", alignItems: "center", justifyContent: "center", background }}>
        <div
            ref={root}
            className="rct"
            style={{
                display: "inline-flex",
                alignItems: "center",
                height: H,
                // The 1px border counts toward the inset, so every key edge is PAD from the outside.
                padding: PAD - 1,
                boxSizing: "border-box",
                borderRadius: r,
                background: c.slab,
                border: `1px solid ${c.line}`,
                // `zoom`, not `transform`: it scales layout too, so an auto-sized
                // frame grows with it and the digits stay crisp at any size.
                zoom: (scale ?? 100) / 100,
                fontFamily: f.fontFamily ? `${f.fontFamily}, ${SYSTEM_SANS}` : SYSTEM_SANS,
                userSelect: "none",
                WebkitUserSelect: "none",
            }}
        >
            <style>{`
.rct { box-shadow: ${c.shadow}; }
.rct-btn:hover { background: ${keyHover} !important; }
.rct-btn:active { transform: scale(0.94); }
.rct-btn:focus-visible, .rct-num:focus-visible { outline: 2px solid ${c.ring}; outline-offset: 1px; }
.rct-col { display: inline-block; height: ${cell}px; overflow: hidden; width: calc(1ch + ${ls}); transition: width .28s cubic-bezier(.3,.7,.3,1), opacity .2s ease;
  -webkit-mask-image: linear-gradient(to bottom, transparent, #000 22%, #000 78%, transparent); mask-image: linear-gradient(to bottom, transparent, #000 22%, #000 78%, transparent); }
.rct-col:not([data-on]) { width: 0; opacity: 0; }
.rct-strip { display: flex; flex-direction: column; will-change: transform; }
.rct-strip > span { display: block; height: ${cell}px; line-height: ${cell}px; text-align: center; }
.rct-sep { display: inline-block; overflow: hidden; width: 0.32em; line-height: ${cell}px; height: ${cell}px; transition: width .28s cubic-bezier(.3,.7,.3,1), opacity .2s ease; }
.rct-sep:not([data-on]) { width: 0; opacity: 0; }
@media (prefers-reduced-motion: reduce) { .rct-col, .rct-sep { transition: none; } }
`}</style>
            <button
                type="button"
                className="rct-btn"
                aria-label="Less"
                style={keyStyle}
                onPointerDown={(e) => press(e, -1)}
                onPointerUp={release}
                onPointerLeave={release}
                onPointerCancel={release}
                onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault()
                        bump(-1)
                    }
                }}
            >
                <Minus size={iconSize} weight={iconWeight} />
            </button>

            <div
                className="rct-num"
                role="spinbutton"
                aria-valuenow={value}
                aria-valuemin={min}
                aria-valuemax={max}
                aria-label="Count. Drag up or down to change it."
                tabIndex={0}
                onKeyDown={(e) => {
                    const big = e.shiftKey ? 10 : 1
                    if (e.key === "ArrowUp") bump(big)
                    else if (e.key === "ArrowDown") bump(-big)
                    else if (e.key === "PageUp") bump(10)
                    else if (e.key === "PageDown") bump(-10)
                    else return
                    e.preventDefault()
                }}
                onPointerDown={onDown}
                onPointerMove={onMove}
                onPointerUp={onUp}
                onPointerCancel={onUp}
                style={{
                    // Fixed to the widest number, so the slab never resizes as digits come and go.
                    width: `calc(${PLACES} * (1ch + ${ls}) + 0.32em + ${NUM_PAD * 2}px)`,
                    height: cell,
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    borderRadius: inner,
                    fontSize: size,
                    fontWeight: f.fontWeight,
                    fontStyle: f.fontStyle,
                    letterSpacing: ls,
                    fontVariantNumeric: "tabular-nums",
                    color: ink,
                    cursor: "ns-resize",
                    touchAction: "none",
                }}
            >
                {Array.from({ length: PLACES }, (_, i) => {
                    const p = PLACES - 1 - i
                    return (
                        <React.Fragment key={p}>
                            <span className="rct-col" data-on={p < shown || undefined}>
                                <span
                                    className="rct-strip"
                                    ref={(el) => {
                                        strips.current[p] = el
                                    }}
                                >
                                    {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((d, j) => (
                                        <span key={j}>{d}</span>
                                    ))}
                                </span>
                            </span>
                            {p === 3 && (
                                <span className="rct-sep" data-on={shown > 3 || undefined} aria-hidden>
                                    ,
                                </span>
                            )}
                        </React.Fragment>
                    )
                })}
            </div>

            <button
                type="button"
                className="rct-btn"
                aria-label="More"
                style={keyStyle}
                onPointerDown={(e) => press(e, 1)}
                onPointerUp={release}
                onPointerLeave={release}
                onPointerCancel={release}
                onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault()
                        bump(1)
                    }
                }}
            >
                <Plus size={iconSize} weight={iconWeight} />
            </button>
        </div>
        </div>
    )
}

RollingCounter.defaultProps = {
    count: DEFAULT_COUNT,
    background: "transparent",
    theme: "dark",
    font: DEFAULT_FONT,
    textColor: DARK.text,
    scale: 100,
    corner: 16,
    buttons: DEFAULT_BUTTONS,
    motion: DEFAULT_MOTION,
    sound: false,
    soundVolume: 0.5,
}

// Control order arranged in the builder.
