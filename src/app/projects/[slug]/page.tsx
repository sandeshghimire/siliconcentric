import React from "react";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import ProjectDetail from "./ProjectDetail";
import { discoverProjects, getProjectBySlug } from "@/lib/projects";

// Statically generate all project pages at build time (required for
// output: 'export' — no server runtime). The project list is discovered
// by scanning public/yaml/project/ at build time — adding a new YAML file
// is the only step needed to add a project.
//
// When the YAML tree is empty/missing, discoverProjects() returns []. Next.js
// rejects a dynamic route with zero params under output: 'export' (it treats
// an empty return as a missing generateStaticParams), so we emit a placeholder
// param to keep the build green. The page calls notFound() for any unknown
// slug, so the placeholder renders the site's 404 instead of crashing export.
export function generateStaticParams() {
    const projects = discoverProjects();
    if (projects.length === 0) return [{ slug: "_" }];
    return projects.map((p) => ({ slug: p.slug }));
}

// Per-project metadata for SEO / OG / Twitter.
export async function generateMetadata({
    params,
}: {
    params: Promise<{ slug: string }>;
}): Promise<Metadata> {
    const { slug } = await params;
    const project = getProjectBySlug(slug);
    if (!project) return {};

    return {
        title: `${project.title} — Project`,
        description: project.description,
        alternates: { canonical: `/projects/${project.slug}` },
        openGraph: {
            title: `${project.title} — SiliconCentric`,
            description: project.description,
            url: `https://siliconcentric.com/projects/${project.slug}`,
        },
        twitter: {
            card: "summary_large_image",
            title: `${project.title} — SiliconCentric`,
            description: project.description,
        },
    };
}

export default async function ProjectPage({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    const project = getProjectBySlug(slug);
    if (!project) {
        notFound();
    }
    return <ProjectDetail project={project} />;
}