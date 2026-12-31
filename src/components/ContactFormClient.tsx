"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, ShieldAlert } from "lucide-react";

export function ContactFormClient() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [subject, setSubject] = useState("General Marketplace Enquiry");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, company, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to send message.");
        return;
      }
      setSent(true);
      setFullName("");
      setEmail("");
      setCompany("");
      setMessage("");
    } catch {
      setError("Network error while sending message.");
    } finally {
      setSubmitting(false);
    }
  }

  if (sent) {
    return (
      <div className="rounded-2xl border border-[#C5E4D6] bg-[#EDF7F2] p-8 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-[#16835C]" />
        <h3 className="mt-3 font-heading text-xl font-bold text-[#0B1918]">
          Message received
        </h3>
        <p className="mt-2 text-sm text-[#52635F]">
          Thank you for contacting ResurgeHacker. Our trust and operations team will
          reply within one business day.
        </p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="primary-button mt-5 rounded-lg px-4 py-2 text-sm font-semibold cursor-pointer"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-name"
            className="mb-1.5 block text-sm font-medium text-[#0B1918]"
          >
            Full name
          </label>
          <input
            id="contact-name"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
            className="w-full rounded-lg border border-[#DCE3DF] bg-white px-3.5 py-2.5 text-sm text-[#0B1918] focus:border-[#16835C] focus:outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="contact-email"
            className="mb-1.5 block text-sm font-medium text-[#0B1918]"
          >
            Work or personal email
          </label>
          <input
            id="contact-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            className="w-full rounded-lg border border-[#DCE3DF] bg-white px-3.5 py-2.5 text-sm text-[#0B1918] focus:border-[#16835C] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-company"
            className="mb-1.5 block text-sm font-medium text-[#0B1918]"
          >
            Company <span className="font-normal text-[#52635F]">(optional)</span>
          </label>
          <input
            id="contact-company"
            type="text"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Organisation name"
            className="w-full rounded-lg border border-[#DCE3DF] bg-white px-3.5 py-2.5 text-sm text-[#0B1918] focus:border-[#16835C] focus:outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="contact-subject"
            className="mb-1.5 block text-sm font-medium text-[#0B1918]"
          >
            Topic
          </label>
          <select
            id="contact-subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full rounded-lg border border-[#DCE3DF] bg-white px-3.5 py-2.5 text-sm text-[#0B1918] focus:border-[#16835C] focus:outline-none"
          >
            <option>General Marketplace Enquiry</option>
            <option>Expert Verification Application</option>
            <option>Enterprise Security Sourcing</option>
            <option>Trust, Safety &amp; Scope Policy</option>
          </select>
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="mb-1.5 block text-sm font-medium text-[#0B1918]"
        >
          Message
        </label>
        <textarea
          id="contact-message"
          rows={5}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="How can our team assist you?"
          className="w-full rounded-lg border border-[#DCE3DF] bg-white px-3.5 py-2.5 text-sm text-[#0B1918] focus:border-[#16835C] focus:outline-none"
        />
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
          <ShieldAlert className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="primary-button w-full rounded-lg px-5 py-3 text-sm font-semibold disabled:opacity-60 cursor-pointer"
      >
        {submitting ? "Sending message..." : "Send message"}
      </button>
    </form>
  );
}
