"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { usePathname } from "next/navigation";

interface LayoutContextType {
    activeStage: number; // 1-based slide index of the slide currently in view
    setActiveStage: (stage: number) => void;
    totalStages: number; // number of slides on the current page
    setTotalStages: (total: number) => void;
    scrollProgress: number; // 0 to 100
    setScrollProgress: (progress: number) => void;
    platformId: string; // "polaris" (the "/" home page) or "contact"
    isContactSubmitted: boolean;
    setIsContactSubmitted: (val: boolean) => void;
}

const LayoutContext = createContext<LayoutContextType | undefined>(undefined);

// Map the URL pathname to the platformId that every consumer reads. The site
// is a single Polaris-focused page: the root "/" route renders Polaris, so it
// maps onto the "polaris" id (used for theming and the status line).
function platformIdForPathname(pathname: string): string {
    const p = pathname.replace(/^\/+/, "").replace(/\/+$/, "");
    if (p === "") return "polaris";
    return p;
}

export function LayoutProvider({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const [activeStage, setActiveStage] = useState(1);
    const [totalStages, setTotalStages] = useState(1);
    const [scrollProgress, setScrollProgress] = useState(0);
    const [isContactSubmitted, setIsContactSubmitted] = useState(false);

    // platformId is a pure derivation from pathname; no effect needed.
    const platformId = platformIdForPathname(pathname);

    // Reset scroll/contact state when the route changes. This is a legitimate
    // external-system sync (the URL is the source of truth, and we have to
    // mirror the change into local React state), so the set-state-in-effect
    // rule doesn't apply here.
    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setActiveStage(1);
        setScrollProgress(0);
        setIsContactSubmitted(false);
    }, [pathname]);

    return (
        <LayoutContext.Provider
            value={{
                activeStage,
                setActiveStage,
                totalStages,
                setTotalStages,
                scrollProgress,
                setScrollProgress,
                platformId,
                isContactSubmitted,
                setIsContactSubmitted,
            }}
        >
            {children}
        </LayoutContext.Provider>
    );
}

export function useLayoutState() {
    const context = useContext(LayoutContext);
    if (!context) {
        throw new Error("useLayoutState must be used within a LayoutProvider");
    }
    return context;
}
