"use client";

import { useCallback, useState } from "react";

/** A GitHub profile picture at a fixed size. The person's initial stands in until it loads, and stays if it can't. */
export function Avatar({ login, size = 36, className = "" }: { login: string; size?: number; className?: string }) {
  const [failed, setFailed] = useState(false);
  // A picture that failed before the page hydrated never calls onError
  const check = useCallback((img: HTMLImageElement | null) => {
    if (img?.complete && img.naturalWidth === 0) setFailed(true);
  }, []);
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size }}
      className={`relative grid shrink-0 place-items-center overflow-hidden rounded-[6px] bg-[var(--surface)] text-[13px] font-medium uppercase leading-none text-[var(--muted)] after:absolute after:inset-0 after:rounded-[inherit] after:ring-1 after:ring-inset after:ring-[var(--line-strong)] ${className}`}
    >
      {login[0]}
      {!failed && (
        // Small and fixed: next/image has nothing to gain here, and github.com isn't an allowed image host
        // eslint-disable-next-line @next/next/no-img-element
        <img ref={check} src={`https://github.com/${login}.png?size=${size * 2}`} alt="" width={size} height={size} loading="lazy" decoding="async" onError={() => setFailed(true)} className="absolute inset-0 size-full object-cover" />
      )}
    </span>
  );
}
