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

  return (
    <div className="bg-[#f4efe6]">
      <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <p className="di-ornament di-ornament--left" aria-hidden="true">
          ✦ ❦ ✦
        </p>
        <p className="di-eyebrow animate-fade-in-down">Get in touch</p>
        <h1 className="di-section-title animate-fade-up mt-3">Contact Us</h1>
        <div className="di-gold-divider di-gold-divider--left animate-fade-up" aria-hidden="true">
          <span>✦</span>
        </div>
        <p className="mt-4 text-base leading-relaxed text-[#6b5d4f]">
          Questions about an invitation, a design, or your RSVP? Reach out —
          we&apos;d love to hear from you.
        </p>

        {/* Contact details */}
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="di-card block p-4"
          >
            <p className="di-eyebrow">Email</p>
            <p className="mt-2 break-all text-sm font-medium text-[#101010]">
              {CONTACT_EMAIL}
            </p>
          </a>
          <a href="tel:+923217855411" className="di-card block p-4">
            <p className="di-eyebrow">Phone</p>
            <p className="mt-2 text-sm font-medium text-[#101010]">
              +92 321 7855411
            </p>
          </a>
          <a
            href="https://wa.me/923217855411"
            target="_blank"
            rel="noopener noreferrer"
            className="di-card block p-4"
          >
            <p className="di-eyebrow">WhatsApp</p>
            <p className="mt-2 text-sm font-medium text-[#101010]">
              Chat on WhatsApp
            </p>
          </a>
        </div>

        {/* Message form — opens the visitor's own mail app; no backend */}
        <form
          onSubmit={handleSubmit}
          className="di-card mt-10 p-5 sm:p-6"
        >
          <h2 className="font-display text-xl font-semibold text-[#101010]">
            Send us a message
          </h2>
          <p className="mt-1 text-sm text-[#6b5d4f]">
            This form opens your own email app with the message ready to send —
            nothing is stored on our side.
          </p>

          <div className="mt-5 space-y-4">
            <div>
              <label htmlFor="contact-name" className="di-label">
                Your name
              </label>
              <input
                id="contact-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="di-input"
              />
            </div>

            <div>
              <label htmlFor="contact-email" className="di-label">
                Your email
              </label>
              <input
                id="contact-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="di-input"
              />
            </div>

            <div>
              <label htmlFor="contact-message" className="di-label">
                Message
              </label>
              <textarea
                id="contact-message"
                required
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="How can we help?"
                className="di-input"
              />
            </div>

            <button type="submit" className="di-btn-gold w-full sm:w-auto">
              Send via Email
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
