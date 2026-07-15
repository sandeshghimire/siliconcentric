import React from "react";
import type { Metadata } from "next";
import ProjectsList from "./ProjectsList";
import { groupProjectsByPlatform } from "@/lib/projects";

export const metadata: Metadata = {
    title: "Projects",
    description:
        "Selected SiliconCentric engagements — independent carrier-board validation and production validation systems, built on Polaris.",
    alternates: { canonical: "/projects" },
    openGraph: {
        title: "Projects — SiliconCentric",
        description:
            "Selected engagements built on Polaris — from independent carrier-board validation to production validation systems.",
        url: "https://siliconcentric.com/projects",
    },
    twitter: {
        card: "summary_large_image",
        title: "Projects — SiliconCentric",
        description:
            "Selected engagements built on Polaris — from independent carrier-board validation to production validation systems.",
    },
};

export default function ProjectsPage() {
    // Discover all projects from public/yaml/project/ at build time.
    // Adding a new YAML file is the only step needed to add a project.
    const categories = groupProjectsByPlatform();
    return (
        <main
            id="main"
            className="w-full min-h-screen bg-[#faf9f5] pt-24 pb-[200px] px-6 md:px-12"
        >
            <div className="max-w-6xl w-full mx-auto flex flex-col gap-8">
                {/* Kicker */}
                <div className="animate-enter pb-4">
                    <span className="font-mono text-[0.625rem] tracking-[0.18em] text-[#cc785c] uppercase font-semibold">
                        SILICONCENTRIC // PROJECTS
                    </span>
                </div>

                {/* Heading */}
                <h1
                    className="animate-enter font-display font-semibold text-[2.55rem] md:text-[3.825rem] lg:text-[5.1rem] text-[#1f1e1c] tracking-[-0.02em] leading-[1.02]"
                    style={{ fontVariationSettings: "'opsz' 36", animationDelay: "0.08s" }}
                >
                    Selected engagements.
                </h1>

                {/* Subtitle */}
                <p
                    style={{ animationDelay: "0.16s" }}
                    className="animate-enter font-display italic font-normal text-[1.0625rem] md:text-[1.275rem] lg:text-[1.59375rem] text-[#6f6c66] -mt-4 leading-[1.35]"
                >
                    Production validation systems built on Polaris — from
                    independent carrier-board validation to full IV&amp;V campaigns
                    with oscilloscope-correlated evidence.
                </p>

                {/* Project cards */}
                <ProjectsList categories={categories} />
            </div>
        </main>
    );
}