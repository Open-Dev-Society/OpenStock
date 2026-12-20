import { MAINTAINER, RELEASES, type Credit } from '@/lib/changelog';

// Apart from lib/changelog.ts, so the app's release banner doesn't carry every release to the browser.
// Everyone across every release, the maintainer first, then by pull requests and issues
export const CONTRIBUTORS = Object.values(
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
