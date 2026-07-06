"use client";

import React from "react";

// The subtle ambient background shared by every slide: a faint hairline
// grid that drifts one cell + a warm radial glow that breathes. Both
// layers are aria-hidden, pointer-events-none, and compositor-friendly
// (transform/opacity). The classes/keyframes live in globals.css
// (.slide-grid / .slide-glow) and the global reduced-motion block
// neutralizes them, so this component needs no JS motion gating.
//
// Ported from the soccentric platform site so both sites share the same
// slide atmosphere. The parent slide must be `position: relative` (and
// `overflow-hidden` to contain the scaled glow + the oversized grid)
// and should give its foreground content a stacking context above these
// layers (e.g. `relative z-10`).
export default function SlideBackground() {
    return (
        <>
            <div aria-hidden="true" className="slide-grid pointer-events-none" />
            <div aria-hidden="true" className="slide-glow pointer-events-none" />
        </>
    );
}