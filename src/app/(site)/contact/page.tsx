"use client";

import { useState } from "react";

const CONTACT_EMAIL = "mhateemjutt1412@gmail.com";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const subject = `Message from ${name || "a visitor"} — Digital Invitations`;
    const body = [
      `Name: ${name}`,
      `Email: ${email}`,
      "",
      message,
    ].join("\n");
    const mailto = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(body)}`;
    window.location.href = mailto;
  }

  const inputClass =
    "w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-stone-900 outline-none transition focus:border-amber-600 focus:ring-2 focus:ring-amber-600/20";

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="animate-fade-up text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
        Contact Us
      </h1>
      <p className="mt-3 text-base leading-relaxed text-stone-600">
        Questions about an invitation, a design, or your RSVP? Reach out —
        we&apos;d love to hear from you.
      </p>

      {/* Contact details */}
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <a
          href={`mailto:${CONTACT_EMAIL}`}
          className="rounded-xl border border-stone-200 bg-white p-4 transition hover:border-amber-600"
        >
          <p className="text-sm font-semibold text-stone-500">Email</p>
          <p className="mt-1 break-all text-sm font-medium text-stone-900">
            {CONTACT_EMAIL}
          </p>
        </a>
        <a
          href="tel:+923217855411"
          className="rounded-xl border border-stone-200 bg-white p-4 transition hover:border-amber-600"
        >
          <p className="text-sm font-semibold text-stone-500">Phone</p>
          <p className="mt-1 text-sm font-medium text-stone-900">
            +92 321 7855411
          </p>
        </a>
        <a
          href="https://wa.me/923217855411"
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-xl border border-stone-200 bg-white p-4 transition hover:border-amber-600"
        >
          <p className="text-sm font-semibold text-stone-500">WhatsApp</p>
          <p className="mt-1 text-sm font-medium text-stone-900">
            Chat on WhatsApp
          </p>
        </a>
      </div>

      {/* Message form — opens the visitor's own mail app; no backend */}
      <form
        onSubmit={handleSubmit}
        className="mt-10 rounded-xl border border-stone-200 bg-white p-5 sm:p-6"
      >
        <h2 className="text-xl font-semibold text-stone-900">
          Send us a message
        </h2>
        <p className="mt-1 text-sm text-stone-500">
          This form opens your own email app with the message ready to send —
          nothing is stored on our side.
        </p>

        <div className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="contact-name"
              className="mb-1 block text-sm font-medium text-stone-700"
            >
              Your name
            </label>
            <input
              id="contact-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="contact-email"
              className="mb-1 block text-sm font-medium text-stone-700"
            >
              Your email
            </label>
            <input
              id="contact-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="contact-message"
              className="mb-1 block text-sm font-medium text-stone-700"
            >
              Message
            </label>
            <textarea
              id="contact-message"
              required
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="How can we help?"
              className={inputClass}
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-full bg-amber-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-amber-700 sm:w-auto"
          >
            Send via Email
          </button>
        </div>
      </form>
    </div>
  );
}
