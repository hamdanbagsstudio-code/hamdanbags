import React from "react";

/** Text from the admin panel: a blank line starts a new paragraph. */
export default function Paragraphs({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  return text.split(/\n\s*\n/).map((paragraph, i) => (
    <p key={i} className={className}>
      {paragraph}
    </p>
  ));
}
