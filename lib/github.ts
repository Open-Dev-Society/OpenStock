import { cache } from "react";
import { after } from "next/server";

type RepoStats = { stars: number; forks: number };

// The last numbers GitHub gave this server. A new one starts from these, read on 20 December 2026.
let last: RepoStats = { stars: 22557, forks: 2808 };

async function refresh(): Promise<RepoStats> {
    try {
        const res = await fetch('https://api.github.com/repos/Open-Dev-Society/OpenStock', {
            headers: { 'User-Agent': 'OpenStock' }, // GitHub answers 403 without one, and Workers sends none
            next: { revalidate: 86400 },
            signal: AbortSignal.timeout(1500),
        });
        if (res.ok) {
            const repo = await res.json();
            last = { stars: repo.stargazers_count, forks: repo.forks_count };
        }
    } catch {
        // keep the last good numbers
    }
    return last;
}

/** Our GitHub stars and forks. A page waits 150 ms at most; a slower answer is there for the next one. */
export const getRepoStats = cache(async (): Promise<RepoStats> => {
    const fresh = refresh();
    try {
        after(() => fresh); // Workers stops what is still running once the page is sent
    } catch {
        // outside a request, as in a build
    }
    return Promise.race([fresh, new Promise<RepoStats>((resolve) => setTimeout(() => resolve(last), 150))]);
});
