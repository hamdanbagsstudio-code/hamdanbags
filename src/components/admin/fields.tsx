import React from "react";

function Label({
  label,
  hint,
  className = "",
  children,
}: {
  label: string;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={`block font-medium ${className}`}>
      {label}
      {hint && (
        <span className="block text-sm font-normal text-ink-soft">{hint}</span>
      )}
      <span className="block mt-1.5 font-normal">{children}</span>
    </label>
  );
}

export function TextInput({
  label,
  hint,
  className,
  ...input
}: React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: string;
}) {
  return (
    <Label label={label} hint={hint} className={className}>
      <input className="field" {...input} />
    </Label>
  );
}

export function TextArea({
  label,
  hint,
  className,
  ...input
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  hint?: string;
}) {
  return (
    <Label label={label} hint={hint} className={className}>
      <textarea className="field" rows={4} {...input} />
    </Label>
  );
}

export function Select({
  label,
  hint,
  className,
  children,
  ...input
}: React.SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  hint?: string;
}) {
  return (
    <Label label={label} hint={hint} className={className}>
      <select className="field" {...input}>
        {children}
      </select>
    </Label>
  );
}

export function Checkbox({
  label,
  ...input
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="flex items-center gap-3 min-h-11 font-medium">
      <input type="checkbox" className="w-5 h-5 accent-brand-600" {...input} />
      {label}
    </label>
  );
}
