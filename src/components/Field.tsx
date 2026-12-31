import React from "react";

type Props = React.InputHTMLAttributes<HTMLInputElement> & {
  name: string;
  label: string;
  hint?: string;
};

export default function Field({
  label,
  hint,
  className = "",
  ...input
}: Props) {
  return (
    <div className={className}>
      <label htmlFor={input.name} className="block font-medium mb-1.5">
        {label}
        {!input.required && (
          <span className="text-ink-soft font-normal"> (optional)</span>
        )}
      </label>
      <input
        id={input.name}
        aria-describedby={hint ? `${input.name}-hint` : undefined}
        className="field"
        {...input}
      />
      {hint && (
        <p id={`${input.name}-hint`} className="mt-1 text-sm text-ink-soft">
          {hint}
        </p>
      )}
    </div>
  );
}
