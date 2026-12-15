import { useEffect, useLayoutEffect, useState } from "react";

/** useLayoutEffect in the browser, useEffect on the server (where neither runs), so the prerender stays quiet. */
export const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * False in the prerendered HTML and during hydration, true right after.
 * Use it for parts that must exist only in the browser (the interactive demo),
 * so the first browser render matches the HTML and hydration has nothing to fix.
 */
export function useMounted() {
  const [mounted, setMounted] = useState(false);
  useIsoLayoutEffect(() => setMounted(true), []);
  return mounted;
}
