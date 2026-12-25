"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import NProgress from "nprogress";

NProgress.configure({
  showSpinner: false,
  speed: 400,
  minimum: 0.1,
});

export default function ProgressBar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const previousPathRef = useRef(pathname);

  useEffect(() => {
    if (previousPathRef.current !== pathname) {
      NProgress.done();
      previousPathRef.current = pathname;
    }
  }, [pathname, searchParams]);

  useEffect(() => {
    const handleAnchorClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      const anchor = target.closest("a");

      if (anchor) {
        const href = anchor.getAttribute("href");
        const targetAttr = anchor.getAttribute("target");

        // Skip external links, new tab links, and same-page anchors
        if (
          targetAttr === "_blank" ||
          !href ||
          href.startsWith("#") ||
          href.startsWith("http") ||
          href.startsWith("mailto:") ||
          href.startsWith("tel:")
        ) {
          return;
        }

        // Only start progress for internal navigation
        if (href.startsWith("/") || href.startsWith(globalThis.location.origin)) {
          NProgress.start();
        }
      }
    };

    // Handle browser back/forward buttons
    const handlePopState = () => {
      NProgress.start();
    };

    document.addEventListener("click", handleAnchorClick);
    globalThis.addEventListener("popstate", handlePopState);

    return () => {
      document.removeEventListener("click", handleAnchorClick);
      globalThis.removeEventListener("popstate", handlePopState);
    };
  }, []);

  return null;
}
