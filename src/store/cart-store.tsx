"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { createContext, useContext } from "react";

export interface CartItem {
  id: string;
  productId: string;
  name: string;
  price: number;
  mrp: number;
  image: string;
  quantity: number;
  variant?: { size?: string; color?: string };
}

interface CartState {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (productId: string, variant?: object) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: () => number;
  totalPrice: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (newItem) => {
        set((state) => {
          const existing = state.items.find(
            (i) => i.productId === newItem.productId &&
              JSON.stringify(i.variant) === JSON.stringify(newItem.variant)
          );
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.productId === newItem.productId
                  ? { ...i, quantity: i.quantity + 1 }
                  : i
              ),
            };
          }
          return { items: [...state.items, { ...newItem, quantity: 1 }] };
        });
      },
      removeItem: (productId, variant) => {
        set((state) => ({
          items: state.items.filter(
            (i) =>
              !(i.productId === productId &&
                JSON.stringify(i.variant) === JSON.stringify(variant))
          ),
        }));
      },
      updateQuantity: (productId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(productId);
          return;
        }
        set((state) => ({
          items: state.items.map((i) =>
            i.productId === productId ? { ...i, quantity } : i
          ),
        }));
      },
      clearCart: () => set({ items: [] }),
      totalItems: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
      totalPrice: () => get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),
    }),
    { name: "sports-store-cart" }
  )
);

// Context for SSR-safe access
const CartContext = createContext<ReturnType<typeof useCartStore> | null>(null);
export function CartProvider({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
