"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { BagProduct, ColorOption, PRODUCTS } from "@/data/products";
import { getTotals, Totals } from "@/data/site";

export interface CartItem {
  product: BagProduct;
  selectedColor: ColorOption;
  quantity: number;
}

interface StoreContextValue {
  /** False until the saved bag has been read from the browser. */
  ready: boolean;
  cart: CartItem[];
  wishlist: string[];
  isCartOpen: boolean;
  toastMessage: string | null;
  totalItems: number;
  totals: Totals;
  promoApplied: boolean;
  setPromoApplied: (applied: boolean) => void;
  openCart: () => void;
  closeCart: () => void;
  addToCart: (
    product: BagProduct,
    color?: ColorOption,
    qty?: number,
    openDrawer?: boolean
  ) => void;
  removeFromCart: (productId: string, colorName: string) => void;
  updateQuantity: (productId: string, colorName: string, delta: number) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string, productName?: string) => void;
  showToast: (message: string) => void;
}

const STORAGE_KEY = "hamdan-store";

interface SavedStore {
  cart: { id: string; color: string; qty: number }[];
  wishlist: string[];
  promo: boolean;
}

/** Only ids are saved, so prices always come from the current catalogue. */
function readSaved(): SavedStore | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const data = raw ? JSON.parse(raw) : null;
    return data && Array.isArray(data.cart) && Array.isArray(data.wishlist)
      ? data
      : null;
  } catch {
    return null;
  }
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [promoApplied, setPromoApplied] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined
  );

  useEffect(() => {
    const saved = readSaved();
    if (saved) {
      setCart(
        saved.cart.flatMap(({ id, color, qty }) => {
          const product = PRODUCTS.find((p) => p.id === id);
          const selectedColor = product?.colors.find((c) => c.name === color);
          const quantity = Math.min(
            Math.floor(Number(qty)) || 0,
            product?.stockCount ?? 0
          );
          return product && selectedColor && quantity > 0
            ? [{ product, selectedColor, quantity }]
            : [];
        })
      );
      setWishlist(
        saved.wishlist.filter((id) => PRODUCTS.some((p) => p.id === id))
      );
      setPromoApplied(saved.promo === true);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const data: SavedStore = {
      cart: cart.map((i) => ({
        id: i.product.id,
        color: i.selectedColor.name,
        qty: i.quantity,
      })),
      wishlist,
      promo: promoApplied,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Private browsing can block storage. The bag still works for this visit.
    }
  }, [ready, cart, wishlist, promoApplied]);

  const showToast = useCallback((message: string) => {
    clearTimeout(toastTimer.current);
    setToastMessage(message);
    toastTimer.current = setTimeout(() => setToastMessage(null), 2800);
  }, []);

  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);

  const addToCart = useCallback(
    (
      product: BagProduct,
      color: ColorOption = product.colors[0],
      qty = 1,
      openDrawer = true
    ) => {
      setCart((prev) => {
        const isSame = (i: CartItem) =>
          i.product.id === product.id && i.selectedColor.name === color.name;
        if (prev.some(isSame)) {
          return prev.map((i) =>
            isSame(i)
              ? {
                  ...i,
                  quantity: Math.min(i.quantity + qty, product.stockCount),
                }
              : i
          );
        }
        return [
          ...prev,
          {
            product,
            selectedColor: color,
            quantity: Math.min(qty, product.stockCount),
          },
        ];
      });
      if (openDrawer) setIsCartOpen(true);
    },
    []
  );

  const removeFromCart = useCallback((productId: string, colorName: string) => {
    setCart((prev) =>
      prev.filter(
        (i) =>
          !(i.product.id === productId && i.selectedColor.name === colorName)
      )
    );
  }, []);

  const updateQuantity = useCallback(
    (productId: string, colorName: string, delta: number) => {
      setCart((prev) =>
        prev.flatMap((i) => {
          if (i.product.id !== productId || i.selectedColor.name !== colorName)
            return [i];
          const quantity = Math.min(i.quantity + delta, i.product.stockCount);
          return quantity > 0 ? [{ ...i, quantity }] : [];
        })
      );
    },
    []
  );

  const clearCart = useCallback(() => {
    setCart([]);
    setPromoApplied(false);
  }, []);

  const toggleWishlist = useCallback(
    (productId: string, productName = "This bag") => {
      const saved = wishlist.includes(productId);
      setWishlist(
        saved
          ? wishlist.filter((id) => id !== productId)
          : [...wishlist, productId]
      );
      showToast(
        saved
          ? `${productName} removed from your wishlist`
          : `${productName} saved to your wishlist`
      );
    },
    [wishlist, showToast]
  );

  const totalItems = cart.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = cart.reduce((sum, i) => sum + i.product.price * i.quantity, 0);

  return (
    <StoreContext.Provider
      value={{
        ready,
        cart,
        wishlist,
        isCartOpen,
        toastMessage,
        totalItems,
        totals: getTotals(subtotal, promoApplied),
        promoApplied,
        setPromoApplied,
        openCart,
        closeCart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        toggleWishlist,
        showToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}
