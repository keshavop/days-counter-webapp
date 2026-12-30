"use client";

import { useEffect, useState } from "react";

/**
 * False on the server and during hydration, true after. Use it to hold back text that
 * depends on the device's locale or clock, so server and client markup always match.
 */
export function useMounted(): boolean {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}
