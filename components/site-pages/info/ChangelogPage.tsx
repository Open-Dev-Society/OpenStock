// /changelog: a jump row of release dates, then a ledger with the date held beside each release (#release-<id>), then
// everyone credited (#contributors). All of it comes from lib/changelog.ts.

import { Button, TextLink } from "@/components/site/controls";
import { Mark, SectionDivider, SectionHeading } from "@/components/site/frame";
import { LINKS } from "@/components/site/links";
import { PageHead } from "@/components/site/page-head";
import { Reveal } from "@/components/site/reveal";
import { MAINTAINER, RELEASES, type Credit } from "@/lib/changelog";
import { GOOD_FIRST_ISSUES_URL } from "@/lib/constants";
import { Avatar } from "./Avatar";
import { CellGrid, CellLink } from "./cells";

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;
const creditLabel = ({ prs = [], issues = [] }: Credit) =>
  [prs.length ? plural(prs.length, "PR") : "", issues.length ? plural(issues.length, "issue") : ""].filter(Boolean).join(" · ");
const creditTitle = ({ prs = [], issues = [] }: Credit) =>
  [prs.length ? `Pull requests ${prs.map((n) => `#${n}`).join(" ")}` : "", issues.length ? `Issues ${issues.map((n) => `#${n}`).join(" ")}` : ""].filter(Boolean).join(" · ");

// Everyone across every release, the maintainer first, then by pull requests and issues
const PEOPLE = Object.values(
  RELEASES.flatMap((release) => release.credits).reduce<Record<string, Required<Credit>>>((all, { login, prs = [], issues = [] }) => {
    const person = (all[login] ??= { login, prs: [], issues: [] });
    person.prs.push(...prs);
    person.issues.push(...issues);
    return all;
  }, {}),
).sort(
  (a, b) =>
    Number(b.login === MAINTAINER) - Number(a.login === MAINTAINER) ||
    b.prs.length - a.prs.length ||
    b.issues.length - a.issues.length ||
    a.login.localeCompare(b.login),
);

const PRESS = "transition-[background-color,scale] duration-[var(--dur-short)] hover:bg-[var(--tint-strong)] active:scale-95 motion-reduce:transition-none";

/** "#123" in an item becomes a link to that pull request. */
function ItemText({ text }: { text: string }) {
  return text.split(/\s*(#\d+)/).map((part, index) =>
    /^#\d+$/.test(part) ? (
      <a
        key={index}
        href={`${LINKS.github}/pull/${part.slice(1)}`}
        rel="noopener"
        aria-label={`Pull request ${part}`}
        className="os-mono ml-2 inline-block underline decoration-[var(--line-strong)] underline-offset-4 transition-colors duration-[var(--dur-short)] hover:text-[var(--accent)] hover:decoration-current"
      >
        {part}
      </a>
    ) : (
      <span key={index}>{part}</span>
    ),
  );
}

export default function ChangelogPage() {
  return (
    <>
      <PageHead
        title="Everything that changed"
        accent="in OpenStock."
        lead={<><b>Every release since we started in September 2025, in plain words.</b> Changes link to their pull requests on GitHub.</>}
      >
        <Button href={LINKS.dashboard}>Open dashboard</Button>
        <Button href="#contributors" variant="secondary">Meet the {PEOPLE.length} contributors</Button>
      </PageHead>

      <section className="os-section">
        <SectionDivider index={1} total={2} label="Releases" />
        <div className="os-container os-head">
          <SectionHeading accent="release." className="pb-2">Release by</SectionHeading>
        </div>
        <nav aria-label="Releases by date" className="os-container os-rule-t os-rule-b">
          <ul className="flex flex-wrap gap-2 p-[var(--cell)]">
            {RELEASES.map((release) => (
              <li key={release.id}>
                <a href={`#release-${release.id}`} className={`os-chip !min-h-10 ${PRESS}`}>{release.date}</a>
              </li>
            ))}
          </ul>
        </nav>

        <ol className="os-container">
          {RELEASES.map((release, index) => (
            <li key={release.id} id={`release-${release.id}`} className="os-rule-b relative grid min-[996px]:grid-cols-[3fr_9fr]">
              <Mark className="-bottom-[7px] -left-1.5" />
              <Mark className="-bottom-[7px] -right-1.5" />
              <div className="px-[var(--cell)] pt-8 min-[996px]:pb-8">
                <p className="flex flex-wrap items-center gap-3 min-[996px]:sticky min-[996px]:top-[calc(var(--nav-h)+24px)] min-[996px]:min-h-9">
                  <time dateTime={release.id} className="os-mono">{release.date}</time>
                  {index === 0 && <span className="os-chip">Latest</span>}
                </p>
              </div>
              <div className="min-w-0 min-[996px]:border-l min-[996px]:border-[var(--line)]">
                <Reveal className="flex flex-col gap-2 px-[var(--cell)] pb-6 pt-3 min-[996px]:pt-8">
                  <h3 className="os-h3">{release.title}</h3>
                  <p className="os-desc max-w-[640px]">{release.summary}.</p>
                </Reveal>
                {release.sections.map((group) => (
                  <div key={group.title} className="os-rule-t grid min-[768px]:grid-cols-[1fr_3fr]">
                    <h4 className="px-[var(--cell)] pt-5 font-medium text-[var(--accent)] min-[768px]:pb-5">{group.title}</h4>
                    <ul className="flex min-w-0 flex-col gap-3 px-[var(--cell)] pb-5 pt-2 min-[768px]:border-l min-[768px]:border-[var(--line)] min-[768px]:pt-5">
                      {group.items.map((item) => (
                        <li key={item} className="os-desc max-w-[640px] [overflow-wrap:anywhere]"><ItemText text={item} /></li>
                      ))}
                    </ul>
                  </div>
                ))}
                <div className="os-rule-t flex flex-wrap items-center gap-2 px-[var(--cell)] py-5">
                  <p className="mr-2 text-[var(--muted)]">Thanks to</p>
                  <ul className="contents">
                    {release.credits.map((credit) => (
                      <li key={credit.login}>
                        <a
                          href={`https://github.com/${credit.login}`}
                          rel="noopener"
                          title={creditTitle(credit)}
                          className={`flex min-h-10 items-center gap-2 rounded-[var(--radius-chip)] bg-[var(--surface)] p-1 pr-3 ${PRESS}`}
                        >
                          <Avatar login={credit.login} size={32} />
                          <span className="os-label min-w-0 [overflow-wrap:anywhere]">{credit.login}</span>
                          <span className="os-mono shrink-0 text-[var(--muted)]">{creditLabel(credit)}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section id="contributors" className="os-section">
        <SectionDivider index={2} total={2} label="Contributors" />
        <div className="os-container os-head flex flex-col gap-5">
          <SectionHeading accent={`${PEOPLE.length} people.`} className="pb-2">Built by</SectionHeading>
          <Reveal as="p" className="os-read max-w-[640px]">
            <b>Everyone whose pull request or issue shaped a release above.</b> Thank you: this is your work.
          </Reveal>
        </div>
        <CellGrid columns="grid-cols-2 min-[768px]:grid-cols-3 min-[996px]:grid-cols-4">
            {PEOPLE.map((person) => (
              <li key={person.login}>
                <CellLink href={`https://github.com/${person.login}`} title={creditTitle(person)} className="min-[640px]:!flex-row min-[640px]:!gap-3">
                  <Avatar login={person.login} size={40} />
                  <span className="flex min-w-0 flex-col">
                    <span className="font-medium [overflow-wrap:anywhere]">{person.login}</span>
                    <span className="os-mono text-[var(--muted)]">{creditLabel(person)}</span>
                    {person.login === MAINTAINER && <span className="os-mono text-[var(--accent)]">Maintainer</span>}
                  </span>
                </CellLink>
              </li>
            ))}
        </CellGrid>
        <div className="os-container os-cell os-rule-b">
          <p className="os-desc">
            <b>Want to be here?</b> Pick a <TextLink href={GOOD_FIRST_ISSUES_URL} inline>good first issue</TextLink> or report a bug you hit.
          </p>
        </div>
      </section>
    </>
  );
}
