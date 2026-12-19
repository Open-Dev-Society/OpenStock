"use client";

// The five lines that start OpenStock. They type once as they come into view, and the keys line answers the visitor:
// each free Finnhub key added to it adds 60 requests a minute.

import { useState, type CSSProperties, type ReactNode } from "react";

import { CopyButton, TextLink } from "@/components/site/controls";
import { PlusIcon } from "@/components/site/icons";
import { LINKS } from "@/components/site/links";
import { useInView } from "@/components/site/reveal";

const KEYS = ["key_one", "key_two", "key_three", "key_four", "key_five"] as const;
const PER_KEY = 60;
const TICKS_PER_KEY = 6;
const MS_PER_LETTER = 9;

/** Text that types itself once: it's all there from the start, uncovered a letter at a time. */
function Typed({ length, after, go, children }: { readonly length: number; readonly after: number; readonly go: boolean; readonly children: ReactNode }) {
  const style: CSSProperties = {
    clipPath: go ? "inset(0 0% 0 0)" : "inset(0 100% 0 0)",
    transition: `clip-path ${length * MS_PER_LETTER}ms steps(${length}, end) ${after * MS_PER_LETTER}ms`,
  };
  return (
    <code style={style} className="os-code block min-w-0 [overflow-wrap:anywhere] motion-reduce:![clip-path:none] motion-reduce:!transition-none">
      {children}
    </code>
  );
}

function Line({ number, copy, what, prompt = false, children }: { readonly number: number; readonly copy: string; readonly what: string; readonly prompt?: boolean; readonly children: ReactNode }) {
  return (
    <li className="os-row-hover grid min-h-14 grid-cols-[32px_minmax(0,1fr)_40px] items-center border-t border-[var(--line)] py-1 pl-4 pr-2 min-[768px]:grid-cols-[40px_minmax(0,1fr)_40px] min-[768px]:pl-[var(--cell)]">
      <span aria-hidden="true" className="os-mono select-none text-[var(--muted)]">{number}</span>
      <span className="flex min-w-0 gap-2">
        {prompt && <span aria-hidden="true" className="os-code select-none text-[var(--accent)]">$</span>}
        {children}
      </span>
      <CopyButton text={copy} what={what} />
    </li>
  );
}

const stepper =
  "grid size-10 cursor-pointer place-items-center rounded-[var(--radius-chip)] bg-[var(--control)] text-[var(--ink)] transition-[background-color,transform] duration-[var(--dur-short)] hover:bg-[var(--tint-strong)] active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none";

export function Terminal() {
  const [ref, seen] = useInView<HTMLDivElement>("0px 0px -25% 0px");
  const [count, setCount] = useState(3);
  const keys = KEYS.slice(0, count).join(",");
  const clone = `git clone ${LINKS.github}.git`;

  return (
    <div ref={ref} className="os-view flex h-full flex-col">
      <div className="flex min-h-14 items-center justify-between gap-4 px-4 min-[768px]:px-[var(--cell)]">
        <h3 className="os-mono">Terminal</h3>
        <span className="os-mono text-[var(--muted)]">Docker Compose</span>
      </div>
      <ol className="flex flex-col">
        <Line number={1} copy={clone} what="the clone command" prompt>
          <Typed go={seen} after={0} length={59}>{clone}</Typed>
        </Line>
        <Line number={2} copy="cd OpenStock" what="the folder command" prompt>
          <Typed go={seen} after={64} length={12}>cd OpenStock</Typed>
        </Line>
        <Line number={3} copy={`FINNHUB_API_KEYS=${keys}`} what="the Finnhub keys line for .env">
          <Typed go={seen} after={80} length={42}>
            <span className="text-[var(--muted)]">FINNHUB_API_KEYS=</span>
            <span className="text-[var(--accent)]">
              {KEYS.slice(0, count).map((key, index) => (
                <span key={key}>
                  <wbr />
                  <span className="whitespace-nowrap">{index < count - 1 ? `${key},` : key}</span>
                </span>
              ))}
            </span>
          </Typed>
        </Line>
        <li className="min-h-28 border-t border-[var(--line)] bg-[var(--tint)] pb-4 pt-3 pl-4 pr-2 min-[768px]:pl-[calc(var(--cell)+40px)]">
          <div className="flex items-center justify-between gap-4">
            <p aria-live="polite" className="os-label">
              {count} free {count === 1 ? "key" : "keys"}, <span className="text-[var(--accent)]">{count * PER_KEY} requests a minute</span>
            </p>
            <div role="group" aria-label="Finnhub keys" className="flex shrink-0 gap-1">
              <button type="button" aria-label="Remove a key" disabled={count === 1} onClick={() => setCount((now) => Math.max(1, now - 1))} className={stepper}>
                <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="size-4">
                  <path d="M3 8h10" />
                </svg>
              </button>
              <button type="button" aria-label="Add a key" disabled={count === KEYS.length} onClick={() => setCount((now) => Math.min(KEYS.length, now + 1))} className={stepper}>
                <PlusIcon />
              </button>
            </div>
          </div>
          <div aria-hidden="true" className="mt-3 flex h-6 items-end justify-between pr-2">
            {Array.from({ length: KEYS.length * TICKS_PER_KEY }, (_, index) => {
              const on = index < count * TICKS_PER_KEY;
              return (
                <span
                  key={index}
                  className={`h-full w-0.5 origin-bottom transition-[transform,background-color] duration-[var(--dur-base)] ease-[var(--ease-out)] motion-reduce:transition-none ${on ? "bg-[var(--accent)]" : "scale-y-[0.34] bg-[var(--line-strong)]"}`}
                  style={{ transitionDelay: `${(index % TICKS_PER_KEY) * 30}ms` }}
                />
              );
            })}
          </div>
        </li>
        <Line number={4} copy="NEXT_PUBLIC_OPENSTOCK_DATA_MODE=realtime" what="the live quotes line for .env">
          <Typed go={seen} after={126} length={40}>
            <span className="text-[var(--muted)]">NEXT_PUBLIC_OPENSTOCK_DATA_MODE=</span>
            <span className="text-[var(--accent)]">realtime</span>
          </Typed>
        </Line>
        <Line number={5} copy="docker compose up -d --build" what="the start command" prompt>
          <Typed go={seen} after={170} length={28}>docker compose up -d --build</Typed>
        </Line>
      </ol>
      <p className="text-[length:var(--text-body)] border-t border-[var(--line)] px-4 py-4 text-[var(--muted)] min-[768px]:pl-[calc(var(--cell)+40px)] min-[996px]:min-h-14">
        Lines 3 and 4 go in your .env file, with{" "}
        <TextLink href={`${LINKS.github}#environment-variables`} inline>
          a database address and a sign-in secret
        </TextLink>
        .
      </p>
    </div>
  );
}
