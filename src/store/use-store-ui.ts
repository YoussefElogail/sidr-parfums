"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEFAULT_STORE_SETTINGS } from "@/config/store.defaults";
import type { CurrencyCode, Locale, StoreSettingsDTO } from "@/types/store";

export interface CartItem {
  productId: string;
  variantId: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  variantLabel: string;
  concentration: string;
  unitPriceEgp: number;
  image: string;
  quantity: number;
}

interface StoreUIState {
  locale: Locale;
  currency: CurrencyCode;
  settings: StoreSettingsDTO;
  cart: CartItem[];
  appliedPromoCode: string | null;
  appliedPromoDiscountEgp: number;
  isCartOpen: boolean;
  isSearchOpen: boolean;
  isMobileMenuOpen: boolean;

  setLocale: (locale: Locale) => void;
  setCurrency: (currency: CurrencyCode) => void;
  setSettings: (settings: StoreSettingsDTO) => void;
  setCartOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  setMobileMenuOpen: (open: boolean) => void;
  setAppliedPromo: (code: string | null, discountEgp: number) => void;

  addToCart: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  removeFromCart: (variantId: string) => void;
  clearCart: () => void;
}

export const useStoreUI = create<StoreUIState>()(
  persist(
    (set, get) => ({
      locale: "en",
      currency: "EGP",
      settings: DEFAULT_STORE_SETTINGS,
      cart: [],
      appliedPromoCode: null,
      appliedPromoDiscountEgp: 0,
      isCartOpen: false,
      isSearchOpen: false,
      isMobileMenuOpen: false,

      setLocale: (locale) => set({ locale }),
      setCurrency: (currency) => set({ currency }),
      setSettings: (settings) => set({ settings }),
      setCartOpen: (isCartOpen) => set({ isCartOpen }),
      setSearchOpen: (isSearchOpen) => set({ isSearchOpen }),
      setMobileMenuOpen: (isMobileMenuOpen) => set({ isMobileMenuOpen }),
      setAppliedPromo: (appliedPromoCode, appliedPromoDiscountEgp) =>
        set({ appliedPromoCode, appliedPromoDiscountEgp }),

      addToCart: (item, quantity = 1) => {
        const current = get().cart;
        const existingIndex = current.findIndex(
          (i) => i.variantId === item.variantId
        );
        if (existingIndex > -1) {
          const next = [...current];
          next[existingIndex] = {
            ...next[existingIndex],
            quantity: Math.min(20, next[existingIndex].quantity + quantity),
          };
          set({ cart: next });
        } else {
          set({ cart: [...current, { ...item, quantity }] });
        }
      },

      updateQuantity: (variantId, quantity) => {
        if (quantity <= 0) {
          set({
            cart: get().cart.filter((i) => i.variantId !== variantId),
          });
          return;
        }
        set({
          cart: get().cart.map((i) =>
            i.variantId === variantId
              ? { ...i, quantity: Math.min(20, quantity) }
              : i
          ),
        });
      },

      removeFromCart: (variantId) =>
        set({
          cart: get().cart.filter((i) => i.variantId !== variantId),
        }),

      clearCart: () =>
        set({
          cart: [],
          appliedPromoCode: null,
          appliedPromoDiscountEgp: 0,
        }),
    }),
    {
      name: "sidr-store-v1",
      partialize: (state) => ({
        locale: state.locale,
        currency: state.currency,
        cart: state.cart,
        appliedPromoCode: state.appliedPromoCode,
        appliedPromoDiscountEgp: state.appliedPromoDiscountEgp,
      }),
    }
  )
);
