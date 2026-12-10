import { Button } from "@/components/concept/fusion-kit/primitives";
import { REGISTERED_USERS } from "@/lib/sponsors";
export default function Love() {
  return (
    <section className="bg-[var(--dark)] py-10 md:py-12" aria-labelledby="love-h">
      <div className="ok-wrap flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:gap-6">
          <p className="font-[family-name:var(--font-data)] text-[56px] font-black leading-[56px] tracking-[-3px] text-[var(--tint-5)] md:text-[72px] md:leading-[72px]">{REGISTERED_USERS}</p>
          <div className="sm:pb-1">
            <p className="ok-chip text-white/70">Registered users</p>
            <h2 id="love-h" className="mt-1 font-[family-name:var(--font-display)] text-[32px] leading-[32px] text-white md:text-[40px] md:leading-[40px]">
              Chose an open app over a paid plan
            </h2>
          </div>
        </div>
        <Button href="/love" variant="light" className="self-start lg:self-auto">
          Read the wall of love ↗
        </Button>
      </div>
    </section>
  );
}
