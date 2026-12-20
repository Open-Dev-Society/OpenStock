"use client";

// The page's controls. Every button, text link, toggle and copy button on the page is one of these.

import Link from "next/link";
import { useEffect, useRef, useState, type ComponentProps, type MouseEvent, type PointerEvent, type ReactNode } from "react";

import { CheckIcon, CopyIcon } from "./icons";

// Only a path on this site is a client navigation: mailto:, other hosts and sponsor redirects (/go) are plain links.
const inside = (href: string) => /^[/#]/.test(href) && !href.startsWith("/go/");

function Anchor({ href, ...rest }: ComponentProps<"a"> & { readonly href: string }) {
  return inside(href) ? <Link href={href} {...rest} /> : <a href={href} rel="noopener" {...rest} />;
}

type ButtonProps = {
  readonly children: ReactNode;
  readonly variant?: "primary" | "secondary";
  readonly size?: "normal" | "small";
  readonly className?: string;
  /** A link when given, else a real <button>. */
  readonly href?: string;
  readonly type?: "button" | "submit";
  readonly disabled?: boolean;
  readonly ariaLabel?: string;
  readonly onClick?: (event: MouseEvent<HTMLElement>) => void;
};

/** One primary per screen, secondary for the rest. An icon goes before the words, as a child. It fills from the side the pointer came in and shrinks 3% on press. */
export function Button({ children, variant = "primary", size = "normal", className = "", href, type = "button", disabled, ariaLabel, onClick }: ButtonProps) {
  const enter = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--from", event.clientX < box.left + box.width / 2 ? "left" : "right");
  };
  const look = `os-btn os-btn--${variant} ${size === "small" ? "os-btn--small" : ""} ${className}`;
  return href === undefined ? (
    <button type={type} disabled={disabled} aria-label={ariaLabel} onClick={onClick} onPointerEnter={enter} className={look}>
      {children}
    </button>
  ) : (
    <Anchor href={href} aria-label={ariaLabel} onClick={onClick} onPointerEnter={enter} className={look}>
      {children}
    </Anchor>
  );
}

/** A text link: accent, or ink with tone="ink"; inline inside a sentence keeps its underline. */
export function TextLink({ href, children, tone = "accent", inline = false, className = "" }: { readonly href: string; readonly children: ReactNode; readonly tone?: "accent" | "ink"; readonly inline?: boolean; readonly className?: string }) {
  return (
    <Anchor href={href} className={`os-link ${tone === "ink" ? "os-link--ink" : ""} ${inline ? "os-link--inline" : ""} ${className}`}>
      {children}
    </Anchor>
  );
}

/** A toggle between a few options, each a pressed button. */
export function Segmented<Value extends string>({ label, options, value, onChange, className = "" }: {
  readonly label: string;
  readonly options: ReadonlyArray<{ readonly value: Value; readonly label: string }>;
  readonly value: Value;
  readonly onChange: (value: Value) => void;
  readonly className?: string;
}) {
  return (
    <div role="group" aria-label={label} className={`os-seg ${className}`}>
      {options.map((option) => (
        <button key={option.value} type="button" aria-pressed={option.value === value} onClick={() => onChange(option.value)}>
          {option.label}
        </button>
      ))}
    </div>
  );
}

/** Copies a line and says so for two seconds. */
export function CopyButton({ text, what, className = "" }: { readonly text: string; readonly what: string; readonly className?: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      return;
    }
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button
      type="button"
      onClick={copy}
      aria-label={copied ? `Copied ${what}` : `Copy ${what}`}
      className={`grid size-10 shrink-0 cursor-pointer place-items-center rounded-[var(--radius-chip)] transition-[color,background-color,transform] duration-[var(--dur-short)] hover:bg-[var(--control)] hover:text-[var(--ink)] active:scale-95 motion-reduce:transition-none ${copied ? "text-[var(--accent)]" : "text-[var(--muted)]"} ${className}`}
    >
      {copied ? <CheckIcon /> : <CopyIcon />}
    </button>
  );
}
