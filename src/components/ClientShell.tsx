"use client";

import React from "react";
import { LayoutProvider } from "./LayoutContext";
import Nav from "./Nav";
import ProgressBar from "./ProgressBar";
import StatusLine from "./StatusLine";

export default function ClientShell({ children }: { children: React.ReactNode }) {
    // No boot-terminal landing screen — the app renders straight to the
    // main page on every visit.
    return (
        <LayoutProvider>
            {/* Skip-to-content — keyboard users should not have to tab through the
          fixed top nav to reach the main content. */}
            <a
                href="#main"
                className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[200] focus:bg-white focus:text-[#1f1e1c] focus:px-4 focus:py-2 focus:border focus:border-[#1f1e1c] focus:font-mono focus:text-xs focus:uppercase focus:tracking-wider"
            >
                Skip to main content
            </a>

            <ProgressBar />
            <Nav />
            {children}
            <StatusLine />
        </LayoutProvider>
    );
}
