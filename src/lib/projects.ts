// Build-time project scanner. Walks public/yaml/project/ recursively at
// build time, discovers every <slug>.yaml file, and parses it to extract
// the project metadata needed by the projects landing page and the dynamic
// detail route.
//
// This module is server-only: it touches the filesystem and must only be
// imported from server components (the route page.tsx files). Adding a new
// YAML file under public/yaml/project/<platform>/<slug>/<slug>.yaml is the
// ONLY step needed to add a new project — no TypeScript changes required.
//
// YAML files are expected to carry these top-level fields:
//   title        — project display name (required)
//   platform     — platform display name, e.g. "Polaris — IV&V Product" (required)
//   platformHref — link to the platform page, e.g. "/" (required)
//   accent       — CSS hex color for the platform category header (required)
//   summary      — short summary for the landing-page card (required)
//   description  — longer description for SEO + detail page header (required)
//   tags         — list of tag strings for the card (optional)
//   brochure     — path to brochure PDF (optional, derived from path if absent)
//   powerpoint   — path to powerpoint PDF (optional, derived from path if absent)
//   sections     — list of case-study sections (required, same shape as ContentDoc)
import fs from "node:fs";
import path from "node:path";
import { load } from "js-yaml";

// A single content section — same shape as ContentSection in content.ts.
export interface ProjectSection {
    name: string;
    description?: string;
    bullets?: string[];
}

// The full shape of a project YAML file.
export interface ProjectYamlDoc {
    title: string;
    platform: string;
    platformHref: string;
    accent: string;
    summary: string;
    description: string;
    tags?: string[];
    brochure?: string;
    powerpoint?: string;
    sections: ProjectSection[];
}

// The metadata for a discovered project — everything the landing page and
// detail route need, derived from the YAML file and its path.
export interface ProjectMeta {
    slug: string; // directory name, used as the URL slug
    platformId: string; // parent directory name, used as the platform id
    yamlPath: string; // path under public/yaml/ without .yaml extension
    title: string;
    platform: string;
    platformHref: string;
    accent: string;
    summary: string;
    description: string;
    tags: string[];
    brochure: string;
    powerpoint: string;
}

// A platform category for the landing page — groups projects by platform.
export interface PlatformCategory {
    platformId: string;
    platformName: string;
    platformHref: string;
    accent: string;
    projects: ProjectCardMeta[];
}

// Lightweight metadata for the landing-page card.
export interface ProjectCardMeta {
    slug: string;
    title: string;
    summary: string;
    tags: string[];
}

const YAML_ROOT = path.join(process.cwd(), "public", "yaml", "project");

/**
 * Recursively scans public/yaml/project/ for YAML files. Each YAML file is
 * expected to live at project/<platformId>/<slug>/<slug>.yaml — the slug
 * is the directory name, and the YAML filename must match the directory name.
 *
 * Returns all discovered projects sorted by platformId then slug. Never
 * throws: a missing or malformed YAML file is skipped (with a warning) so one
 * bad file never takes down the whole projects page or the static export.
 */
export function discoverProjects(): ProjectMeta[] {
    if (!fs.existsSync(YAML_ROOT)) return [];

    const projects: ProjectMeta[] = [];

    // Walk each platform directory (e.g. polaris/, arches/, zion/).
    for (const platformId of fs.readdirSync(YAML_ROOT)) {
        const platformDir = path.join(YAML_ROOT, platformId);
        if (!fs.statSync(platformDir).isDirectory()) continue;

        // Walk each project directory (e.g. gateway-board-validation/).
        for (const slug of fs.readdirSync(platformDir)) {
            const projectDir = path.join(platformDir, slug);
            if (!fs.statSync(projectDir).isDirectory()) continue;

            const yamlFile = path.join(projectDir, `${slug}.yaml`);
            if (!fs.existsSync(yamlFile)) continue;

            let raw: string;
            try {
                raw = fs.readFileSync(yamlFile, "utf8");
            } catch {
                // File vanished between the existsSync check and the read —
                // skip it rather than crashing the build.
                continue;
            }

            let parsed: ProjectYamlDoc | undefined;
            try {
                parsed = load(raw) as ProjectYamlDoc | undefined;
            } catch {
                console.warn(`[projects] Skipping unparseable YAML: ${path.relative(process.cwd(), yamlFile)}`);
                continue;
            }

            if (!parsed || !parsed.title || !parsed.platform || !parsed.sections) {
                console.warn(
                    `[projects] Skipping YAML missing required fields (title, platform, sections): ${path.relative(process.cwd(), yamlFile)}`
                );
                continue;
            }

            // Derive paths from the file location so the YAML doesn't need
            // to repeat them. brochure/powerpoint can be overridden in the YAML.
            const yamlPath = `project/${platformId}/${slug}/${slug}`;
            const defaultBrochure = `/brochure/project/${platformId}/${slug}/${slug}-brochure.pdf`;
            const defaultPowerpoint = `/powerpoint/project/${platformId}/${slug}/${slug}-powerpoint.pdf`;

            projects.push({
                slug,
                platformId,
                yamlPath,
                title: parsed.title,
                platform: parsed.platform,
                platformHref: parsed.platformHref ?? "/",
                accent: parsed.accent ?? "#16181a",
                summary: parsed.summary ?? parsed.description,
                description: parsed.description ?? parsed.summary,
                tags: parsed.tags ?? [],
                brochure: parsed.brochure ?? defaultBrochure,
                powerpoint: parsed.powerpoint ?? defaultPowerpoint,
            });
        }
    }

    // Sort for deterministic output.
    projects.sort((a, b) => {
        if (a.platformId !== b.platformId) return a.platformId.localeCompare(b.platformId);
        return a.slug.localeCompare(b.slug);
    });

    return projects;
}

/**
 * Groups discovered projects into platform categories for the landing page.
 * Each category carries the platform's accent color, display name, and link,
 * plus the lightweight card metadata for each project.
 */
export function groupProjectsByPlatform(): PlatformCategory[] {
    const projects = discoverProjects();
    const categoryMap = new Map<string, PlatformCategory>();

    for (const project of projects) {
        let category = categoryMap.get(project.platformId);
        if (!category) {
            category = {
                platformId: project.platformId,
                platformName: project.platform,
                platformHref: project.platformHref,
                accent: project.accent,
                projects: [],
            };
            categoryMap.set(project.platformId, category);
        }

        category.projects.push({
            slug: project.slug,
            title: project.title,
            summary: project.summary,
            tags: project.tags,
        });
    }

    return Array.from(categoryMap.values());
}

/**
 * Looks up a single project by slug. Returns undefined if not found.
 */
export function getProjectBySlug(slug: string): ProjectMeta | undefined {
    return discoverProjects().find((p) => p.slug === slug);
}