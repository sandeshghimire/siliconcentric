import React from "react";
import type { Metadata } from "next";
import ContactForm from "./ContactForm";

export const metadata: Metadata = {
    title: "Contact",
    description:
        "Tell us what you're building. An engineer reads every message — and an engineer answers it.",
    alternates: { canonical: "/contact" },
    openGraph: {
        title: "Talk to engineering — SiliconCentric",
        description:
            "Tell us what you're building. An engineer reads every message — and an engineer answers it.",
        url: "https://siliconcentric.com/contact",
    },
    twitter: {
        card: "summary_large_image",
        title: "Talk to engineering — SiliconCentric",
        description:
            "Tell us what you're building. An engineer reads every message — and an engineer answers it.",
    },
};

export default function ContactPage() {
    return (
        <main
            id="main"
            className="w-full min-h-screen bg-[#faf9f5] pt-24 pb-16 px-6 md:px-12 flex items-center justify-center"
        >
            <div className="max-w-2xl w-full mx-auto flex flex-col gap-6">
                <div className="animate-enter border-b border-[#e8e3d8] pb-4">
                    <span className="font-mono text-[0.625rem] tracking-[0.18em] text-[#cc785c] uppercase font-semibold">
                        SILICONCENTRIC // CONTACT
                    </span>
                </div>

                <h1
                    className="animate-enter font-display font-semibold text-4xl md:text-5xl lg:text-6xl text-[#1f1e1c] tracking-[-0.02em] leading-[1.05]"
                    style={{ fontVariationSettings: "'opsz' 36", animationDelay: "0.08s" }}
                >
                    Tell us what you&apos;re building.
                </h1>

                <p
                    className="animate-enter font-display italic font-normal text-lg md:text-xl text-[#6f6c66] -mt-2 max-w-lg leading-[1.4]"
                    style={{ animationDelay: "0.16s" }}
                >
                    An engineer reads every message — and an engineer answers it.
                </p>

                <div className="animate-enter" style={{ animationDelay: "0.24s" }}>
                    <ContactForm />
                </div>

                <div
                    className="animate-enter mt-4 pt-6 border-t border-[#e8e3d8] flex flex-col gap-2 font-mono text-[0.75rem] text-[#6f6c66]"
                    style={{ animationDelay: "0.32s" }}
                >
                    <a
                        href="mailto:sandesh@soccentric.com"
                        className="hover:text-[#cc785c] transition-colors w-fit"
                    >
                        sandesh@soccentric.com
                    </a>
                    <a
                        href="tel:+16693561998"
                        className="hover:text-[#cc785c] transition-colors w-fit"
                    >
                        (669) 356-1998
                    </a>
                    <span>San Jose, CA · USA</span>
                    <span>siliconcentric.com</span>
                </div>
            </div>
        </main>
    );
}
