"use client";

import React from "react";
import Field from "@/components/Field";

const TOPICS = [
  "A bag",
  "My order",
  "A damaged or wrong item",
  "Something else",
];

export default function ContactForm({ email }: { email: string }) {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const subject = `${form.get("topic")}: message from ${form.get("name")}`;
    const order = String(form.get("order") ?? "").trim();
    const body = `${form.get("message")}${order ? `\n\nOrder number: ${order}` : ""}`;
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(body)}`;
  };

  return (
    <form onSubmit={handleSubmit} className="grid sm:grid-cols-2 gap-5">
      <h2 className="title-lg sm:col-span-2">Send us a message</h2>
      <Field name="name" label="Your name" autoComplete="name" required />
      <Field name="order" label="Order number" autoComplete="off" />
      <div className="sm:col-span-2">
        <label htmlFor="topic" className="block font-medium mb-1.5">
          What is it about?
        </label>
        <select id="topic" name="topic" className="field">
          {TOPICS.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="message" className="block font-medium mb-1.5">
          Message
        </label>
        <textarea
          id="message"
          name="message"
          rows={6}
          required
          className="field"
        />
      </div>
      <div className="sm:col-span-2 flex flex-wrap items-center gap-x-5 gap-y-3">
        <button type="submit" className="btn">
          Write the email
        </button>
        <p className="text-ink-soft">
          This opens your email app with the message filled in.
        </p>
      </div>
    </form>
  );
}
