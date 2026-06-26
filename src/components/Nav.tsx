"use client";

import React from "react";
import Link from "next/link";
import { useLayoutState } from "./LayoutContext";
import { motion } from "framer-motion";
import { products, accentForId } from "@/data/products";

interface NavItem {
    name: string;
    href: string;
    id: string;
    chipLabel?: string;
    accent: string;
}

const navItems: NavItem[] = [
    ...products.map((p) => ({
        name: p.name,
        href: `/${p.id}`,
        id: p.id,
        chipLabel: p.name,
        accent: p.accent,
    })),
    { name: "Contact", href: "/contact", id: "contact", accent: "#16181a" },
];

export default function Nav() {
    const { platformId } = useLayoutState();

    // Active accent of the CURRENT page we are on. Falls back to the neutral
    // brand ink on the home / non-product pages (the SiliconCentric brand link
    // covers home).
    const currentAccent = accentForId(platformId);

    return (
        <header className="fixed top-0 left-0 right-0 z-50 border-b border-[#e8e3d8] bg-[#faf9f5]/80 backdrop-blur-md px-6 md:px-12 py-3 select-none">
            <div className="max-w-[1536px] mx-auto flex items-center justify-between">
                {/* Brand */}
                <Link
                    href="/"
                    aria-current={platformId === "home" ? "page" : undefined}
                    className="font-display font-semibold text-lg tracking-tight text-[#1f1e1c] flex items-center gap-2"
                >
                    <span>SiliconCentric</span>
                    <span
                        className="w-1.5 h-1.5 rounded-full inline-block"
                        style={{ backgroundColor: currentAccent }}
                    />
                </Link>

                {/* Navigation Items */}
                <nav aria-label="Primary" className="flex items-center gap-2 lg:gap-6">
                    {navItems.map((item) => {
                        const isActive = platformId === item.id;

                        return (
                            <div
                                key={item.id}
                                className="relative flex flex-col items-center py-1"
                            >
                                <Link
                                    href={item.href}
                                    aria-current={isActive ? "page" : undefined}
                                    aria-label={item.chipLabel ? `${item.name} — ${item.chipLabel}` : item.name}
                                    className="font-display font-medium text-[15px] transition-colors duration-200 block text-[#1f1e1c] hover:text-[#1f1e1c]/70 px-3 py-2 min-h-[44px] flex items-center tracking-tight whitespace-nowrap"
                                >
                                    {item.name}
                                </Link>

                                {/* Active Link Underline */}
                                {isActive && (
                                    <motion.div
                                        layoutId="activeUnderline"
                                        className="absolute bottom-0 left-0 right-0 h-[2px]"
                                        style={{ backgroundColor: item.accent }}
                                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                                    />
                                )}
                            </div>
                        );
                    })}
                </nav>
            </div>
        </header>
    );
}
