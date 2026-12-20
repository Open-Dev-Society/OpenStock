import { getTranslations } from "next-intl/server";

// Shown inside the workspace while a page renders, so navigation never feels frozen.
export default async function Loading() {
    const t = await getTranslations('Common');
    return (
        <div className="flex flex-col gap-4" aria-busy="true" aria-label={t('loading')}>
            <div className="flex flex-col gap-2 px-1 pt-1">
                <span className="skeleton h-7 w-48" />
                <span className="skeleton h-4 w-72" />
            </div>
            <section className="hatch">
                <div className="bento">
                    {[0, 1, 2, 3].map((i) => (
                        <div key={i} className="bento-tile h-[124px]"><span className="skeleton h-4 w-24" /><span className="skeleton h-7 w-32" /><span className="skeleton h-4 w-40" /></div>
                    ))}
                </div>
            </section>
            <section className="hatch">
                <div className="card h-[420px] p-4"><span className="skeleton block size-full" /></div>
            </section>
        </div>
    );
}
