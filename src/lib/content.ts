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

// A single content section in a YAML file. Maps 1:1 onto a slide:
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

/**
 * Loads and parses public/yaml/<slug>.yaml at build time. Throws if the file
 * is missing or malformed — a content error should fail the build loudly
 * rather than ship an empty page.
 */
export function loadContent(slug: string): ContentDoc {
    const file = path.join(process.cwd(), "public", "yaml", `${slug}.yaml`);
    const raw = fs.readFileSync(file, "utf8");
    const parsed = load(raw) as ContentDoc | undefined;

    if (!parsed || !Array.isArray(parsed.sections) || parsed.sections.length === 0) {
        throw new Error(`Invalid or empty YAML content in ${slug}.yaml`);
    }

    return parsed;
}
