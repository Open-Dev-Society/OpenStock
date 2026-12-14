"use client";

import { useEffect } from "react";

/** Opens the <details> a link points at (#id), on load and on every hash change, so jump links land on an open answer. */
export default function OpenOnHash() {
  useEffect(() => {
    const open = () => {
      const el = location.hash ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
      if (el instanceof HTMLDetailsElement) el.open = true;
    };
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, []);
  return null;
}
