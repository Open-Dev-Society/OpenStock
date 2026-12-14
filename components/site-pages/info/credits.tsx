// GitHub avatars at small fixed sizes: nothing for next/image to gain, and github.com isn't an allowed image host.
/* eslint-disable @next/next/no-img-element */
import { MAINTAINER, RELEASES, type Credit } from "@/lib/changelog";
import { REPO_URL } from "@/lib/constants";

// The changelog's helpers, as /changelog has them: PR links in items, credit labels, everyone across every release.

/** "#123" in an item becomes a link to that pull request. */
export function ItemText({ text }: { text: string }) {
  return (
    <>
      {text.split(/\s*(#\d+)/).map((part, i) =>
        /^#\d+$/.test(part) ? (
          <a key={i} href={`${REPO_URL}/pull/${part.slice(1)}`} target="_blank" rel="noreferrer" className="ms-[6px] whitespace-nowrap font-[family-name:var(--font-mono)] text-[12px] text-[var(--muted)] transition-colors hover:text-[var(--accent)] hover:underline" aria-label={`Pull request ${part}`}>
            {part}
          </a>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
export const creditLabel = ({ prs = [], issues = [] }: Credit) =>
  [prs.length ? plural(prs.length, "PR") : "", issues.length ? plural(issues.length, "issue") : ""].filter(Boolean).join(" · ");
export const creditTitle = ({ prs = [], issues = [] }: Credit) =>
  [prs.length ? `Pull requests ${prs.map((n) => `#${n}`).join(" ")}` : "", issues.length ? `Issues ${issues.map((n) => `#${n}`).join(" ")}` : ""].filter(Boolean).join(" · ");

/** A square GitHub avatar: people are page, not product. */
export function Avatar({ login, size }: { login: string; size: number }) {
  return (
    <img
      src={`https://github.com/${login}.png?size=${size * 2}`}
      alt=""
      width={size}
      height={size}
      loading="lazy"
      className="flex-none bg-[var(--tint-1)] object-cover"
      style={{ width: size, height: size }}
    />
  );
}

/** Everyone across every release, the maintainer first, then by pull requests and issues. */
export const CONTRIBUTORS = Object.values(
  RELEASES.flatMap((r) => r.credits).reduce<Record<string, Required<Credit>>>((all, { login, prs = [], issues = [] }) => {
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

/** Pull requests credited across every release, each counted once. */
export const PR_COUNT = new Set(RELEASES.flatMap((r) => r.credits.flatMap((c) => c.prs ?? []))).size;
