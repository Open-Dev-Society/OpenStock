import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import ProfileForm from "@/components/profile/ProfileForm";
import PasswordForm from "@/components/profile/PasswordForm";
import { auth, getSession } from "@/lib/better-auth/auth";
import { getUserWatchlist } from "@/lib/actions/watchlist.actions";
import { getUserAlerts } from "@/lib/actions/alert.actions";
import { alertsEnabled } from "@/lib/market-data";
import { Card } from "@/components/concept/redesign-app/ui";

export const metadata = { title: "Profile · OpenStock app concept", robots: { index: false, follow: false } };

// The profile (app/(root)/profile): who you are, what you watch, how you sign in. The forms are the app's own
// (same server actions and validation); inside the concept they pick up the new palette through the token remap in app.css.
export default async function ProfileConcept() {
  const session = await getSession();
  if (!session?.user) redirect("/sign-in");
  const { user } = session;
  const [t, locale, accounts, watchlist, alerts] = await Promise.all([
    getTranslations("ProfilePage"),
    getLocale(),
    auth.api.listUserAccounts({ headers: await headers() }).catch(() => []),
    getUserWatchlist(),
    getUserAlerts(),
  ]);
  const methodLabels: Record<string, string> = { credential: t("methodCredential"), google: "Google", github: "GitHub" };
  const linked = new Set(accounts.map((a: { providerId: string }) => a.providerId));
  const activeAlerts = alerts.filter((a: { triggered?: boolean }) => !a.triggered).length;
  const memberSince = new Date(user.createdAt).toLocaleDateString(locale, { month: "long", year: "numeric" });
  const stats = [
    { label: t("statWatching"), value: watchlist.length },
    { label: alertsEnabled ? t("statActiveAlerts") : t("statPausedAlerts"), value: activeAlerts },
    { label: t("statSignInMethods"), value: linked.size },
  ];

  return (
    <div className="flex flex-col gap-4">
      <section className="fa-card flex flex-wrap items-center gap-x-6 gap-y-4 p-4">
        <div className="flex min-w-0 flex-1 basis-64 items-center gap-3.5">
          <span className="fa-avatar !size-12 !text-[20px]" aria-hidden="true">{user.name?.[0]?.toUpperCase() ?? "?"}</span>
          <div className="min-w-0">
            <h1 dir="auto" className="truncate text-[20px] font-semibold leading-[26px] text-[var(--ink)] rtl:text-right">{user.name}</h1>
            <p className="truncate text-[13px] text-[var(--muted)]">{user.email} · {t("memberSince", { date: memberSince })}</p>
          </div>
        </div>
        <dl className="grid grid-cols-3 gap-6">
          {stats.map(({ label, value }) => (
            <div key={label} className="min-w-0">
              <dt className="truncate text-[12px] text-[var(--subtle)]">{label}</dt>
              <dd className="ok-num text-[20px] font-semibold text-[var(--ink)]">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="grid items-start gap-4 xl:grid-cols-12">
        <Card title={t("detailsTitle")} sub={t("detailsSub")} className="xl:col-span-7">
          <ProfileForm
            initial={{
              name: user.name,
              country: user.country ?? "US",
              investmentGoals: user.investmentGoals ?? "Growth",
              riskTolerance: user.riskTolerance ?? "Medium",
              preferredIndustry: user.preferredIndustry ?? "Technology",
            }}
          />
        </Card>
        <div className="flex min-w-0 flex-col gap-4 xl:col-span-5">
          <Card title={t("signInMethodsTitle")} sub={t("signInMethodsSub")}>
            <ul className="fa-rows">
              {[...linked].map((id) => (
                <li key={id} className="flex h-11 items-center gap-3 px-3.5">
                  <span className="flex-1 text-[13.5px] font-medium text-[var(--ink)]">{methodLabels[id] ?? id}</span>
                  <span className="fa-pill is-on">{t("connected")}</span>
                </li>
              ))}
            </ul>
          </Card>
          {linked.has("credential") && (
            <Card title={t("passwordTitle")} sub={t("passwordSub")}>
              <PasswordForm />
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
