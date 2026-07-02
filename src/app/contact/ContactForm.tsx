"use client";

import React, { useState } from "react";
import { useLayoutState } from "@/components/LayoutContext";
import { motion, AnimatePresence } from "framer-motion";

export default function ContactForm() {
    const { isContactSubmitted, setIsContactSubmitted } = useLayoutState();
    const [name, setName] = useState("");
    const [company, setCompany] = useState("");
    const [product, setProduct] = useState("");
    const [message, setMessage] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || !company || !product || !message) return;

        setSubmitting(true);
        // Simulate submission delay (static export — no backend).
        setTimeout(() => {
            setSubmitting(false);
            setIsContactSubmitted(true);
        }, 1200);
    };

    return (
        <AnimatePresence mode="wait">
            {!isContactSubmitted ? (
                <motion.form
                    key="contact-form"
                    initial={{ opacity: 1 }}
                    exit={{ opacity: 0, y: -20 }}
                    onSubmit={handleSubmit}
                    className="flex flex-col gap-5 mt-4"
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
                            className="mono-input w-full"
                            placeholder="Enter your name"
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
                            className="mono-input w-full"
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
                            <option value="Orion">Orion — hardware-in-the-loop</option>
                            <option value="Vela">Vela — field datalogger</option>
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
                            className="mono-input w-full resize-none"
                            placeholder="Describe your board, your bring-up timeline, or what you need validated"
                        />
                    </div>

                    {/* Submit button */}
                    <button
                        type="submit"
                        disabled={submitting}
                        className="inline-flex items-center gap-2 font-sans text-[0.9375rem] font-medium tracking-tight px-6 py-3 bg-[#cc785c] text-white border border-[#cc785c] hover:bg-[#b5654c] hover:border-[#b5654c] transition-all duration-200 rounded-[3px] self-start mt-2 disabled:opacity-50"
                    >
                        {submitting ? "Connecting..." : "Talk to engineering"}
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
                        ✓ message queued
                    </span>
                    <span className="font-mono text-[0.625rem] text-[#6f6c66]">
                        {name} · {company} · {product}
                    </span>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
