"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { getServerWishlistAction, setServerWishlistAction } from "@/lib/wishlist/actions";
import type { WishlistItem } from "@/types/wishlist";

const STORAGE_KEY = "mbw_wishlist";

type WishlistContextValue = {
  items: WishlistItem[];
  count: number;
  isSaved: (handle: string) => boolean;
  toggle: (item: WishlistItem) => void;
  remove: (handle: string) => void;
};

const WishlistContext = createContext<WishlistContextValue | null>(null);

function readLocal(): WishlistItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as WishlistItem[]) : [];
  } catch {
    return [];
  }
}

function writeLocal(items: WishlistItem[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore quota/availability errors
  }
}

function mergeByHandle(local: WishlistItem[], server: WishlistItem[]): WishlistItem[] {
  const map = new Map<string, WishlistItem>();
  // Server first, then local — local entries win for freshness.
  for (const item of [...server, ...local]) map.set(item.handle, item);
  return Array.from(map.values());
}

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [serverBacked, setServerBacked] = useState(false);

  useEffect(() => {
    let active = true;
    const local = readLocal();
    setItems(local);

    getServerWishlistAction()
      .then((result) => {
        if (!active || result.items === null) return; // guest → localStorage only
        setServerBacked(true);
        const merged = mergeByHandle(local, result.items);
        setItems(merged);
        writeLocal(merged);
        if (merged.length !== result.items.length) void setServerWishlistAction(merged);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  function persist(next: WishlistItem[]): void {
    setItems(next);
    writeLocal(next);
    if (serverBacked) void setServerWishlistAction(next);
  }

  const value: WishlistContextValue = {
    items,
    count: items.length,
    isSaved: (handle) => items.some((item) => item.handle === handle),
    toggle: (item) => {
      const exists = items.some((existing) => existing.handle === item.handle);
      persist(exists ? items.filter((existing) => existing.handle !== item.handle) : [...items, item]);
    },
    remove: (handle) => persist(items.filter((item) => item.handle !== handle)),
  };

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist(): WishlistContextValue {
  const context = useContext(WishlistContext);
  if (!context) throw new Error("useWishlist must be used within a WishlistProvider");
  return context;
}
