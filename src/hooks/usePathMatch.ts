"use client";

// Pages built once as a shell ("_") and served for every id (out/_redirects, see docs/cloudflare.md)
// read the real id from the address in the browser. usePathname() follows client-side navigation;
// on the first load of a shell it can still name the shell ("/…/_"), so the address bar decides then.

import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";

const noSubscribe = () => () => {};

/**
 * The address matched against `re`: undefined while the page is the prebuilt shell (before React
 * takes over, so the build-time HTML and the first browser render agree), then the match or null.
 */
export function usePathMatch(re: RegExp): RegExpExecArray | null | undefined {
  const routed = usePathname();
  const live = useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );
  if (!live) return undefined;
  const path = routed && !/\/_\/?$/.test(routed) ? routed : window.location.pathname;
  return re.exec(path);
}
