"use client";

// Keeping an eye on a stock from its public page. The page is cached for everyone and never knows who is reading:
// a visitor gets the kit's star (a list in this browser), and a browser last seen signed in gets the real watchlist.

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { NextIntlClientProvider, type AbstractIntlMessages } from "next-intl";
import { toast } from "sonner";
import { TextLink } from "@/components/site/controls";
import { BellIcon, StarIcon } from "@/components/site/icons";
import { LINKS } from "@/components/site/links";
import { useSignedIn } from "@/components/site/signed-in";
import { StarButton, useYourList } from "@/components/site/your-list";
import CreateAlertModal from "@/components/watchlist/CreateAlertModal";
import { addToWatchlist, isStockInWatchlist, removeFromWatchlist } from "@/lib/actions/watchlist.actions";

const hasSession = async () => {
  const answer = await fetch("/api/auth/get-session", { credentials: "same-origin" });
  if (!answer.ok) return false;
  const session: { user?: unknown } | null = await answer.json();
  return Boolean(session?.user);
};

type Company = { readonly symbol: string; readonly name: string };

export function WatchRow(company: Company) {
  return useSignedIn() ? <Watchlist {...company} /> : <Star {...company} />;
}

function Star({ symbol, name }: Company) {
  const on = useYourList().has(symbol);
  return (
    <>
      <StarButton symbol={symbol} name={name} className="!size-11" />
      <p className="os-desc">{on ? "On your list, kept in this browser." : "Star it to add it to your list."}</p>
    </>
  );
}

function Watchlist({ symbol, name }: Company) {
  const router = useRouter();
  const [on, setOn] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let here = true;
    isStockInWatchlist(symbol).then((is) => here && setOn(is), () => undefined); // signed out since: the click asks again
    return () => {
      here = false;
    };
  }, [symbol]);

  const toggle = async () => {
    setBusy(true);
    try {
      if (!(await hasSession())) return router.push(LINKS.getStarted);
      const result = on ? await removeFromWatchlist(symbol) : await addToWatchlist(symbol, name);
      if (result && typeof result === "object" && "error" in result) {
        toast.error(String(result.error));
        return;
      }
      setOn(!on);
    } catch {
      toast.error("Could not update the watchlist");
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <button type="button" onClick={toggle} disabled={busy} aria-pressed={on} className="os-btn os-btn--secondary ml-1">
        <StarIcon filled={on} className="size-4 text-[var(--accent)]" />
        {on ? "On your watchlist" : "Add to watchlist"}
      </button>
      {on && <TextLink href={LINKS.watchlist} className="ml-auto pr-2">See the list</TextLink>}
    </>
  );
}

/** Opens the app's own alert dialog; a visitor goes to sign up. `messages` is the CreateAlertModal namespace. */
export function AlertButton({ symbol, messages }: { readonly symbol: string; readonly messages: AbstractIntlMessages }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  // The dialog mounts once the session is known, then opens on its own trigger
  useEffect(() => {
    if (ready) button.current?.click();
  }, [ready]);

  const ask = async () => {
    if (await hasSession().catch(() => false)) setReady(true);
    else router.push(LINKS.signUp);
  };
  const look = "os-btn os-btn--secondary shrink-0 max-[639px]:w-11 max-[639px]:!px-0";
  const label = <><BellIcon className="size-4 text-[var(--accent)]" /><span className="max-[639px]:sr-only">Set an alert</span></>;
  if (!ready) return <button type="button" onClick={ask} className={look}>{label}</button>;
  return (
    <NextIntlClientProvider locale="en" messages={messages} timeZone="UTC">
      <CreateAlertModal symbol={symbol}>
        <button ref={button} type="button" className={look}>{label}</button>
      </CreateAlertModal>
    </NextIntlClientProvider>
  );
}
