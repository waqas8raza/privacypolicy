"use client";

import { useState, FormEvent } from "react";
import {
  Check,
  Clock,
  Copy,
  ExternalLink,
  Globe,
  Mail,
  MapPin,
  Phone,
  Send,
  Shield,
} from "lucide-react";
import { SiteConfig, getPrivacyContactEmail } from "@/lib/config";

interface ContactUsViewProps {
  config: SiteConfig;
  logoOverride?: string;
}

export function ContactUsView({ config, logoOverride }: ContactUsViewProps) {
  const { brand, contact } = config;
  const logoSrc = logoOverride || brand.logoPath || "/logo.svg";
  const accent = brand.accentColor || "#2563eb";
  const privacyEmail = getPrivacyContactEmail(config);

  const [name, setName] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "submitting" | "sent" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  async function copyText(key: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(key);
      setTimeout(() => setCopiedField(null), 2000);
    } catch {
      // Ignore clipboard failures
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !senderEmail.trim() || !message.trim()) return;

    const fullSubject = subject.trim() || `[${brand.appName}] Support Inquiry from ${name.trim()}`;
    const bodyText = `Name: ${name.trim()}\nEmail: ${senderEmail.trim()}\n\n${message.trim()}`;

    if (contact.formEndpoint?.trim()) {
      setStatus("submitting");
      setFeedback("");
      try {
        const res = await fetch(contact.formEndpoint.trim(), {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            name: name.trim(),
            email: senderEmail.trim(),
            subject: fullSubject,
            message: message.trim(),
            appName: brand.appName,
          }),
        });
        if (!res.ok) throw new Error("Request failed");
        setStatus("sent");
        setFeedback("Your message has been sent. We will reply shortly.");
        setName("");
        setSenderEmail("");
        setSubject("");
        setMessage("");
      } catch {
        setStatus("error");
        setFeedback(
          `Could not submit via endpoint. You can email us directly at ${contact.email}.`
        );
      }
      return;
    }

    // Default static-friendly behavior: open user's email client with pre-filled details
    const mailtoUrl = `mailto:${encodeURIComponent(
      contact.email
    )}?subject=${encodeURIComponent(fullSubject)}&body=${encodeURIComponent(bodyText)}`;
    window.location.href = mailtoUrl;
    setStatus("sent");
    setFeedback(
      `Opened your email app addressed to ${contact.email}. You can also copy your message below.`
    );
  }

  const socialEntries = Object.entries(contact.socialLinks ?? {}).filter(
    ([, url]) => Boolean(url && url.trim())
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      {/* Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <img
            src={logoSrc}
            alt={`${brand.appName} logo`}
            className="h-14 w-14 rounded-2xl border border-slate-200 bg-white object-contain p-1 shadow-xs shrink-0"
          />
          <div>
            <p
              className="text-xs font-semibold uppercase tracking-wider"
              style={{ color: accent }}
            >
              Support & Inquiries
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Contact {brand.appName}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Need help with {brand.appName}, have feedback, or want to make a privacy request? Reach {brand.companyName} using any channel below.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_1.15fr]">
        {/* Contact Details */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
            <h2 className="text-base font-semibold text-slate-900">
              Direct Contact Details
            </h2>

            {contact.email && (
              <div className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                <div className="flex items-start gap-3 min-w-0">
                  <Mail className="h-5 w-5 mt-0.5 shrink-0" style={{ color: accent }} />
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-500">General Support</p>
                    <a
                      href={`mailto:${contact.email}`}
                      className="text-sm font-semibold text-slate-900 hover:underline break-all"
                    >
                      {contact.email}
                    </a>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => copyText("email", contact.email)}
                  className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 hover:text-slate-800 shrink-0 cursor-pointer"
                  title="Copy email"
                >
                  {copiedField === "email" ? (
                    <Check className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </button>
              </div>
            )}

            {privacyEmail && privacyEmail !== contact.email && (
              <div className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                <div className="flex items-start gap-3 min-w-0">
                  <Shield className="h-5 w-5 mt-0.5 shrink-0" style={{ color: accent }} />
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-500">Privacy & Data Requests</p>
                    <a
                      href={`mailto:${privacyEmail}`}
                      className="text-sm font-semibold text-slate-900 hover:underline break-all"
                    >
                      {privacyEmail}
                    </a>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => copyText("privacyEmail", privacyEmail)}
                  className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 hover:text-slate-800 shrink-0 cursor-pointer"
                  title="Copy privacy email"
                >
                  {copiedField === "privacyEmail" ? (
                    <Check className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </button>
              </div>
            )}

            {contact.phone && (
              <div className="flex items-start gap-3">
                <Phone className="h-5 w-5 mt-0.5 text-slate-400 shrink-0" />
                <div>
                  <p className="text-xs font-medium text-slate-500">Phone</p>
                  <a
                    href={`tel:${contact.phone}`}
                    className="text-sm font-medium text-slate-800 hover:underline"
                  >
                    {contact.phone}
                  </a>
                </div>
              </div>
            )}

            {contact.address && (
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 mt-0.5 text-slate-400 shrink-0" />
                <div>
                  <p className="text-xs font-medium text-slate-500">Office Address</p>
                  <p className="text-sm text-slate-700">{contact.address}</p>
                </div>
              </div>
            )}

            {(contact.businessHours || contact.responseTime) && (
              <div className="flex items-start gap-3">
                <Clock className="h-5 w-5 mt-0.5 text-slate-400 shrink-0" />
                <div className="space-y-0.5">
                  <p className="text-xs font-medium text-slate-500">Availability</p>
                  {contact.businessHours && (
                    <p className="text-sm text-slate-700">{contact.businessHours}</p>
                  )}
                  {contact.responseTime && (
                    <p className="text-xs text-slate-500">
                      Typical response: {contact.responseTime}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          {socialEntries.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <h2 className="text-sm font-semibold text-slate-900 mb-3">
                Links & Social
              </h2>
              <div className="flex flex-wrap gap-2">
                {socialEntries.map(([label, url]) => (
                  <a
                    key={label}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium capitalize text-slate-700 hover:bg-slate-100 transition-colors"
                  >
                    <Globe className="h-3.5 w-3.5 text-slate-400" />
                    <span>{label}</span>
                    <ExternalLink className="h-3 w-3 text-slate-400" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Interactive Contact Form */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-7">
          <h2 className="text-base font-semibold text-slate-900">
            Send Us a Message
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            {contact.formEndpoint?.trim()
              ? "Your message will be delivered directly to our support team."
              : `Fill out the form below to compose an email directly to ${contact.email}.`}
          </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Your Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jane Doe"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Your Email *
                </label>
                <input
                  type="email"
                  required
                  value={senderEmail}
                  onChange={(e) => setSenderEmail(e.target.value)}
                  placeholder="jane@example.com"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Subject
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder={`Question about ${brand.appName}`}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Message *
              </label>
              <textarea
                required
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="How can we help you?"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none"
              />
            </div>

            {feedback && (
              <div
                className={`rounded-xl border px-4 py-3 text-xs ${
                  status === "error"
                    ? "border-rose-200 bg-rose-50 text-rose-700"
                    : "border-emerald-200 bg-emerald-50 text-emerald-700"
                }`}
              >
                {feedback}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="submit"
                disabled={status === "submitting"}
                className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
                style={{ backgroundColor: accent }}
              >
                <Send className="h-4 w-4" />
                <span>
                  {status === "submitting"
                    ? "Sending..."
                    : contact.formEndpoint?.trim()
                    ? "Send Message"
                    : "Compose Email"}
                </span>
              </button>

              {(name || message) && (
                <button
                  type="button"
                  onClick={() =>
                    copyText(
                      "message",
                      `To: ${contact.email}\nSubject: ${
                        subject || `[${brand.appName}] Support Inquiry`
                      }\nFrom: ${name} <${senderEmail}>\n\n${message}`
                    )
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  {copiedField === "message" ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      <span>Copied message</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy message text</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
