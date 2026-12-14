import { ArrowDown } from "lucide-react";
import Pair from "@/components/site/Pair";
import RailSection from "@/components/site/RailSection";
import { Accent, Button, DotFigure, Heading, Sfx } from "@/components/site/primitives";
import { ANCHOR, HeroText, LINK, PROSE, RULE, SectionHead, WithToc, ext } from "@/components/site-pages/info/parts";
import Toc from "@/components/site-pages/info/Toc";
import { Avatar, CONTRIBUTORS, ItemText, PR_COUNT, creditLabel, creditTitle } from "@/components/site-pages/info/credits";
import { GOOD_FIRST_ISSUES_URL } from "@/lib/constants";
import { MAINTAINER, RELEASES } from "@/lib/changelog";

// /changelog: every release from lib/changelog.ts, its credits, and everyone across all of them (#contributors).
// Each release keeps the id it had before the redesign, release-<id>, so old links still land.

const releaseId = (id: string) => `release-${id}`;

const TOC = [
  ...RELEASES.map((r) => ({ id: releaseId(r.id), label: r.title, meta: r.date.replace(/ 20\d\d$/, "") })),
  { id: "contributors", label: "Contributors", meta: String(CONTRIBUTORS.length) },
];

// [figure, label, short label for the three-across row on phones]
const STATS = [
  [RELEASES.length, "Releases", "Releases"],
  [CONTRIBUTORS.length, "Contributors", "People"],
  [PR_COUNT, "Pull requests", "PRs"],
] as const;

const CHIP = "flex min-h-[36px] items-center gap-[10px] border-2 border-[var(--line)] bg-[var(--bg)] pe-[12px] transition-colors duration-150 hover:bg-[var(--panel-fill)]";

export default function ChangelogPage() {
  return (
    <>
      <RailSection line={false} streams className="ok-section" aria-label="Changelog">
        <div className="ok-wrap">
          <Pair
            className="max-lg:[&_.ok-halftone]:hidden"
            split={[700, 499]}
            fill="right"
            tone={{ side: "left", corner: "tr" }}
            left={
              <HeroText
                kicker="Changelog"
                title={<>Everything that <Accent>changed</Accent> in OpenStock.</>}
                lede="Every release since we started in September 2025, in plain words. Each change links to its pull request on GitHub."
              >
                <Button href="/dashboard" variant="accent">Open dashboard</Button>
                <Button href="#contributors" variant="dark" arrow={false}>
                  Meet the {CONTRIBUTORS.length} contributors <ArrowDown aria-hidden="true" />
                </Button>
              </HeroText>
            }
            right={
              <dl className="grid h-full grid-cols-3 gap-[16px] lg:flex lg:flex-col lg:justify-center lg:gap-0">
                {STATS.map(([n, label, short], i) => (
                  <div key={label} className={`flex flex-col-reverse gap-[8px] lg:flex-row lg:items-end lg:justify-between lg:gap-[16px] lg:py-[16px] ${i ? `lg:border-t-2 ${RULE}` : ""}`}>
                    <dt className="ok-chip !text-[var(--muted)] lg:pb-[8px]">
                      <span className="lg:hidden" aria-hidden="true">{short}</span>
                      <span className="max-lg:sr-only">{label}</span>
                    </dt>
                    <dd>
                      <DotFigure className="ok-num !text-[40px] !leading-[40px] !tracking-[-2px] lg:!text-[72px] lg:!leading-[72px] lg:!tracking-[-3px]">{n}</DotFigure>
                    </dd>
                  </div>
                ))}
              </dl>
            }
          />
        </div>
      </RailSection>

      <RailSection className="ok-section" aria-label="Releases">
        <div className="ok-wrap">
          <WithToc toc={<Toc items={TOC} title="Releases" />}>
            <ol className="flex flex-col gap-[24px]">
              {RELEASES.map((release, i) => {
                const latest = i === 0;
                const hId = `${releaseId(release.id)}-h`;
                return (
                  <li key={release.id}>
                    <article id={releaseId(release.id)} aria-labelledby={hId} className={`ok-panel ${ANCHOR} ${latest ? "ok-panel-fill" : ""}`}>
                      {latest && <Sfx className="end-[24px] top-[20px] hidden sm:block">New!</Sfx>}
                      <header>
                        <p className="flex flex-wrap items-center gap-[12px]">
                          <time className="ok-chip !text-[var(--muted)]" dateTime={release.id}>{release.date}</time>
                          {latest && <span className="ok-chip bg-[var(--accent)] px-[8px] py-[4px] !text-[var(--accent-ink)]">Latest</span>}
                        </p>
                        <Heading id={hId} size="title" className="mt-[12px] max-w-[20ch]">{release.title}</Heading>
                        <p className="ok-lead mt-[16px] max-w-[60ch] !text-[15px] !leading-[24px] !text-[var(--body)]">{release.summary}.</p>
                      </header>

                      <dl className="mt-[32px] flex flex-col gap-[28px]">
                        {release.sections.map((section) => (
                          <div key={section.title} className={`grid gap-[12px] border-t-2 ${RULE} pt-[16px] md:grid-cols-[136px_minmax(0,1fr)] md:gap-[24px]`}>
                            <dt className="ok-chip pt-[4px]">{section.title}</dt>
                            <dd>
                              <ul className="flex flex-col gap-[12px]">
                                {section.items.map((item) => (
                                  <li key={item} className={`${PROSE} flex gap-[12px]`}>
                                    <span className="mt-[11px] size-[6px] flex-none bg-[var(--accent)]" aria-hidden="true" />
                                    <span className="min-w-0"><ItemText text={item} /></span>
                                  </li>
                                ))}
                              </ul>
                            </dd>
                          </div>
                        ))}
                      </dl>

                      <div className={`mt-[32px] border-t-2 ${RULE} pt-[16px] md:grid md:grid-cols-[136px_minmax(0,1fr)] md:gap-[24px]`}>
                        <p className="ok-chip pt-[8px]">Thanks to</p>
                        <ul className="mt-[12px] flex flex-wrap gap-[8px] md:mt-0">
                          {release.credits.map((credit) => (
                            <li key={credit.login} className="min-w-0 max-w-full">
                              <a href={`https://github.com/${credit.login}`} {...ext} title={creditTitle(credit)} className={CHIP}>
                                <span className={`border-e-2 ${RULE}`}><Avatar login={credit.login} size={28} /></span>
                                <span className="min-w-0 truncate text-[14px] font-medium leading-[20px] text-[var(--ink)]">{credit.login}</span>
                                <span className="ok-num shrink-0 font-[family-name:var(--font-text)] text-[12px] text-[var(--muted)]">{creditLabel(credit)}</span>
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </article>
                  </li>
                );
              })}
            </ol>

            <section id="contributors" className={`${ANCHOR} mt-[64px] md:mt-[96px]`} aria-labelledby="contributors-h">
              <SectionHead
                id="contributors-h"
                kicker="Contributors"
                title={<>Built by <Accent>{CONTRIBUTORS.length} people.</Accent></>}
                lede="Everyone whose pull request or issue shaped a release above. Thank you: this is your work."
              />
              {/* cells draw their own right and bottom rules, so a short last row leaves no filled gap */}
              <ul className={`relative z-[2] mt-[32px] grid border-l-2 border-t-2 ${RULE} sm:grid-cols-2 xl:grid-cols-3`}>
                {CONTRIBUTORS.map((person) => (
                  <li key={person.login} className={`min-w-0 border-b-2 border-r-2 ${RULE} bg-[var(--bg)]`}>
                    <a
                      href={`https://github.com/${person.login}`}
                      {...ext}
                      title={creditTitle(person)}
                      className="flex h-full items-center gap-[12px] p-[16px] transition-colors duration-150 hover:bg-[var(--panel-fill)]"
                    >
                      <span className={`border-2 ${RULE}`}><Avatar login={person.login} size={40} /></span>
                      <span className="min-w-0">
                        <span className="flex items-center gap-[8px]">
                          <span className="truncate font-[family-name:var(--font-text)] text-[15px] font-medium text-[var(--ink)]">{person.login}</span>
                          {person.login === MAINTAINER && (
                            <span className="ok-chip shrink-0 bg-[var(--accent)] px-[6px] py-[2px] !text-[10px] !text-[var(--accent-ink)]">Maintainer</span>
                          )}
                        </span>
                        <span className="ok-meta ok-num block">{creditLabel(person)}</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
              <p className={`${PROSE} mt-[24px]`}>
                Want to be here? Pick a{" "}
                <a href={GOOD_FIRST_ISSUES_URL} {...ext} className={LINK}>good first issue</a>
                {" "}or report a bug you hit.
              </p>
            </section>
          </WithToc>
        </div>
      </RailSection>
    </>
  );
}
