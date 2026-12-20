// The first cell of every page after the landing: its h1 across eight columns, what the page is for across four.

import type { ReactNode } from "react";

import { Mark } from "./frame";

export function PageHead({ title, accent, lead, children }: { readonly title: string; readonly accent: string; readonly lead: ReactNode; readonly children?: ReactNode }) {
  return (
    <div className="os-container os-rule-b grid min-[996px]:grid-cols-12">
      <Mark className="-bottom-[7px] -left-1.5" />
      <Mark className="-bottom-[7px] -right-1.5" />
      <h1 className="os-h1 os-rise px-[var(--cell)] pb-4 pt-10 min-[996px]:col-span-8 min-[996px]:self-center min-[996px]:py-16">
        {title} <span className="os-accent">{accent}</span>
      </h1>
      <div className="os-rise flex flex-col gap-5 px-[var(--cell)] pb-8 [--delay:90ms] min-[996px]:col-span-4 min-[996px]:justify-center min-[996px]:border-l min-[996px]:border-[var(--line)] min-[996px]:py-10">
        <p className="os-read">{lead}</p>
        {children !== undefined && <div className="flex flex-wrap gap-2">{children}</div>}
      </div>
    </div>
  );
}
