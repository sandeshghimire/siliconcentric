"use client";

import React, { useState } from "react";
import { useLayoutState } from "@/components/LayoutContext";
import { motion, AnimatePresence } from "framer-motion";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ContactForm() {
    const { isContactSubmitted, setIsContactSubmitted } = useLayoutState();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [company, setCompany] = useState("");
    const [product, setProduct] = useState("");
    const [message, setMessage] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || !email || !company || !product || !message) return;
        if (!EMAIL_RE.test(email)) {
            setError("Please enter a valid email address.");
            return;
        }
        setSubmitting(true);
        setError(null);
        try {
            const res = await fetch("/api/contact", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, email, company, product, message }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok || !data?.ok) {
                setError(
                    typeof data?.error === "string"
                        ? data.error
                        : "Failed to send message. Please email us directly.",
                );
                setSubmitting(false);
                return;
            }
            setIsContactSubmitted(true);
        } catch {
            setError("Network error. Please email us directly.");
        } finally {
            setSubmitting(false);
        }
    };

    const fieldClass = "mono-input w-full";

    return (
        <AnimatePresence mode="wait">
            {!isContactSubmitted ? (
                <motion.form
                    key="contact-form"
                    initial={{ opacity: 1 }}
                    exit={{ opacity: 0, y: -20 }}
                    onSubmit={handleSubmit}
                    className="flex flex-col gap-5 mt-4"
                    noValidate
                >
                    {/* Name */}
                    <div className="flex flex-col gap-1.5">
                        <label className="font-mono text-[0.625rem] uppercase tracking-[0.18em] text-[#6f6c66]">
                            Name
                        </label>
                        <input
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            disabled={submitting}
                            maxLength={120}
                            className={fieldClass}
                            placeholder="Enter your name"
                        />
                    </div>

                    {/* Email */}
                    <div className="flex flex-col gap-1.5">
                        <label className="font-mono text-[0.625rem] uppercase tracking-[0.18em] text-[#6f6c66]">
                            Email
                        </label>
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            disabled={submitting}
                            maxLength={254}
                            className={fieldClass}
                            placeholder="you@company.com"
                            autoComplete="email"
                        />
                    </div>

                    {/* Company */}
                    <div className="flex flex-col gap-1.5">
                        <label className="font-mono text-[0.625rem] uppercase tracking-[0.18em] text-[#6f6c66]">
                            Company
                        </label>
                        <input
                            type="text"
                            required
                            value={company}
                            onChange={(e) => setCompany(e.target.value)}
                            disabled={submitting}
                            maxLength={200}
                            className={fieldClass}
                            placeholder="Enter company name"
                        />
                    </div>

                    {/* Product Dropdown */}
                    <div className="flex flex-col gap-1.5">
                        <label className="font-mono text-[0.625rem] uppercase tracking-[0.18em] text-[#6f6c66]">
                            Product
                        </label>
                        <select
                            required
                            value={product}
                            onChange={(e) => setProduct(e.target.value)}
                            disabled={submitting}
                            className="mono-input w-full appearance-none cursor-pointer bg-white"
                        >
                            <option value="" disabled>
                                Select a product ...
                            </option>
                            <option value="Polaris">Polaris — IV&amp;V on the bench</option>
                            <option value="Not sure yet">Not sure yet</option>
                        </select>
                    </div>

                    {/* Message */}
                    <div className="flex flex-col gap-1.5">
                        <label className="font-mono text-[0.625rem] uppercase tracking-[0.18em] text-[#6f6c66]">
                            Message
                        </label>
                        <textarea
                            rows={4}
                            required
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            disabled={submitting}
                            maxLength={5000}
                            className="mono-input w-full resize-none"
                            placeholder="Describe your board, your bring-up timeline, or what you need validated"
                        />
                    </div>

                    {/* Error feedback */}
                    {error && (
                        <p
                            role="alert"
                            className="font-mono text-[0.75rem] text-[#a14238] border border-[#e6c4bd] bg-[#f6eeec] px-3 py-2 rounded-[3px]"
                        >
                            {error}
                        </p>
                    )}

                    {/* Submit button */}
                    <button
                        type="submit"
                        disabled={submitting}
                        className="inline-flex items-center gap-2 font-sans text-[0.9375rem] font-medium tracking-tight px-6 py-3 bg-[#cc785c] text-white border border-[#cc785c] hover:bg-[#b5654c] hover:border-[#b5654c] transition-all duration-200 rounded-[3px] self-start mt-2 disabled:opacity-50"
                    >
                        {submitting ? "Sending..." : "Talk to engineering"}
                        {!submitting && (
                            <span aria-hidden="true" className="text-[0.9375rem] leading-none">
                                →
                            </span>
                        )}
                    </button>
                </motion.form>
            ) : (
                <motion.div
                    key="success-message"
                    role="status"
                    aria-live="polite"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-8 p-6 bg-white border border-[#e8e3d8] rounded-[3px] flex flex-col gap-3 max-w-lg"
                >
                    <span className="font-mono text-sm text-[#0f7a4d] font-bold">
                        ✓ message sent
                    </span>
                    <span className="font-mono text-[0.625rem] text-[#6f6c66]">
                        {name} · {email} · {company} · {product}
                    </span>
                    <span className="font-mono text-[0.625rem] text-[#6f6c66]">
                        We&apos;ll reply to {email} shortly.
                    </span>
                </motion.div>
            )}
        </AnimatePresence>
    );
}