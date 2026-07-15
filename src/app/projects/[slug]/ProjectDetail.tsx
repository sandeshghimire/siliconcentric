"use client";

import React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { useYamlContent } from "@/hooks/useYamlContent";

// Mirrors the ProjectMeta shape from the server scanner — kept here as a
// minimal interface so the client component doesn't import server-only
// data.
export interface ProjectMeta {
    slug: string;
    title: string;
    platform: string;
    platformHref: string;
    description: string;
    yamlPath: string;
    brochure: string;
    powerpoint: string;
}

interface ProjectDetailProps {
    project: ProjectMeta;
}

export default function ProjectDetail({ project }: ProjectDetailProps) {
    const reducedMotion = useReducedMotion();

    // Fetch the full case-study content from the YAML at runtime.
    const { doc } = useYamlContent(project.yamlPath);

    const sections = doc?.sections ?? [];
    const brochureUrl = doc?.brochure ?? project.brochure;
    const powerpointUrl = doc?.powerpoint ?? project.powerpoint;

    return (
        <main
            id="main"
            className="w-full min-h-screen bg-[#faf9f5] pt-24 pb-[200px] px-6 md:px-12"
        >
            <div className="max-w-6xl w-full mx-auto flex flex-col gap-8">
                {/* Breadcrumb */}
                <div className="animate-enter">
                    <Link
                        href="/projects"
                        className="font-mono text-[0.5625rem] tracking-[0.18em] uppercase text-[#6f6c66] hover:text-[#1f1e1c] transition-colors duration-200"
                    >
                        ← Projects
                    </Link>
                </div>

                {/* Header */}
                <header
                    className="animate-enter w-full border-b border-[#e8e3d8] pb-6"
                    style={{ animationDelay: "0.08s" }}
                >
                    <span className="font-mono text-[0.5625rem] tracking-[0.18em] text-[#cc785c] uppercase font-semibold">
                        {project.platform}
                    </span>
                    <h1
                        className="w-full font-display font-semibold text-4xl md:text-5xl lg:text-6xl text-[#1f1e1c] tracking-[-0.02em] leading-[1.02] mt-3"
                        style={{ fontVariationSettings: "'opsz' 36" }}
                    >
                        {project.title}
                    </h1>
                    <p className="w-full font-display italic font-normal text-xl md:text-2xl lg:text-3xl text-[#6f6c66] mt-4 leading-[1.35]">
                        {project.description}
                    </p>
                </header>

                {/* Two-column article layout: main content + sticky sidebar */}
                <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
                    {/* Main content column */}
                    <article className="flex-1 lg:max-w-3xl flex flex-col gap-10">
                        {sections.length === 0 && (
                            <p className="font-sans text-[0.9375rem] text-[#6f6c66] leading-[1.6]">
                                Loading case study content…
                            </p>
                        )}

                        {sections.map((section, i) => (
                            <motion.section
                                key={i}
                                id={`section-${i + 1}`}
                                initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, amount: 0.15 }}
                                transition={{
                                    duration: reducedMotion ? 0 : 0.5,
                                    delay: reducedMotion ? 0 : 0.08,
                                    ease: "easeOut",
                                }}
                                className="flex flex-col gap-3"
                            >
                                {/* Section number + heading */}
                                <div className="flex items-baseline gap-3">
                                    <span className="font-mono text-[0.625rem] tracking-[0.18em] uppercase text-[#cc785c] shrink-0">
                                        {String(i + 1).padStart(2, "0")}
                                    </span>
                                    <h2
                                        className="font-display font-semibold text-2xl md:text-3xl lg:text-4xl text-[#1f1e1c] tracking-[-0.02em] leading-[1.05]"
                                        style={{ fontVariationSettings: "'opsz' 36" }}
                                    >
                                        {section.name}
                                    </h2>
                                </div>

                                {/* Section description */}
                                {section.description && (
                                    <p className="font-display italic font-normal text-xl md:text-2xl text-[#6f6c66] leading-[1.35] max-w-2xl">
                                        {section.description}
                                    </p>
                                )}

                                {/* Bullets */}
                                {section.bullets && section.bullets.length > 0 && (
                                    <ul className="flex flex-col gap-2 mt-1 max-w-2xl">
                                        {section.bullets.map((bullet, idx) => (
                                            <li
                                                key={idx}
                                                className="flex items-start gap-3 text-base text-[#1f1e1c] font-sans leading-[1.6]"
                                            >
                                                <span
                                                    aria-hidden="true"
                                                    className="mt-[0.875rem] block w-1.5 h-1.5 rounded-full shrink-0 bg-[#cc785c]"
                                                />
                                                <span>{bullet}</span>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </motion.section>
                        ))}
                    </article>

                    {/* Sidebar — sticky on desktop */}
                    <aside className="w-full lg:w-72 lg:shrink-0 lg:sticky lg:top-24 lg:self-start">
                        <div className="flex flex-col gap-6">
                            {/* Downloads */}
                            <div className="flex flex-col gap-3">
                                <h3 className="font-mono text-[0.5625rem] tracking-[0.18em] uppercase text-[#6f6c66] font-semibold">
                                    Downloads
                                </h3>
                                <a
                                    href={`${powerpointUrl}#zoom=150`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center justify-center gap-2 font-sans text-[0.8125rem] font-medium tracking-tight px-4 py-2.5 bg-[#2563b0] text-white border border-[#2563b0] shadow-sm hover:bg-[#1e4f8f] hover:border-[#1e4f8f] hover:-translate-y-0.5 hover:shadow-lg transition-all duration-200 rounded-[3px]"
                                >
                                    View slides
                                    <span aria-hidden="true" className="text-[0.8125rem] leading-none">↗</span>
                                </a>
                                <a
                                    href={`${brochureUrl}#zoom=150`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center justify-center gap-2 font-sans text-[0.8125rem] font-medium tracking-tight px-4 py-2.5 bg-[#cc785c] text-white border border-[#cc785c] shadow-sm hover:bg-[#b5654c] hover:border-[#b5654c] hover:-translate-y-0.5 hover:shadow-lg transition-all duration-200 rounded-[3px]"
                                >
                                    View brochure
                                    <span aria-hidden="true" className="text-[0.8125rem] leading-none">↗</span>
                                </a>
                            </div>

                            {/* Platform link */}
                            <div className="border-t border-[#e8e3d8] pt-5 flex flex-col gap-2">
                                <h3 className="font-mono text-[0.5625rem] tracking-[0.18em] uppercase text-[#6f6c66] font-semibold">
                                    Platform
                                </h3>
                                <Link
                                    href={project.platformHref}
                                    className="font-sans text-[0.8125rem] font-medium text-[#cc785c] hover:text-[#b5654c] transition-colors duration-200"
                                >
                                    {project.platform} →
                                </Link>
                            </div>

                            {/* Section nav */}
                            {sections.length > 0 && (
                                <div className="border-t border-[#e8e3d8] pt-5 flex flex-col gap-2">
                                    <h3 className="font-mono text-[0.5625rem] tracking-[0.18em] uppercase text-[#6f6c66] font-semibold">
                                        Sections
                                    </h3>
                                    <nav aria-label="Sections" className="flex flex-col gap-1.5">
                                        {sections.map((section, i) => (
                                            <a
                                                key={i}
                                                href={`#section-${i + 1}`}
                                                className="font-sans text-[0.8125rem] text-[#6f6c66] hover:text-[#1f1e1c] transition-colors duration-200 leading-[1.4]"
                                            >
                                                <span className="font-mono text-[0.5625rem] text-[#cc785c] mr-2">
                                                    {String(i + 1).padStart(2, "0")}
                                                </span>
                                                {section.name}
                                            </a>
                                        ))}
                                    </nav>
                                </div>
                            )}
                        </div>
                    </aside>
                </div>
            </div>
        </main>
    );
}