// The 404: what happened, the stock list and the way home. Used inside the public site's frame.

import { Button } from "@/components/site/controls";
import { AsciiField } from "@/components/site/frame";
import { SearchIcon } from "@/components/site/icons";
import { LINKS } from "@/components/site/links";
import { PageHead } from "@/components/site/page-head";

export default function NotFound() {
  return (
    <>
      <PageHead
        title="This page"
        accent="isn’t here."
        lead={
          <>
            <b>The address may be mistyped, or we don’t list that company.</b> Look it up among every S&P 500 and Nasdaq-100 company.
          </>
        }
      >
        <Button href={LINKS.stocks}>
          <SearchIcon />
          Search stocks
        </Button>
        <Button href="/" variant="secondary">
          Go to the home page
        </Button>
      </PageHead>
      <div aria-hidden="true" className="os-container os-rule-b relative grid min-h-[280px] place-items-center overflow-hidden">
        <AsciiField columns={170} rows={18} fade="up" className="absolute inset-0" />
        <p className="os-h1 relative border border-[var(--line-strong)] bg-[var(--paper)] px-10 py-8 tabular-nums">404</p>
      </div>
    </>
  );
}
