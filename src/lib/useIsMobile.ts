import { useSyncExternalStore } from "react";

/** Below Tailwind's `lg` breakpoint, where the mobile editor is used. */
const QUERY = "(max-width: 1023px)";

const subscribe = (onChange: () => void) => {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  // Some browsers and emulators skip "change" when the size jumps.
  window.addEventListener("resize", onChange);
  return () => {
    media.removeEventListener("change", onChange);
    window.removeEventListener("resize", onChange);
  };
};

export const useIsMobile = () =>
  useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
