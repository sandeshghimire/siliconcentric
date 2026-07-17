"use client";

import { useEffect, useState } from "react";
import { load as parseYaml } from "js-yaml";

// A single content section in a YAML file. Maps 1:1 onto a slide:
// name -> heading, description -> subtitle, bullets -> bullets.
export interface YamlSection {
    name: string;
    description?: string;
    bullets?: string[];
}

// The shape of every file in public/yaml/*.yaml.
export interface YamlDoc {
    title?: string;
    summary?: string;
    brochure?: string;
    powerpoint?: string;
    sections: YamlSection[];
}

// In-memory cache so a slug is only fetched + parsed once per session.
const cache = new Map<string, YamlDoc>();

/**
 * Fetches and parses a YAML file from /public/yaml/<slug>.yaml at runtime in
 * the browser. Editing the YAML and re-deploying it (no rebuild required)
 * updates the live site on the next load.
 *
 * Returns `null` until loaded; callers should render their static fallback
 * content until `doc` is available so there is no blank flash and SSR/export
 * output stays meaningful.
 */
export function useYamlContent(slug: string): { doc: YamlDoc | null; loading: boolean } {
    const [doc, setDoc] = useState<YamlDoc | null>(() => cache.get(slug) ?? null);
    const [loading, setLoading] = useState(!cache.has(slug));

    useEffect(() => {
        // Already cached (e.g. from a prior mount): the lazy initializers above
        // already hold the value, so there is nothing to fetch.
        if (cache.has(slug)) return;

        let cancelled = false;

        fetch(`/yaml/${slug}.yaml`, { cache: "no-cache" })
            .then((res) => {
                if (!res.ok) throw new Error(`Failed to load ${slug}.yaml (${res.status})`);
                return res.text();
            })
            .then((text) => {
                const parsed = parseYaml(text) as YamlDoc | undefined;
                if (!parsed || !Array.isArray(parsed.sections)) {
                    throw new Error(`Invalid YAML structure in ${slug}.yaml`);
                }
                cache.set(slug, parsed);
                if (!cancelled) {
                    setDoc(parsed);
                    setLoading(false);
                }
            })
            .catch(() => {
                // On any failure keep the static fallback content already on screen.
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [slug]);

    return { doc, loading };
}