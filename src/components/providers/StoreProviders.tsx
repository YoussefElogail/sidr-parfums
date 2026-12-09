"use client";

import * as React from "react";
import { Toaster } from "sonner";
import { useStoreUI } from "@/store/use-store-ui";
import type { StoreSettingsDTO } from "@/types/store";

export function StoreProviders({ children }: { children: React.ReactNode }) {
  const locale = useStoreUI((s) => s.locale);
  const settings = useStoreUI((s) => s.settings);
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

  return (
    <>
      {children}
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
