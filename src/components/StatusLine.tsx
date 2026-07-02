"use client";

import React, { useEffect, useState, useRef } from "react";
import { useLayoutState } from "./LayoutContext";
import { getProductById } from "@/data/products";

function resolveImageFilename(platformId: string): string {
    if (platformId === "home") return "siliconcentric.img";
    const product = getProductById(platformId);
    return product ? `${product.id}.img` : "siliconcentric.img";
}

export default function StatusLine() {
    const {
        scrollProgress,
        platformId,
        activeStage,
        totalStages,
        isContactSubmitted,
    } = useLayoutState();
    const [displayPercent, setDisplayPercent] = useState(0);
    const animationFrameId = useRef<number | null>(null);
    // Hold the latest displayPercent in a ref so the rAF tween can read the
    // current value without capturing a stale closure.
    const latestPercent = useRef<number>(0);
    // The current announcement string. We only update it when a meaningful
    // milestone is crossed — never on every percentage tick — so screen
    // readers aren't spammed.
    const [announcement, setAnnouncement] = useState<string>("system idle");
    const lastAnnouncedRef = useRef<string>("system idle");

    // Smooth tweening using requestAnimationFrame
    useEffect(() => {
        const startValue = latestPercent.current;
        const endValue = scrollProgress;
        const duration = 250; // ms
        const startTime = performance.now();

        const updateValue = (now: number) => {
            const elapsed = now - startTime;
            const fraction = Math.min(elapsed / duration, 1);

            const easeOutQuad = (t: number) => t * (2 - t);
            const easedFraction = easeOutQuad(fraction);

            const currentVal = Math.round(
                startValue + (endValue - startValue) * easedFraction
            );
            latestPercent.current = currentVal;
            setDisplayPercent(currentVal);

            if (fraction < 1) {
                animationFrameId.current = requestAnimationFrame(updateValue);
            }
        };

        animationFrameId.current = requestAnimationFrame(updateValue);

        return () => {
            if (animationFrameId.current) {
                cancelAnimationFrame(animationFrameId.current);
            }
        };
    }, [scrollProgress]);

    const filename = resolveImageFilename(platformId);

    const isFinalSlide = totalStages > 0 && activeStage >= totalStages;
    // Use the *raw* scrollProgress (not the tweened displayPercent) to evaluate
    // the 98% gate; the tween can briefly go backwards and would oscillate the
    // final-slide message.
    const bootComplete = isFinalSlide && scrollProgress >= 98;

    let message = "";
    if (platformId === "contact") {
        message = isContactSubmitted
            ? "contact — boot complete ✓ 0 errors"
            : "waiting contact_form.input ...";
    } else if (bootComplete) {
        message = "100% — boot complete ✓ 0 errors";
    } else {
        message = `writing ${filename} … ${displayPercent}%`;
    }

    // Compute the announcement. Only change it when the active stage changes,
    // we cross the boot-complete gate, or the contact form state changes.
    useEffect(() => {
        let next: string;
        if (platformId === "contact") {
            next = isContactSubmitted ? "contact form submitted" : "contact form waiting";
        } else if (bootComplete) {
            next = "100 percent — boot complete, zero errors";
        } else {
            next = `stage ${activeStage} of ${totalStages}, writing ${filename}`;
        }
        if (next !== lastAnnouncedRef.current) {
            lastAnnouncedRef.current = next;
            setAnnouncement(next);
        }
    }, [activeStage, totalStages, platformId, isContactSubmitted, bootComplete, filename]);

    return (
        <footer
            role="status"
            aria-live="polite"
            aria-atomic="true"
            className="fixed bottom-0 left-0 right-0 z-50 border-t border-[#e8e3d8] bg-[#faf9f5]/80 backdrop-blur-md px-6 md:px-12 py-2 select-none"
        >
            <div className="max-w-[96rem] mx-auto flex items-center justify-between font-mono text-[0.625rem] text-[#6f6c66] uppercase tracking-wider">
                <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#1f1e1c] animate-pulse" />
                    <span>system_status: {message}</span>
                </div>
                <div className="hidden sm:block">
                    <span>baud_rate: 115200 bps</span>
                </div>
            </div>
            {/* The visible text is duplicated here as a screen-reader-only line so
          the announcement is always available to AT, but the visible status
          line is not itself read on every tick. */}
            <span className="sr-only">{announcement}</span>
        </footer>
    );
}
