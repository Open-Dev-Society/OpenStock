"use client";

// Public pages are cached for everyone and never read the session (each read was a paid call). So the app leaves a note
// in this browser when it opens, the sign-in pages clear it, and the header reads it. It only picks a label and a link:
// a stale note sends the visitor to /dashboard, which sends them to /sign-in, which clears it.

import { useEffect, useSyncExternalStore } from "react";

const KEY = "openstock:signed-in";
const subscribe = (listener: () => void) => {
  window.addEventListener("storage", listener);
  return () => window.removeEventListener("storage", listener);
};
const read = () => {
  try {
    return window.localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
};

/** True when this browser was last seen signed in. False on the server and while the page hydrates. */
export const useSignedIn = () => useSyncExternalStore(subscribe, read, () => false);

/** Leaves the note (the app's layout) or clears it (the auth layout, which only a signed-out visitor sees). */
export function SignedInNote({ on }: { readonly on: boolean }) {
  useEffect(() => {
    try {
      if (on) window.localStorage.setItem(KEY, "1");
      else window.localStorage.removeItem(KEY);
      window.dispatchEvent(new StorageEvent("storage", { key: KEY }));
    } catch {
      // A browser that keeps nothing always gets the signed-out header.
    }
  }, [on]);
  return null;
}
