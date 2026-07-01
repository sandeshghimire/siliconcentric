"use client";

import { useEffect, useState } from "react";
import { load as parseYaml } from "js-yaml";

// Per-id brand colors, mirrored from public/themes.yaml:
//   main   = primary brand color (headings, bullets, nav, buttons)
//   accent = secondary "pop" color (badges, secondary button, small highlights)
export interface ThemeColors {
    main: string;
    accent: string;
}

type ThemeYamlEntry = { main?: string; accent?: string };
type ThemeYamlDoc = Record<string, ThemeYamlEntry>;

const HARDCODED_FALLBACK: ThemeColors = { main: "#27374D", accent: "#9A7B4F" };

// Cached at module scope so /themes.yaml is only fetched once per session,
// no matter how many components call useTheme()/useThemeMap().
let cachedDoc: ThemeYamlDoc | null = null;
let fetchPromise: Promise<ThemeYamlDoc> | null = null;

function fetchThemeDoc(): Promise<ThemeYamlDoc> {
    if (cachedDoc) return Promise.resolve(cachedDoc);
    if (!fetchPromise) {
        fetchPromise = fetch("/themes.yaml", { cache: "no-cache" })
            .then((res) => {
                if (!res.ok) throw new Error(`Failed to load themes.yaml (${res.status})`);
                return res.text();
            })
            .then((text) => {
                const parsed = (parseYaml(text) as ThemeYamlDoc | undefined) ?? {};
                cachedDoc = parsed;
                return parsed;
            });
    }
    return fetchPromise;
}

/**
 * Looks up `id` in an already-loaded theme doc (see useThemeMap()), falling
 * back to the doc's `defaults` entry, then to `fallback`, then to a
 * hardcoded safety net. Use this (instead of calling useTheme() again) when
 * iterating a list of ids in a single render, since hooks cannot be called
 * inside a loop.
 */
export function themeColorsFromMap(
    doc: ThemeYamlDoc | null,
    id: string,
    fallback?: ThemeColors
): ThemeColors {
    const entry = doc?.[id] ?? doc?.defaults;
    if (entry?.main && entry?.accent) {
        return { main: `#${entry.main}`, accent: `#${entry.accent}` };
    }
    return fallback ?? HARDCODED_FALLBACK;
}

/**
 * Fetches and caches /public/themes.yaml once per session. Editing the file
 * on the deployed host and reloading (no rebuild needed) updates every
 * consumer. Returns `null` until loaded (or on failure), so callers should
 * keep rendering their static fallback color in the meantime.
 */
export function useThemeMap(): ThemeYamlDoc | null {
    const [doc, setDoc] = useState<ThemeYamlDoc | null>(cachedDoc);

    useEffect(() => {
        if (cachedDoc) return;
        let cancelled = false;
        fetchThemeDoc()
            .then((parsed) => {
                if (!cancelled) setDoc(parsed);
            })
            .catch(() => {
                // Keep the caller's static fallback colors on any failure.
            });
        return () => {
            cancelled = true;
        };
    }, []);

    return doc;
}

/**
 * Live brand colors for a single `id`, sourced from /public/themes.yaml (see
 * themeColorsFromMap for the fallback chain). This is the single source of
 * truth for per-product colors: editing themes.yaml is always reflected
 * here without any code change.
 */
export function useTheme(id: string, fallback?: ThemeColors): ThemeColors {
    const doc = useThemeMap();
    return themeColorsFromMap(doc, id, fallback);
}
