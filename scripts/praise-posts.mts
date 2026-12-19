// Saves the words of every X post in lib/praise.ts to lib/praise-posts.json, the copy the site shows when X fails.
//
//   npx tsx scripts/praise-posts.mts
//
// Run it after adding a post. It stops without writing if X doesn't give every post.
import { writeFileSync } from 'node:fs';
import { PRAISE } from '../lib/praise.ts';
import { parseXPost } from '../lib/praise-cards.ts';

const saved: Record<string, unknown> = {};
for (const praise of PRAISE) {
    if (praise.kind !== 'post') continue;
    const response = await fetch(`https://publish.x.com/oembed?url=https://x.com/i/status/${praise.id}&omit_script=true&dnt=true`, { headers: { 'user-agent': 'OpenStock' } });
    const post = response.ok ? parseXPost(await response.json()) : null;
    if (!post) throw new Error(`X gave nothing for ${praise.id} (${response.status}); remove it from lib/praise.ts if it was deleted`);
    saved[praise.id] = post;
}
writeFileSync(new URL('../lib/praise-posts.json', import.meta.url), `${JSON.stringify(saved, null, 2)}\n`);
console.log(`Saved ${Object.keys(saved).length} posts`);
