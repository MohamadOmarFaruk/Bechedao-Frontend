"use client";

import { useState, type FormEvent } from "react";
import { Mail, Send } from "lucide-react";
import { inputClass, labelClass, primaryButtonClass, textareaClass } from "@/components/form-styles";

export const CONTACT_EMAIL = "hello@bechedaw.com";

export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const body = [
      `Name: ${name.trim()}`,
      `Email: ${email.trim()}`,
      "",
      message.trim(),
    ].join("\n");
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
      subject.trim() || "Hello Bechedaw",
    )}&body=${encodeURIComponent(body)}`;
  };

  return (
    <form onSubmit={handleSubmit} className="card-surface space-y-4 p-6 sm:p-7">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="contact-name" className={labelClass}>
            Your name
          </label>
          <input
            id="contact-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            className={inputClass}
            placeholder="e.g. Nusrat Jahan"
            required
            maxLength={120}
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="contact-email" className={labelClass}>
            Email address
          </label>
          <input
            id="contact-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={inputClass}
            placeholder="you@example.com"
            required
            maxLength={160}
          />
        </div>
      </div>
      <div className="space-y-1.5">
        <label htmlFor="contact-subject" className={labelClass}>
          Subject
        </label>
        <input
          id="contact-subject"
          value={subject}
          onChange={(event) => setSubject(event.target.value)}
          className={inputClass}
          placeholder="How can we help?"
          maxLength={160}
        />
      </div>
      <div className="space-y-1.5">
        <label htmlFor="contact-message" className={labelClass}>
          Message
        </label>
        <textarea
          id="contact-message"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          className={textareaClass}
          rows={5}
          placeholder="Tell us what you need help with — include an order number if it's about a purchase."
          required
          maxLength={2000}
        />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className={primaryButtonClass}>
          <Send className="size-4" aria-hidden="true" />
          Open email to send
        </button>
        <a
          href={`mailto:${CONTACT_EMAIL}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
        >
          <Mail className="size-4" aria-hidden="true" />
          Or email {CONTACT_EMAIL}
        </a>
      </div>
      <p className="text-xs leading-relaxed text-muted-foreground">
        This form opens your email app with the message ready to send — nothing is submitted to a
        server, so you keep a copy in your sent folder.
      </p>
    </form>
  );
}
