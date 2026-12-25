"use client";

import React from "react";
import { useStore } from "@/context/StoreContext";

export default function Toast() {
  const { toastMessage } = useStore();
  return (
    <div
      role="status"
      className="fixed inset-x-4 bottom-6 z-50 flex justify-center pointer-events-none"
    >
      {toastMessage && (
        <p className="px-5 py-3 rounded-full bg-ink text-white font-medium">
          {toastMessage}
        </p>
      )}
    </div>
  );
}
