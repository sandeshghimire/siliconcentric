"use client";

import React from "react";
import { useLayoutState } from "./LayoutContext";
import { accentForId } from "@/data/products";
import { useTheme } from "@/hooks/useTheme";

export default function ProgressBar() {
    const { scrollProgress, platformId } = useLayoutState();

    // accentForId(...) (products.ts) is only the fallback used until
    // /public/themes.yaml loads or if it omits this id.
    const staticAccent = accentForId(platformId);
    const accentColor = useTheme(platformId, {
        main: staticAccent,
        accent: staticAccent,
    }).main;

    return (
        <div className="fixed top-0 left-0 w-full h-[0.125rem] z-[60] bg-transparent pointer-events-none">
            <div
                className="h-full transition-all duration-75 ease-out"
                style={{
                    width: `${scrollProgress}%`,
                    backgroundColor: accentColor,
                }}
            />
        </div>
    );
}
