import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Bell, KeyRound, ShieldCheck, Star } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import Panel from "@/components/Panel";
import ProfileForm from "@/components/profile/ProfileForm";
import PasswordForm from "@/components/profile/PasswordForm";
import { auth, getSession } from "@/lib/better-auth/auth";
import { getUserWatchlist } from "@/lib/actions/watchlist.actions";
import { getUserAlerts } from "@/lib/actions/alert.actions";
import { alertsEnabled } from "@/lib/market-data";

export async function generateMetadata() {
    const t = await getTranslations('ProfilePage');
    return { title: `${t('metaTitle')} | OpenStock` };
}

export default async function ProfilePage() {
    const session = await getSession();
    if (!session?.user) redirect('/sign-in');
    const { user } = session;
    const t = await getTranslations('ProfilePage');
    const locale = await getLocale();

    const methodLabels: Record<string, string> = {
        credential: t('methodCredential'),
        google: 'Google',
        github: 'GitHub',
    };

    const [accounts, watchlist, alerts] = await Promise.all([
        auth.api.listUserAccounts({ headers: await headers() }).catch(() => []),
        getUserWatchlist(),
        getUserAlerts(),
    ]);
    const linked = new Set(accounts.map((a: { providerId: string }) => a.providerId));
    const activeAlerts = alerts.filter((a: { triggered?: boolean }) => !a.triggered).length;
    const memberSince = new Date(user.createdAt).toLocaleDateString(locale, { month: 'long', year: 'numeric' });

    const stats = [
        { label: t('statWatching'), value: watchlist.length, icon: Star },
        { label: alertsEnabled ? t('statActiveAlerts') : t('statPausedAlerts'), value: activeAlerts, icon: Bell },
        { label: t('statSignInMethods'), value: linked.size, icon: ShieldCheck },
    ];

    return (
        <>
            <section className="hatch">
                <div className="card flex flex-wrap items-center gap-4 px-4 py-4">
                    <span className="grid size-12 flex-none place-items-center rounded-full bg-brand-soft text-[19px] font-bold text-brand-ink shadow-[inset_0_0_0_1px_oklch(0.8_0.13_176/0.35),0_0_24px_oklch(0.8_0.13_176/0.12)]">
                        {user.name?.[0]?.toUpperCase() ?? '?'}
                    </span>
                    <div className="min-w-0 flex-1">
                        <h1 dir="auto" className="truncate text-[20px] font-bold tracking-[-0.03em] rtl:text-right">{user.name}</h1>
                        <p className="truncate text-[13px] text-faint">{user.email} · {t('memberSince', { date: memberSince })}</p>
                    </div>
                </div>
                <div className="bento mt-1">
                    {stats.map(({ label, value, icon: Icon }) => (
                        <div key={label} className="bento-tile col-span-4 gap-3 max-lg:col-span-12">
                            <div className="bento-head"><span className="bento-ico"><Icon /></span>{label}</div>
                            <p className="bento-value">{value}</p>
                        </div>
                    ))}
                </div>
            </section>

            <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(320px,420px)]">
                <Panel title={t('detailsTitle')}>
                    <ProfileForm
                        initial={{
                            name: user.name,
                            country: user.country ?? 'US',
                            investmentGoals: user.investmentGoals ?? 'Growth',
                            riskTolerance: user.riskTolerance ?? 'Medium',
                            preferredIndustry: user.preferredIndustry ?? 'Technology',
                        }}
                    />
                </Panel>

                <div className="flex min-w-0 flex-col gap-4">
                    <Panel title={t('signInMethodsTitle')}>
                        <ul className="row-list">
                            {[...linked].map((id) => (
                                <li key={id} className="flex items-center gap-3 px-3.5 py-3">
                                    <span className="bento-ico"><KeyRound /></span>
                                    <span className="flex-1 font-semibold">{methodLabels[id] ?? id}</span>
                                    <span className="pill is-brand">{t('connected')}</span>
                                </li>
                            ))}
                        </ul>
                    </Panel>

                    {linked.has('credential') && (
                        <Panel title={t('passwordTitle')} sub={t('passwordSub')}>
                            <PasswordForm />
                        </Panel>
                    )}
                </div>
            </div>
        </>
    );
}
