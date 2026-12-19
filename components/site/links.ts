import { DISCORD_URL, REPO_URL } from "@/lib/constants";
import { SPONSOR_CONTACT_EMAIL } from "@/lib/sponsors";

/** Where the public site's links go, in one place. */
export const LINKS = {
  getStarted: "/sign-in", // it links to "Create an account"; a signed-in visitor is sent on to the dashboard
  signUp: "/sign-up",
  dashboard: "/dashboard",
  watchlist: "/watchlist",
  stocks: "/s",
  guides: "/compare",
  changelog: "/changelog",
  architecture: "/api-docs",
  love: "/love",
  sponsor: "/sponsor",
  sponsorTiers: "/sponsor#tiers",
  about: "/about",
  help: "/help",
  terms: "/terms",
  github: REPO_URL,
  readmeDocker: `${REPO_URL}#docker-setup`,
  manifesto: `${REPO_URL}#manifesto`,
  discord: DISCORD_URL,
  linkedin: "https://www.linkedin.com/company/opendevsociety-in/",
  openDevSociety: "https://opendevsociety.org",
  email: `mailto:${SPONSOR_CONTACT_EMAIL}`,
  sponsorEmail: `mailto:${SPONSOR_CONTACT_EMAIL}?subject=Sponsoring%20OpenStock`,
} as const;
