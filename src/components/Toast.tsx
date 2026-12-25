"use client";

import React from "react";
import { Sparkles } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export default function Toast() {
  const { toastMessage } = useStore();

  if (!toastMessage) return null;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-full bg-espresso-900 text-ivory-50 text-xs font-medium shadow-xl border border-blush-300/30 flex items-center gap-2 animate-bounce-once">
      <Sparkles className="w-3.5 h-3.5 text-blush-300 shrink-0" />
      <span>{toastMessage}</span>
    </div>
  );
}
