"use client";

import * as React from "react";
import Script from "next/script";
import { Toaster } from "sonner";
import { useStoreUI } from "@/store/use-store-ui";
import type { StoreSettingsDTO } from "@/types/store";
import { NavigationLoader } from "@/components/ui/perfume-loader";

export function StoreProviders({ children }: { children: React.ReactNode }) {
  const locale = useStoreUI((s) => s.locale);
  const currency = useStoreUI((s) => s.currency);
  const settings = useStoreUI((s) => s.settings);
  const setLocale = useStoreUI((s) => s.setLocale);
  const setCurrency = useStoreUI((s) => s.setCurrency);
  const setSettings = useStoreUI((s) => s.setSettings);

  // Sync HTML dir & lang dynamically whenever locale toggles
  React.useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
  }, [locale]);

  // Fetch live white-label StoreSettings on mount
  React.useEffect(() => {
    let active = true;
    fetch("/api/store/settings")
      .then((res) => res.json())
      .then((json) => {
        if (active && json?.success && json.data) {
          setSettings(json.data as StoreSettingsDTO);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [setSettings]);

  // Enforce enabled locales and currencies configured in Site Settings
  React.useEffect(() => {
    const enabledLocales = settings.siteConfig?.enabledLocales;
    if (enabledLocales && enabledLocales.length > 0 && !enabledLocales.includes(locale)) {
      const nextLocale =
        enabledLocales.includes(settings.siteConfig.defaultLocale)
          ? settings.siteConfig.defaultLocale
          : enabledLocales[0];
      setLocale(nextLocale);
    }

    const enabledCurrencies = settings.siteConfig?.enabledCurrencies;
    if (
      enabledCurrencies &&
      enabledCurrencies.length > 0 &&
      !enabledCurrencies.includes(currency)
    ) {
      const nextCur = enabledCurrencies.includes(settings.defaultCurrency)
        ? settings.defaultCurrency
        : enabledCurrencies[0];
      setCurrency(nextCur);
    }
  }, [settings, locale, currency, setLocale, setCurrency]);

  // Apply dynamic white-label theme tokens to CSS variables
  React.useEffect(() => {
    const tokens = settings.themeTokens;
    if (!tokens) return;
    const root = document.documentElement;
    root.style.setProperty("--nc-bg", tokens.background);
    root.style.setProperty("--nc-surface", tokens.surface);
    root.style.setProperty("--nc-ink", tokens.primary);
    root.style.setProperty("--nc-gold", tokens.accent);
    root.style.setProperty("--nc-border", tokens.border);
    root.style.setProperty("--nc-muted", tokens.mutedText);
  }, [settings]);

  const pixelId = settings.siteConfig?.metaPixelId?.trim();

  return (
    <>
      <NavigationLoader />
      {children}
      {pixelId && /^[0-9]+$/.test(pixelId) && (
        <Script id="sidr-meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${pixelId}');fbq('track','PageView');`}
        </Script>
      )}
      <Toaster
        position={locale === "ar" ? "bottom-left" : "bottom-right"}
        toastOptions={{
          style: {
            borderRadius: "0px",
            backgroundColor: "#141414",
            color: "#FAF8F5",
            border: "1px solid #B8965A",
            fontSize: "12px",
            letterSpacing: "0.04em",
          },
        }}
      />
    </>
  );
}
