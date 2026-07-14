"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useLayoutState } from "./LayoutContext";
import { motion, AnimatePresence } from "framer-motion";
import { accentForId } from "@/data/products";
import { useThemeMap, themeColorsFromMap } from "@/hooks/useTheme";

interface NavItem {
    name: string;
    href: string;
    id: string;
    chipLabel?: string;
    accent: string;
}

// The site is a single Polaris-focused page: the brand link (below) covers the
// home / Polaris route. The nav row carries Projects (case studies) and Contact.
const navItems: NavItem[] = [
    { name: "Projects", href: "/projects", id: "projects", accent: "#cc785c" },
    { name: "Contact", href: "/contact", id: "contact", accent: "#16181a" },
];

export default function Nav() {
    const { platformId, activeStage } = useLayoutState();
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    // The hero (slide #1) is a full-page statement — the navbar is hidden
    // over it so nothing competes with the header + subheader. It returns
    // the moment the user scrolls into slide #2. Only the home (Polaris)
    // route is slide-based; the Contact page always shows the nav.
    const hideNav = platformId === "polaris" && activeStage <= 1;

    // Live brand colors from /public/themes.yaml, keyed by product id. Each
    // navItem's `accent` (from products.ts) is only the fallback used until
    // the fetch resolves or if themes.yaml omits that id.
    const themeMap = useThemeMap();

    // Active accent of the CURRENT page we are on. Falls back to the neutral
    // brand ink on the home / non-product pages (the SiliconCentric brand link
    // covers home).
    const staticAccent = accentForId(platformId);
    const currentAccent = themeColorsFromMap(themeMap, platformId, {
        main: staticAccent,
        accent: staticAccent,
    }).main;

    // Close the mobile menu on every route change, so navigating never leaves
    // it stuck open over the new page. platformId is derived from the URL, so
    // mirroring its change into local menu state here is a legitimate
    // external-system sync, not a cascading render.
    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setIsMenuOpen(false);
    }, [platformId]);

    return (
        <AnimatePresence>
            {!hideNav && (
                <motion.header
                    initial={{ opacity: 0, y: -16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -16 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                    className="fixed top-0 left-0 right-0 z-50 px-6 md:px-12 py-3 select-none bg-[#faf9f5]"
                >
                    <div className="max-w-[96rem] mx-auto flex items-center justify-between">
                        {/* Brand. On the home (Polaris) route, clicking the brand
                  scrolls the slide container back to slide #1 — the hero —
                  instead of performing a same-route navigation that Next.js
                  would treat as a no-op. From any other route (e.g. /contact)
                  the default Link behavior runs and navigates home, which
                  mounts the Scroller fresh at slide #1. */}
                        <Link
                            href="/"
                            aria-current={platformId === "polaris" ? "page" : undefined}
                            onClick={(e) => {
                                if (platformId !== "polaris") return;
                                e.preventDefault();
                                const container = document.querySelector(".scroll-container");
                                if (container instanceof HTMLElement) {
                                    container.scrollTo({ top: 0, behavior: "smooth" });
                                }
                                setIsMenuOpen(false);
                            }}
                            className="font-display font-semibold text-lg tracking-tight text-[#1f1e1c] flex items-center gap-2"
                        >
                            <span>SiliconCentric</span>
                            <span
                                className="w-1.5 h-1.5 rounded-full inline-block"
                                style={{ backgroundColor: currentAccent }}
                            />
                        </Link>

                        {/* Desktop navigation — full inline row, lg and up only. */}
                        <nav aria-label="Primary" className="hidden lg:flex items-center gap-2 lg:gap-6">
                            {navItems.map((item) => {
                                const isActive = platformId === item.id;
                                const itemAccent = themeColorsFromMap(themeMap, item.id, {
                                    main: item.accent,
                                    accent: item.accent,
                                }).main;

                                return (
                                    <div
                                        key={item.id}
                                        className="relative flex flex-col items-center py-1"
                                    >
                                        <Link
                                            href={item.href}
                                            aria-current={isActive ? "page" : undefined}
                                            aria-label={item.chipLabel ? `${item.name} — ${item.chipLabel}` : item.name}
                                            className={`font-display font-semibold text-[0.9375rem] transition-colors duration-200 block px-3 py-2 min-h-[2.75rem] flex items-center tracking-tight whitespace-nowrap ${item.id === "projects"
                                                    ? "text-[#cc785c] hover:text-[#b5654c]"
                                                    : "text-[#1f1e1c] hover:text-[#1f1e1c]/70"
                                                }`}
                                        >
                                            {item.name}
                                        </Link>

                                        {/* Active Link Underline */}
                                        {isActive && (
                                            <motion.div
                                                layoutId="activeUnderline"
                                                className="absolute bottom-0 left-0 right-0 h-[0.125rem]"
                                                style={{ backgroundColor: itemAccent }}
                                                transition={{ type: "spring", stiffness: 380, damping: 30 }}
                                            />
                                        )}
                                    </div>
                                );
                            })}
                        </nav>

                        {/* Mobile menu toggle — below lg only. A 44px touch target
                  hamburger that animates into an X while the panel is open. */}
                        <button
                            type="button"
                            onClick={() => setIsMenuOpen((open) => !open)}
                            aria-expanded={isMenuOpen}
                            aria-controls="mobile-nav-panel"
                            aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
                            className="lg:hidden flex flex-col items-center justify-center w-11 h-11 -mr-2 gap-[0.3125rem]"
                        >
                            <span
                                aria-hidden="true"
                                className={`block h-[0.09375rem] w-6 bg-[#1f1e1c] transition-transform duration-200 ${isMenuOpen ? "translate-y-[0.40625rem] rotate-45" : ""
                                    }`}
                            />
                            <span
                                aria-hidden="true"
                                className={`block h-[0.09375rem] w-6 bg-[#1f1e1c] transition-opacity duration-150 ${isMenuOpen ? "opacity-0" : "opacity-100"
                                    }`}
                            />
                            <span
                                aria-hidden="true"
                                className={`block h-[0.09375rem] w-6 bg-[#1f1e1c] transition-transform duration-200 ${isMenuOpen ? "-translate-y-[0.40625rem] -rotate-45" : ""
                                    }`}
                            />
                        </button>
                    </div>

                    {/* Mobile navigation panel — stacked links, only in the DOM while open. */}
                    <AnimatePresence>
                        {isMenuOpen && (
                            <motion.nav
                                id="mobile-nav-panel"
                                aria-label="Primary"
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: 0.2, ease: "easeOut" }}
                                className="lg:hidden overflow-hidden border-t border-[#e8e3d8] mt-3 -mx-6 md:-mx-12"
                            >
                                <div className="flex flex-col px-6 md:px-12 py-1">
                                    {navItems.map((item) => {
                                        const isActive = platformId === item.id;
                                        const itemAccent = themeColorsFromMap(themeMap, item.id, {
                                            main: item.accent,
                                            accent: item.accent,
                                        }).main;
                                        return (
                                            <Link
                                                key={item.id}
                                                href={item.href}
                                                aria-current={isActive ? "page" : undefined}
                                                onClick={() => setIsMenuOpen(false)}
                                                className={`font-display font-semibold text-base py-3 min-h-[2.75rem] flex items-center justify-between gap-3 border-b border-[#e8e3d8] last:border-b-0 tracking-tight transition-colors duration-200 ${item.id === "projects"
                                                        ? "text-[#cc785c]"
                                                        : isActive
                                                            ? "text-[#1f1e1c]"
                                                            : "text-[#1f1e1c]/70"
                                                    }`}
                                            >
                                                <span>{item.name}</span>
                                                {isActive && (
                                                    <span
                                                        aria-hidden="true"
                                                        className="w-1.5 h-1.5 rounded-full inline-block shrink-0"
                                                        style={{ backgroundColor: itemAccent }}
                                                    />
                                                )}
                                            </Link>
                                        );
                                    })}
                                </div>
                            </motion.nav>
                        )}
                    </AnimatePresence>
                </motion.header>
            )}
        </AnimatePresence>
    );
}
