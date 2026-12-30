"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect, type RefObject } from "react";

/** The page the visitor arrived on, and whether they have been on another since. */
let arrived: string | undefined;
let been = false;
/** The same, across a reload or a page outside of this app: for as long as the tab is open. */
export const SEEN = "squares-seen";

/**
 * The opening is for arriving on the site. Whoever comes to the landing from another page of it finds the page as the
 * opening leaves it (.root[data-returned]); going back would otherwise play all of it again. Every page calls this, the
 * landing with its root.
 */
export function useReturn(root?: RefObject<HTMLElement | null>) {
  const path = usePathname();
  useLayoutEffect(() => {
    arrived ??= path;
    if (path !== arrived) been = true;
    try {
      if (root && sessionStorage.getItem(SEEN)) been = true;
      sessionStorage.setItem(SEEN, "yes");
    } catch {}
    if (been && root?.current) Object.assign(root.current.dataset, { opened: "yes", returned: "yes" });
  }, [path, root]);
}
