"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { checkPromo } from "@/app/(store)/actions";
import { getTotals, MAX_PER_LINE, Totals } from "@/lib/totals";
import type { ColorOption, ProductSummary, Promo, Settings } from "@/lib/types";

export interface CartItem {
  product: ProductSummary;
  selectedColor: ColorOption;
  quantity: number;
}

type Shipping = Pick<Settings, "shippingFee" | "freeShippingFrom">;

interface StoreContextValue {
  /** False until the saved bag has been read from the browser. */
  ready: boolean;
  cart: CartItem[];
  wishlist: number[];
  /** Bags on the wishlist that are still for sale. */
  savedBags: ProductSummary[];
  isCartOpen: boolean;
  toastMessage: string | null;
  totalItems: number;
  totals: Totals;
  shipping: Shipping;
  promo: Promo | null;
  /** Returns an error message, or null if the code was applied. */
  applyPromo: (code: string) => Promise<string | null>;
  removePromo: () => void;
  openCart: () => void;
  closeCart: () => void;
  addToCart: (
    product: ProductSummary,
    color?: ColorOption,
    qty?: number,
    openDrawer?: boolean
  ) => void;
  removeFromCart: (productId: number, colorName: string) => void;
  updateQuantity: (productId: number, colorName: string, delta: number) => void;
  clearCart: () => void;
  /** Brings prices and stock in the bag up to date. */
  refreshCart: () => Promise<void>;
  toggleWishlist: (product: ProductSummary) => void;
  showToast: (message: string) => void;
}

const STORAGE_KEY = "hamdan-store-2";

interface SavedLine {
  id: number;
  color: string;
  qty: number;
}

interface SavedStore {
  cart: SavedLine[];
  wishlist: number[];
  promo: string | null;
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

async function fetchCatalog(): Promise<ProductSummary[]> {
  const res = await fetch("/api/catalog", { cache: "no-cache" });
  if (!res.ok) throw new Error(`Catalogue: ${res.status}`);
  return res.json();
}

export function maxQuantity(color: ColorOption) {
  return Math.min(color.stock, MAX_PER_LINE);
}

function toCart(lines: SavedLine[], catalog: ProductSummary[]): CartItem[] {
  return lines.flatMap(({ id, color, qty }) => {
    const product = catalog.find((p) => p.id === id);
    const selectedColor = product?.colors.find((c) => c.name === color);
    if (!product || !selectedColor) return [];
    const quantity = Math.min(
      Math.floor(Number(qty)) || 0,
      maxQuantity(selectedColor)
    );
    return quantity > 0 ? [{ product, selectedColor, quantity }] : [];
  });
}

const toLines = (cart: CartItem[]): SavedLine[] =>
  cart.map((i) => ({
    id: i.product.id,
    color: i.selectedColor.name,
    qty: i.quantity,
  }));

const sameLine = (i: CartItem, productId: number, colorName: string) =>
  i.product.id === productId && i.selectedColor.name === colorName;

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export function StoreProvider({
  shipping,
  children,
}: {
  shipping: Shipping;
  children: React.ReactNode;
}) {
  const [ready, setReady] = useState(false);
  // Off if the saved bag could not be loaded, so it is not overwritten.
  const [canSave, setCanSave] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [savedBags, setSavedBags] = useState<ProductSummary[]>([]);
  const [promo, setPromo] = useState<Promo | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined
  );

  const showToast = useCallback((message: string) => {
    clearTimeout(toastTimer.current);
    setToastMessage(message);
    toastTimer.current = setTimeout(() => setToastMessage(null), 2800);
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const saved = readSaved();
      // Most visitors have nothing saved, so nothing is fetched for them.
      if (saved && (saved.cart.length > 0 || saved.wishlist.length > 0)) {
        try {
          const catalog = await fetchCatalog().catch(fetchCatalog);
          if (cancelled) return;
          const items = toCart(saved.cart, catalog);
          setCart((added) => [
            ...items.filter(
              (i) =>
                !added.some((a) => sameLine(a, i.product.id, i.selectedColor.name))
            ),
            ...added,
          ]);
          setSavedBags((added) => [
            ...catalog.filter(
              (p) =>
                saved.wishlist.includes(p.id) && !added.some((a) => a.id === p.id)
            ),
            ...added,
          ]);
          if (saved.promo && items.length > 0) {
            const result = await checkPromo(saved.promo).catch(() => null);
            if (cancelled) return;
            if (result && "promo" in result) setPromo(result.promo);
          }
          setCanSave(true);
        } catch {
          if (cancelled) return;
          showToast("We couldn't load your saved bag. Please refresh the page.");
        }
      } else {
        setCanSave(true);
      }
      setReady(true);
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [showToast]);

  const wishlist = savedBags.map((p) => p.id);

  useEffect(() => {
    if (!canSave) return;
    const data: SavedStore = {
      cart: toLines(cart),
      wishlist: savedBags.map((p) => p.id),
      promo: promo?.code ?? null,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Private browsing can block storage. The bag still works for this visit.
    }
  }, [canSave, cart, savedBags, promo]);

  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);

  const addToCart = useCallback(
    (
      product: ProductSummary,
      color: ColorOption | undefined = product.colors.find((c) => c.stock > 0),
      qty = 1,
      openDrawer = true
    ) => {
      if (!color || color.stock < 1) return;
      setCart((prev) => {
        if (prev.some((i) => sameLine(i, product.id, color.name))) {
          return prev.map((i) =>
            sameLine(i, product.id, color.name)
              ? { ...i, quantity: Math.min(i.quantity + qty, maxQuantity(color)) }
              : i
          );
        }
        return [
          ...prev,
          {
            product,
            selectedColor: color,
            quantity: Math.min(qty, maxQuantity(color)),
          },
        ];
      });
      if (openDrawer) setIsCartOpen(true);
    },
    []
  );

  const removeFromCart = useCallback((productId: number, colorName: string) => {
    setCart((prev) => prev.filter((i) => !sameLine(i, productId, colorName)));
  }, []);

  const updateQuantity = useCallback(
    (productId: number, colorName: string, delta: number) => {
      setCart((prev) =>
        prev.flatMap((i) => {
          if (!sameLine(i, productId, colorName)) return [i];
          const quantity = Math.min(
            i.quantity + delta,
            maxQuantity(i.selectedColor)
          );
          return quantity > 0 ? [{ ...i, quantity }] : [];
        })
      );
    },
    []
  );

  const clearCart = useCallback(() => {
    setCart([]);
    setPromo(null);
  }, []);

  const refreshCart = useCallback(async () => {
    try {
      const catalog = await fetchCatalog();
      setCart((prev) => toCart(toLines(prev), catalog));
    } catch {
      showToast("We couldn't update your bag. Please refresh the page.");
    }
  }, [showToast]);

  const applyPromo = useCallback(async (code: string) => {
    try {
      const result = await checkPromo(code);
      if ("error" in result) return result.error;
      setPromo(result.promo);
      return null;
    } catch {
      return "We couldn't check that code. Please try again.";
    }
  }, []);
  const removePromo = useCallback(() => setPromo(null), []);

  const toggleWishlist = useCallback(
    (product: ProductSummary) => {
      const saved = savedBags.some((p) => p.id === product.id);
      setSavedBags(
        saved
          ? savedBags.filter((p) => p.id !== product.id)
          : [...savedBags, product]
      );
      showToast(
        saved
          ? `${product.name} removed from your wishlist`
          : `${product.name} saved to your wishlist`
      );
    },
    [savedBags, showToast]
  );

  const totalItems = cart.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = cart.reduce((sum, i) => sum + i.product.price * i.quantity, 0);

  return (
    <StoreContext.Provider
      value={{
        ready,
        cart,
        wishlist,
        savedBags,
        isCartOpen,
        toastMessage,
        totalItems,
        totals: getTotals(subtotal, shipping, promo),
        shipping,
        promo,
        applyPromo,
        removePromo,
        openCart,
        closeCart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        refreshCart,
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
