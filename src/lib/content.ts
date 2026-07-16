// Build-time content loader. Reads the YAML files in public/yaml/ from disk
// during the static export (`output: 'export'`), so every slide's copy is
// baked into the exported HTML — full SSR content, good SEO, and a single
// source of truth (the YAML) with no duplicated TypeScript fallback.
//
// This module is server-only: it touches the filesystem and must only be
// imported from server components (the route page.tsx files). The parsed
// sections are then handed as plain props to the client <Scroller>.
import fs from "node:fs";
import path from "node:path";
import { load } from "js-yaml";

// A single content section. Maps 1:1 onto a slide:
// name -> heading, description -> subtitle, bullets -> bullets.
export interface ContentSection {
    name: string;
    description?: string;
    bullets?: string[];
}

// The shape of every file in public/yaml/*.yaml.
export interface ContentDoc {
    title?: string;
    brochure?: string;
    powerpoint?: string;
    sections: ContentSection[];
}

// Returned when a YAML file is missing or unreadable so the build never
// crashes — the page renders a single placeholder slide instead of going
// dark. Kept as a shared constant so every fallback renders identically.
const MISSING_SECTION: ContentSection = {
    name: "Content unavailable",
    description:
        "This page's content file could not be loaded. The site stays up; copy will appear here once the YAML is restored.",
};

export const MISSING_CONTENT_DOC: ContentDoc = {
    sections: [MISSING_SECTION],
};

function isContentDoc(value: unknown): value is ContentDoc {
    return (
        !!value &&
        typeof value === "object" &&
        Array.isArray((value as ContentDoc).sections)
    );
}

/**
 * Loads and parses public/yaml/<slug>.yaml at build time. Never throws: a
 * missing or malformed file degrades to a placeholder doc so the static
 * export still succeeds and the page renders instead of crashing the app.
 */
export function loadContent(slug: string): ContentDoc {
    const file = path.join(process.cwd(), "public", "yaml", `${slug}.yaml`);

    let raw: string;
    try {
        raw = fs.readFileSync(file, "utf8");
    } catch {
        return { ...MISSING_CONTENT_DOC };
    }

    let parsed: unknown;
    try {
        parsed = load(raw);
    } catch {
        return { ...MISSING_CONTENT_DOC };
    }

    if (!isContentDoc(parsed) || parsed.sections.length === 0) {
        return { ...MISSING_CONTENT_DOC };
    }

    return parsed;
}
