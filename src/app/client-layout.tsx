// PATH: src/app/client-layout.tsx
"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

import HeaderFR from "@/components/fr/Header";
import FooterFR from "@/components/fr/Footer";
import ScrollToTop from "@/components/ScrollToTop";
import { isEuLocale } from "@/lib/eu-locales-core";
import { isReviewReturn } from "@/lib/review-return";

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  // The floating shortcut can cover the invoice and retry buttons on narrow screens.
  const showShortcut = !isReviewReturn(pathname);
  const firstSegment = pathname.split("/").filter(Boolean)[0] || "fr";
  const localizedEuRoute = isEuLocale(firstSegment) ? firstSegment : null;
  const hasOwnLocalizedShell = Boolean(
    localizedEuRoute && localizedEuRoute !== "fr",
  );

  useEffect(() => {
    document.documentElement.lang = localizedEuRoute || "fr";
    const closeEvent = new Event("close-mobile-menu");
    window.dispatchEvent(closeEvent);
  }, [pathname, localizedEuRoute]);

  if (hasOwnLocalizedShell) {
    return (
      <>
        {children}
        {showShortcut && <ScrollToTop />}
      </>
    );
  }

  return (
    <>
      <HeaderFR />
      <main className="pt-[88px] lg:pt-[110px]">{children}</main>
      <FooterFR />
      {showShortcut && <ScrollToTop />}
    </>
  );
}
