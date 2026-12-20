// Self-host: the whole app on the visitor's own machine. Its own idea: the keys line in the terminal is live, so adding
// a free Finnhub key lengthens the line you copy and raises the requests a minute it buys.
// Commands, variables and versions come from the repository's README and package.json.

import pkg from "@/package.json";
import { Button, TextLink } from "@/components/site/controls";
import { AsciiField, Mark, SectionDivider, SectionHeading } from "@/components/site/frame";
import { LINKS } from "@/components/site/links";
import { Reveal } from "@/components/site/reveal";
import { Terminal } from "./Terminal";

const VERSIONS: Record<string, string> = { ...pkg.dependencies, ...pkg.devDependencies };
const STACK = [
  ["better-auth", "Sign-in"],
  ["inngest", "Alerts and digests"],
  ["mongoose", "Database"],
  ["next", "Pages and server"],
  ["nodemailer", "Sending email"],
  ["react", "Interface"],
  ["tailwindcss", "Styling"],
  ["typescript", "Typed code"],
] as const;

export default function SelfHost() {
  return (
    <section id="self-host" aria-label="Self-host" className="os-section">
      <SectionDivider index={5} total={8} label="Self-host" />

      <div className="os-container grid min-[996px]:min-h-[320px] min-[996px]:grid-cols-[5fr_7fr]">
        <Reveal kind="wipe-right" className="relative h-32 overflow-hidden max-[995px]:border-b max-[995px]:border-[var(--line)] min-[996px]:h-auto">
          <AsciiField columns={60} rows={30} fade="right" className="absolute inset-0" />
        </Reveal>
        <div className="os-cell flex flex-col justify-end py-12 min-[996px]:border-l min-[996px]:border-[var(--line)] min-[996px]:pb-10">
          <SectionHeading accent="your own machine">Run it on</SectionHeading>
          <Reveal as="p" delay={90} className="os-read mt-6 max-w-[520px]">
            <b>Your server, your keys, live quotes.</b> Add as many free Finnhub keys as you like. Each one adds 60 requests a minute.
          </Reveal>
        </div>
      </div>

      <div className="os-container os-rule-t os-rule-b grid min-[996px]:grid-cols-[7fr_5fr]">
        <Mark className="-left-1.5 -top-[7px]" />
        <Mark className="-right-1.5 -top-[7px]" />
        <Mark className="-bottom-[7px] -left-1.5" />
        <Mark className="-bottom-[7px] -right-1.5" />
        <div className="os-rule-l min-w-0">
          <Terminal />
        </div>

        <div className="flex min-w-0 flex-col max-[995px]:border-t max-[995px]:border-[var(--line)] min-[996px]:border-l min-[996px]:border-[var(--line)]">
          <div className="flex min-h-14 items-center justify-between gap-4 px-4 min-[768px]:px-[var(--cell)]">
            <h3 className="os-mono">package.json</h3>
            <TextLink href={`${LINKS.github}/blob/main/package.json`} className="os-label">
              Open the file
            </TextLink>
          </div>
          <ul className="flex flex-1 flex-col">
            {STACK.map(([name, does], index) => (
              <li key={name} className="os-row-hover flex min-h-12 overflow-hidden border-t min-[996px]:h-14 border-[var(--line)]">
                <Reveal kind="from-right" delay={index * 80} className="flex flex-1 items-center justify-between gap-4 px-4 py-2 min-[768px]:px-[var(--cell)]">
                  <code className="os-code whitespace-nowrap">
                    &quot;{name}&quot;<span className="text-[var(--muted)]">: </span>
                    <span className="text-[var(--accent)]">&quot;{VERSIONS[name]}&quot;</span>
                  </code>
                  <span className="os-label text-right text-[var(--muted)]">{does}</span>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="os-container os-cell os-rule-b flex flex-col gap-6 min-[768px]:flex-row min-[768px]:items-center min-[768px]:justify-between">
        <Reveal as="p" className="os-desc max-w-[620px]">
          <b>Then open it in your browser.</b> It&apos;s the same app, and it&apos;s yours. Railway, Vercel and Cloudflare Workers are in the README too.
        </Reveal>
        <Reveal delay={90} className="flex flex-wrap items-center gap-6">
          <TextLink href={LINKS.github} tone="ink" className="os-label">
            View the code
          </TextLink>
          <Button href={LINKS.readmeDocker}>Full setup in the README</Button>
        </Reveal>
      </div>
    </section>
  );
}
