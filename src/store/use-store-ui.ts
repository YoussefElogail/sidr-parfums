"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEFAULT_STORE_SETTINGS } from "@/config/store.defaults";
import type {
  CurrencyCode,
  DiscountType,
  Locale,
  StoreSettingsDTO,
} from "@/types/store";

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

export interface AppliedPromo {
  code: string;
  discountType: DiscountType;
  discountValue: number;
  minOrderAmount: number;
}

export function calculatePromoDiscountEgp(
  subtotalEgp: number,
  promo: AppliedPromo | null
): number {
  if (!promo || subtotalEgp <= 0 || subtotalEgp < promo.minOrderAmount) {
    return 0;
  }
  if (promo.discountType === "PERCENT") {
    const raw = (subtotalEgp * promo.discountValue) / 100;
    return Math.min(subtotalEgp, Math.round(raw * 100) / 100);
  }
  return Math.min(subtotalEgp, promo.discountValue);
}

function computeSubtotal(items: CartItem[]): number {
  return items.reduce((sum, i) => sum + i.unitPriceEgp * i.quantity, 0);
}

interface StoreUIState {
  locale: Locale;
  currency: CurrencyCode;
  settings: StoreSettingsDTO;
  cart: CartItem[];
  appliedPromo: AppliedPromo | null;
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
  setAppliedPromo: (promo: AppliedPromo | null) => void;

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
      appliedPromo: null,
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

      setAppliedPromo: (promo) => {
        const subtotal = computeSubtotal(get().cart);
        const discount = calculatePromoDiscountEgp(subtotal, promo);
        set({
          appliedPromo: promo,
          appliedPromoCode: promo ? promo.code : null,
          appliedPromoDiscountEgp: discount,
        });
      },

      addToCart: (item, quantity = 1) => {
        const current = get().cart;
        const existingIndex = current.findIndex(
          (i) => i.variantId === item.variantId
        );
        let nextCart: CartItem[];
        if (existingIndex > -1) {
          nextCart = [...current];
          nextCart[existingIndex] = {
            ...nextCart[existingIndex],
            quantity: Math.min(20, nextCart[existingIndex].quantity + quantity),
          };
        } else {
          nextCart = [...current, { ...item, quantity }];
        }
        const subtotal = computeSubtotal(nextCart);
        const promo = get().appliedPromo;
        set({
          cart: nextCart,
          appliedPromoDiscountEgp: calculatePromoDiscountEgp(subtotal, promo),
        });
      },

      updateQuantity: (variantId, quantity) => {
        const nextCart =
          quantity <= 0
            ? get().cart.filter((i) => i.variantId !== variantId)
            : get().cart.map((i) =>
                i.variantId === variantId
                  ? { ...i, quantity: Math.min(20, quantity) }
                  : i
              );

        if (nextCart.length === 0) {
          set({
            cart: [],
            appliedPromo: null,
            appliedPromoCode: null,
            appliedPromoDiscountEgp: 0,
          });
          return;
        }

        const subtotal = computeSubtotal(nextCart);
        const promo = get().appliedPromo;
        set({
          cart: nextCart,
          appliedPromoDiscountEgp: calculatePromoDiscountEgp(subtotal, promo),
        });
      },

      removeFromCart: (variantId) => {
        const nextCart = get().cart.filter((i) => i.variantId !== variantId);
        if (nextCart.length === 0) {
          set({
            cart: [],
            appliedPromo: null,
            appliedPromoCode: null,
            appliedPromoDiscountEgp: 0,
          });
          return;
        }
        const subtotal = computeSubtotal(nextCart);
        const promo = get().appliedPromo;
        set({
          cart: nextCart,
          appliedPromoDiscountEgp: calculatePromoDiscountEgp(subtotal, promo),
        });
      },

      clearCart: () =>
        set({
          cart: [],
          appliedPromo: null,
          appliedPromoCode: null,
          appliedPromoDiscountEgp: 0,
        }),
    }),
    {
      name: "sidr-store-v2",
      partialize: (state) => ({
        locale: state.locale,
        currency: state.currency,
        cart: state.cart,
        appliedPromo: state.appliedPromo,
        appliedPromoCode: state.appliedPromoCode,
        appliedPromoDiscountEgp: state.appliedPromoDiscountEgp,
      }),
    }
  )
);
