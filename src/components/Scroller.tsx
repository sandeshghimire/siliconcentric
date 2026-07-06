"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { useLayoutState } from "./LayoutContext";
import { ProductDiagram } from "./diagrams/ProductDiagram";
import { useTheme } from "@/hooks/useTheme";
import type { ContentSection } from "@/lib/content";

interface ScrollerProps {
    id: string;
    name: string;
    tagline: string;
    accent: string;
    counterBase: number;
    sections: ContentSection[];
    brochureUrl: string;
    powerpointUrl: string;
    // "downloads" (default) renders the View brochure + View slides buttons
    // on every slide — used by the product pages. "contact" renders a single
    // "Talk to engineering" button linking to /contact — used by the home page.
    ctaMode?: "downloads" | "contact";
}

export default function Scroller({
    id,
    name,
    tagline,
    accent: accentProp,
    counterBase,
    sections,
    brochureUrl,
    powerpointUrl,
    ctaMode = "downloads",
}: ScrollerProps) {
    const { activeStage, setActiveStage, setScrollProgress, setTotalStages } =
        useLayoutState();
    const containerRef = useRef<HTMLDivElement>(null);
    const reducedMotion = useReducedMotion();

    // Live brand colors from /public/themes.yaml; the accent prop (from
    // products.ts, passed down by each page.tsx) is only the fallback used
    // until the fetch resolves or if themes.yaml omits this id. `main` drives
    // the primary elements (eyebrow, bullets, primary button); `accent` is
    // the secondary "pop" color (secondary button).
    const theme = useTheme(id, { main: accentProp, accent: accentProp });
    const accent = theme.main;
    const popAccent = theme.accent;

    const total = sections.length;

    // Publish the slide count so the status line / progress chrome can read it.
    useEffect(() => {
        setTotalStages(total);
    }, [total, setTotalStages]);

    // Mirror activeStage in a ref so the scroll listener reads the latest value
    // without re-binding on every stage change.
    const activeStageRef = useRef(activeStage);
    useEffect(() => {
        activeStageRef.current = activeStage;
    }, [activeStage]);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const handleScroll = () => {
            const { scrollTop, scrollHeight, clientHeight } = container;
            const denom = scrollHeight - clientHeight;
            const progress = denom > 0 ? (scrollTop / denom) * 100 : 0;
            setScrollProgress(Math.min(Math.max(progress, 0), 100));

            const slideHeight = clientHeight;
            const currentSlide = Math.round(scrollTop / slideHeight) + 1;
            const boundedSlide = Math.min(Math.max(currentSlide, 1), total);

            if (boundedSlide !== activeStageRef.current) {
                setActiveStage(boundedSlide);
            }
        };

        container.addEventListener("scroll", handleScroll);
        return () => container.removeEventListener("scroll", handleScroll);
    }, [setActiveStage, setScrollProgress, total]);

    // Relax strict scroll-snap on short viewports.
    const [relaxSnap, setRelaxSnap] = useState(false);
    useEffect(() => {
        const check = () => setRelaxSnap(window.innerHeight < 700);
        check();
        window.addEventListener("resize", check);
        return () => window.removeEventListener("resize", check);
    }, []);

    return (
        <main id="main" className="relative w-full h-screen overflow-hidden bg-[#faf9f5]">
            <div
                ref={containerRef}
                className="scroll-container w-full h-full relative z-10"
                style={relaxSnap ? { scrollSnapType: "y proximity" } : undefined}
            >
                {sections.map((section, i) => {
                    const stage = i + 1;
                    const bullets = section.bullets ?? [];
                    // Alternate columns: odd stages = text left / diagram right.
                    const diagramFirst = stage % 2 === 0;
                    const counterLabel = `${String(stage + counterBase).padStart(2, "0")} / ${String(
                        counterBase + total
                    ).padStart(2, "0")}`;

                    // Slide 1 is the full-page hero: an atmospheric
                    // background, a single header, and a subheader. No eyebrow,
                    // no bullets, no diagram, no CTAs — everything that would
                    // clutter the hero is dropped here and reappears from
                    // slide 2 onward.
                    const isHero = stage === 1;

                    return (
                        <div
                            key={stage}
                            id={`slide-${stage}`}
                            className={`scroll-slide w-full min-h-screen flex items-center px-6 md:px-14 lg:px-20 py-12 ${isHero ? "hero-slide" : ""}`}
                        >
                            {isHero ? (
                                <>
                                    {/* Atmospheric hero background — a designed
                                      gradient + grain tied to the brand accent,
                                      no external image asset. Sits behind the
                                      text and clips to the slide. */}
                                    <div
                                        aria-hidden="true"
                                        className="hero-atmosphere"
                                        style={
                                            {
                                                "--hero-accent": accent,
                                                "--hero-pop": popAccent,
                                            } as React.CSSProperties
                                        }
                                    />
                                    <div className="flex flex-col items-center text-center max-w-4xl mx-auto gap-5 relative z-10">
                                        <motion.h1
                                            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ duration: reducedMotion ? 0 : 0.7, ease: "easeOut" }}
                                            className="font-display font-semibold text-5xl md:text-7xl lg:text-8xl text-[#1f1e1c] tracking-[-0.02em] leading-[1.02]"
                                            style={{ fontVariationSettings: "'opsz' 72" }}
                                        >
                                            {section.name}
                                        </motion.h1>

                                        {section.description && (
                                            <motion.p
                                                initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{
                                                    duration: reducedMotion ? 0 : 0.7,
                                                    delay: reducedMotion ? 0 : 0.2,
                                                    ease: "easeOut",
                                                }}
                                                className="font-display italic font-normal text-xl md:text-2xl lg:text-3xl text-[#6f6c66] max-w-2xl leading-[1.35]"
                                            >
                                                {section.description}
                                            </motion.p>
                                        )}

                                        {/* Scroll cue — a gentle bouncing
                                          chevron signaling there is more
                                          below. Decorative only; the slide
                                          is already keyboard-focusable and
                                          scroll is the page default. */}
                                        <motion.span
                                            aria-hidden="true"
                                            initial={reducedMotion ? { opacity: 0.55 } : { opacity: 0, y: 0 }}
                                            animate={
                                                reducedMotion
                                                    ? { opacity: 0.55, y: 0 }
                                                    : { opacity: [0, 0.55, 0.55, 0], y: [0, 10, 10, 0] }
                                            }
                                            transition={
                                                reducedMotion
                                                    ? { duration: 0 }
                                                    : {
                                                          duration: 2.4,
                                                          delay: 1.1,
                                                          repeat: Infinity,
                                                          repeatDelay: 0.4,
                                                          ease: "easeInOut",
                                                          times: [0, 0.25, 0.75, 1],
                                                      }
                                            }
                                            className="mt-4 inline-flex items-center justify-center"
                                            style={{ color: accent }}
                                        >
                                            <svg
                                                width="28"
                                                height="28"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="1.75"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            >
                                                <path d="M12 5v14" />
                                                <path d="m19 12-7 7-7-7" />
                                            </svg>
                                        </motion.span>
                                    </div>
                                </>
                            ) : (
                            <div className="flex flex-col lg:flex-row items-center justify-center w-full max-w-[96rem] mx-auto gap-8 lg:gap-14">
                                {/* Text column. Both columns are capped to
                                  their natural width and the pair is centered,
                                  so swapping the order per slide mirrors the
                                  layout without shifting it left or right. */}
                                <div
                                    className={`flex flex-col gap-4 w-full lg:w-auto lg:flex-[0_1_36rem] lg:max-w-xl relative z-20 ${diagramFirst ? "lg:order-2" : "lg:order-1"
                                        }`}
                                >
                                    <motion.span
                                        initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: false, amount: 0.35 }}
                                        transition={{ duration: reducedMotion ? 0 : 0.4, ease: "easeOut" }}
                                        className="font-mono text-[0.6875rem] tracking-[0.18em] uppercase"
                                        style={{ color: accent }}
                                    >
                                        {name} — {tagline} · {counterLabel}
                                    </motion.span>

                                    <motion.h2
                                        initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: false, amount: 0.35 }}
                                        transition={{ duration: reducedMotion ? 0 : 0.5, ease: "easeOut" }}
                                        className="font-display font-semibold text-3xl md:text-4xl lg:text-5xl text-[#1f1e1c] tracking-[-0.02em] leading-[1.05]"
                                        style={{ fontVariationSettings: "'opsz' 36" }}
                                    >
                                        {section.name}
                                    </motion.h2>

                                    {section.description && (
                                        <motion.p
                                            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                                            whileInView={{ opacity: 1, y: 0 }}
                                            viewport={{ once: false, amount: 0.35 }}
                                            transition={{
                                                duration: reducedMotion ? 0 : 0.5,
                                                delay: reducedMotion ? 0 : 0.15,
                                                ease: "easeOut",
                                            }}
                                            className="font-display italic font-normal text-xl md:text-2xl text-[#6f6c66] max-w-xl leading-[1.35]"
                                        >
                                            {section.description}
                                        </motion.p>
                                    )}

                                    {bullets.length > 0 && (
                                        <ul className="flex flex-col gap-2.5 max-w-xl mt-1">
                                            {bullets.slice(0, 4).map((bullet, idx) => (
                                                <motion.li
                                                    key={`${stage}-${idx}`}
                                                    initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                                                    whileInView={{ opacity: 1, y: 0 }}
                                                    viewport={{ once: false, amount: 0.35 }}
                                                    transition={{
                                                        duration: reducedMotion ? 0 : 0.4,
                                                        delay: reducedMotion ? 0 : 0.2 + idx * 0.08,
                                                        ease: "easeOut",
                                                    }}
                                                    className="flex items-start gap-3 text-[1.0625rem] text-[#1f1e1c] font-sans leading-[1.6]"
                                                >
                                                    <span
                                                        aria-hidden="true"
                                                        className="mt-[0.875rem] block w-1.5 h-1.5 rounded-full shrink-0"
                                                        style={{ backgroundColor: accent }}
                                                    />
                                                    <span>{bullet}</span>
                                                </motion.li>
                                            ))}
                                        </ul>
                                    )}

                                    <motion.div
                                        initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: false, amount: 0.35 }}
                                        transition={{ duration: reducedMotion ? 0 : 0.5, delay: reducedMotion ? 0 : 0.6, ease: "easeOut" }}
                                        className="mt-5 flex flex-wrap items-center gap-4"
                                    >
                                        {ctaMode === "contact" ? (
                                            <Link
                                                href="/contact"
                                                className="inline-flex items-center gap-2 font-sans text-[0.9375rem] font-medium tracking-tight px-6 py-3 text-white shadow-sm transition-all duration-200 rounded-[3px] hover:-translate-y-0.5 hover:shadow-lg"
                                                style={{ backgroundColor: accent, borderColor: accent }}
                                            >
                                                Talk to engineering
                                                <span aria-hidden="true" className="text-[0.9375rem] leading-none">→</span>
                                            </Link>
                                        ) : (
                                            <>
                                                <a
                                                    href={`${brochureUrl}#zoom=150`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-2 font-sans text-[0.9375rem] font-medium tracking-tight px-6 py-3 text-white shadow-sm transition-all duration-200 rounded-[3px] hover:-translate-y-0.5 hover:shadow-lg"
                                                    style={{ backgroundColor: accent, borderColor: accent }}
                                                >
                                                    View brochure
                                                    <span aria-hidden="true" className="text-[0.9375rem] leading-none">↗</span>
                                                </a>
                                                <a
                                                    href={`${powerpointUrl}#zoom=150`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-2 font-sans text-[0.9375rem] font-medium tracking-tight px-6 py-3 bg-transparent text-[#1f1e1c] border transition-all duration-200 rounded-[3px] hover:text-white hover:-translate-y-0.5 hover:shadow-lg"
                                                    style={{ borderColor: popAccent }}
                                                >
                                                    View slides
                                                    <span aria-hidden="true" className="text-[0.9375rem] leading-none">↗</span>
                                                </a>
                                            </>
                                        )}
                                    </motion.div>
                                </div>

                                {/* Diagram column — hidden on mobile/tablet.
                                  Animated diagrams add weight and motion that
                                  don't earn their keep on small screens; only
                                  the text column renders below the lg
                                  breakpoint. */}
                                <motion.div
                                    initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96 }}
                                    whileInView={{ opacity: 1, scale: 1 }}
                                    viewport={{ once: false, amount: 0.3 }}
                                    transition={{ duration: reducedMotion ? 0 : 0.6, ease: "easeOut" }}
                                    className={`hidden lg:flex lg:flex-[0_1_40rem] lg:max-w-[40rem] aspect-[4/3] relative z-10 items-center justify-center ${diagramFirst ? "lg:order-1" : "lg:order-2"
                                        }`}
                                >
                                    <ProductDiagram accent={accent} index={i} />
                                </motion.div>
                            </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </main>
    );
}
