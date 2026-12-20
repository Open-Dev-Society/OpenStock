import { REPO_URL } from "@/lib/constants";

// Prefilled post for the share button. Keep it within X's 280 characters (the link counts as 23).
const SHARE_TEXT = `OpenStock: a free, open-source alternative to paid stock terminals.

TradingView charts, watchlists, a sector heatmap and ⌘K search across every exchange. No subscription, and you can self-host it.

Built by @ravixalgorithm and Open Dev Society`;
export const SHARE_URL = `https://x.com/intent/post?text=${encodeURIComponent(SHARE_TEXT)}&url=${encodeURIComponent(REPO_URL)}`;
export const ADD_PRAISE_URL = `${REPO_URL}/edit/main/lib/praise.ts`;
