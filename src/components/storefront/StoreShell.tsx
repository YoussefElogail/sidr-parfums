"use client";

import * as React from "react";
import { CartDrawer } from "./CartDrawer";
import { SearchDialog } from "./SearchDialog";
import { StoreFooter } from "./StoreFooter";
import { StoreHeader } from "./StoreHeader";

export function StoreShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <StoreHeader />
      <main className="flex-1">{children}</main>
      <StoreFooter />
      <CartDrawer />
      <SearchDialog />
    </div>
  );
}
