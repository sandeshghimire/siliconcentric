"use client";

import React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import type { PlatformCategory } from "@/lib/projects";

interface ProjectsListProps {
    categories: PlatformCategory[];
}

export default function ProjectsList({ categories }: ProjectsListProps) {
    const reducedMotion = useReducedMotion();

    return (
        <div className="flex flex-col gap-12 mt-6">
            {categories.map((category) => (
                <section key={category.platformId} className="flex flex-col gap-5">
                    {/* Platform category header */}
                    <div className="flex items-center gap-3 pb-3">
                        <span
                            aria-hidden="true"
                            className="w-2 h-2 rounded-full inline-block shrink-0"
                            style={{ backgroundColor: category.accent }}
                        />
                        <Link
                            href={category.platformHref}
                            className="font-mono text-[0.6875rem] tracking-[0.18em] uppercase text-[#1f1e1c] font-semibold hover:text-[#cc785c] transition-colors duration-200"
                        >
                            {category.platformName}
                        </Link>
                        <span className="font-mono text-[0.5625rem] tracking-[0.12em] uppercase text-[#8a8780] ml-auto">
                            {category.projects.length}{" "}
                            {category.projects.length === 1 ? "project" : "projects"}
                        </span>
                    </div>

                    {/* Card grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {category.projects.map((project, idx) => (
                            <motion.article
                                key={project.slug}
                                initial={
                                    reducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }
                                }
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, amount: 0.15 }}
                                transition={{
                                    duration: reducedMotion ? 0 : 0.45,
                                    delay: reducedMotion ? 0 : 0.1 + idx * 0.08,
                                    ease: "easeOut",
                                }}
                                className="group relative flex flex-col p-5 md:p-6 hover:bg-white/60 transition-colors duration-200"
                            >
                                {/* Title */}
                                <h3 className="font-display font-semibold text-[1.275rem] md:text-[1.59375rem] text-[#1f1e1c] tracking-[-0.02em] leading-[1.1] mb-2">
                                    <Link
                                        href={`/projects/${project.slug}`}
                                        className="hover:text-[#cc785c] transition-colors duration-200"
                                    >
                                        {project.title}
                                    </Link>
                                </h3>

                                {/* Summary */}
                                <p className="font-sans text-[0.903125rem] text-[#1f1e1c] leading-[1.6] mb-4 flex-1">
                                    {project.summary}
                                </p>

                                {/* Tags */}
                                <div className="flex flex-wrap gap-1.5 mb-4">
                                    {project.tags.map((tag) => (
                                        <span
                                            key={tag}
                                            className="font-mono text-[0.5rem] tracking-[0.08em] uppercase text-[#6f6c66] bg-[#faf9f5] border border-[#e8e3d8] rounded-[3px] px-1.5 py-0.5"
                                        >
                                            {tag}
                                        </span>
                                    ))}
                                </div>

                                {/* Read link */}
                                <Link
                                    href={`/projects/${project.slug}`}
                                    className="inline-flex items-center gap-1.5 font-sans text-[0.8125rem] font-medium tracking-tight text-[#cc785c] hover:text-[#b5654c] transition-colors duration-200"
                                >
                                    Read the case study
                                    <span
                                        aria-hidden="true"
                                        className="text-[0.8125rem] leading-none"
                                    >
                                        →
                                    </span>
                                </Link>
                            </motion.article>
                        ))}
                    </div>
                </section>
            ))}
        </div>
    );
}