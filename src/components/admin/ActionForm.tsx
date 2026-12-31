"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { Result } from "@/app/admin/actions";

/** A form that keeps what was typed if saving fails, and says what happened. */
export default function ActionForm({
  action,
  button,
  confirm,
  buttonClass = "btn",
  resetOnSave = false,
  className = "space-y-5",
  children,
}: {
  action: (form: FormData) => Promise<Result>;
  button: string;
  /** Asked before the action runs, for things that can't be undone. */
  confirm?: string;
  buttonClass?: string;
  resetOnSave?: boolean;
  className?: string;
  children?: React.ReactNode;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<Result | null>(null);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (confirm && !window.confirm(confirm)) return;
    const form = e.currentTarget;
    const data = new FormData(form);
    setResult(null);
    startTransition(async () => {
      const next = await action(data);
      if (!next) return; // Redirecting.
      setResult(next);
      if ("ok" in next) {
        if (resetOnSave) form.reset();
        router.refresh();
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className={className}>
      {children}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <button type="submit" disabled={pending} className={buttonClass}>
          {pending ? "Please wait..." : button}
        </button>
        <p role="status" className="font-medium empty:hidden">
          {result &&
            ("error" in result ? (
              <span className="text-[#b3261e]">{result.error}</span>
            ) : (
              result.ok
            ))}
        </p>
      </div>
    </form>
  );
}
