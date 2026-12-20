"use client";

// Start your list. The list from the bar unfolds here as a ruled table, and the heading answers it: "one company" until
// one is picked, then that company's name, then how many there are.

import { useRef } from "react";
import { Button } from "@/components/site/controls";
import { AsciiField, Mark, SectionDivider, SectionHeading } from "@/components/site/frame";
import { LINKS } from "@/components/site/links";
import { Reveal } from "@/components/site/reveal";
import { useCoverBar, useYourList } from "@/components/site/your-list";
import { REGISTERED_USERS } from "@/lib/sponsors";
import { ListTable } from "./ListTable";

const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"] as const;

export default function Start() {
  const section = useRef<HTMLElement>(null);
  useCoverBar(section); // the list itself is on screen, so its bar steps aside
  const { list } = useYourList();
  const count = list.length;
  const only = count === 1 ? list[0] : undefined;
  return (
    <section ref={section} id="start" aria-label="Start your list" className="relative">
      <SectionDivider index={8} total={8} label="Start" />
      <div data-wide className="relative overflow-clip">
        <Reveal kind="fade" className="absolute inset-y-0 left-0">
          <AsciiField columns={72} rows={56} fade="right" />
        </Reveal>
        <Reveal kind="fade" delay={90} className="absolute inset-y-0 right-0 max-[995px]:hidden">
          <AsciiField columns={72} rows={56} fade="left" />
        </Reveal>
        <div className="os-container grid  min-[996px]:grid-cols-12">
          <div className="flex flex-col justify-center pt-12 min-[996px]:col-span-7 min-[996px]:py-16">
            <ListTable />
          </div>
          <div className="flex flex-col min-[996px]:col-span-5 min-[996px]:border-l min-[996px]:border-[var(--line)]">
            <div className="min-h-16 flex-1 max-[995px]:hidden" />
            <div className="os-rule-r relative border-[var(--line)] bg-[var(--paper)] px-[var(--cell)] py-12 max-[995px]:border-l min-[996px]:border-t min-[996px]:pb-12 min-[996px]:pt-8">
              <Mark className="-left-[7px] -top-[7px] max-[995px]:hidden" />
              <Mark className="-right-1.5 -top-[7px] max-[995px]:hidden" />
              <SectionHeading className="pb-2" accent={only !== undefined ? only.name : count === 0 ? "one company" : `your ${WORDS[count] ?? count} companies`}>Start with</SectionHeading>
              <Reveal as="p" delay={90} className="os-desc mt-4">
                {count === 0 ? (
                  <>
                    <b>Pick one you already know.</b> An account is free.
                  </>
                ) : (
                  <>
                    <b>Your list is ready.</b> An account is free. Star the same companies there.
                  </>
                )}
              </Reveal>
              <Reveal as="p" delay={120} className="mt-6 flex items-baseline gap-3">
                <span className="os-h2 tabular-nums">{REGISTERED_USERS}</span>
                <span className="os-desc !text-[var(--ink)]">registered users</span>
              </Reveal>
              <Reveal delay={180} className="mt-6 flex flex-wrap gap-2">
                <Button href={LINKS.getStarted}>Get started free</Button>
                <Button href={LINKS.love} variant="secondary">
                  What people say
                </Button>
              </Reveal>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
