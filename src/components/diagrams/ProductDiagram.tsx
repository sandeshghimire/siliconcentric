"use client";

import React from "react";

/**
 * ProductDiagram — the animated SVG that fills one column of the 50/50 slide
 * layout. SiliconCentric's product (Polaris) is ONE connected stack, so this
 * renders a single architecture diagram — a TARGET BOARD (PCB) carrying
 * Hardware → OS → HAL → Client, bridged by gRPC to a LINUX HOST (a workstation
 * PC) holding Server + Records Store + Dashboard, with the PySDK (a Mac-style
 * laptop) reaching in from below — and highlights the block the current slide
 * is about. The full diagram (every block, every flow) is always drawn; only
 * the highlight changes per slide, so the page tells one coherent story.
 *
 * Device character: the board zone is a PCB-green substrate with copper
 * tracework, vias, and an SOIC chip; the host zone is a gray workstation case
 * with a vent grille and drive bay; the PySDK is drawn as a laptop (lid + base
 * + notch) with the three desktop OSes it runs on as chips below.
 *
 * Status color semantics: GREEN = working/online, RED = fault. Zone power
 * LEDs and the per-block "working" dots are green; the HARDWARE (DUT) block
 * carries a red fault marker — faults are injected into the device under test,
 * which is the whole point of IV&V. The brand accent (blue) marks the current
 * slide's focus (border + halo + animated flows) and is distinct from status.
 *
 * Slide → focus mapping lives in `focusForSection` below (driven by the slide
 * `name` from public/yaml/polaris.yaml). Non-component slides theme to a
 * relevant block: Test Modes / Test Types / Compliance → Records Store,
 * Platform Integration / Reference Platforms → Hardware, everything else →
 * overview (all blocks lit, no single highlight).
 *
 * CRITICAL animation rule (inherited from the reference): the diagram body is
 * plain static SVG + the `diag-*` CSS keyframes defined in globals.css. There
 * is NO framer-motion inside — only the crossfade in the motion.div at the
 * call site. The global prefers-reduced-motion guard in globals.css
 * neutralizes all of it.
 */

export type DiagramFocus =
    | "overview"
    | "hardware"
    | "os"
    | "hal"
    | "client"
    | "server"
    | "dashboard"
    | "pysdk"
    | "records";

const FOCUS_BY_NAME: Record<string, DiagramFocus> = {
    architecture: "overview",
    "polaris os": "os",
    "polaris hal": "hal",
    "polaris client": "client",
    "polaris server": "server",
    "polaris dashboard": "dashboard",
    "polaris pysdk": "pysdk",
    "test modes": "records",
    "test types": "records",
    "platform integration": "hardware",
    "reference platforms": "hardware",
    compliance: "records",
};

/** Map a slide's `name` (from public/yaml/polaris.yaml) to a diagram focus. */
export function focusForSection(name: string): DiagramFocus {
    return FOCUS_BY_NAME[name.trim().toLowerCase()] ?? "overview";
}

interface ProductDiagramProps {
    accent: string;
    focus: DiagramFocus;
}

const STRUCT = "#d9d4c7"; // hairline structure stroke / dimmed border
const INK = "#1f1e1c";
const MUTED = "#9c988d";
const SURFACE = "#ffffff";
const TINT = "#faf9f5";

// Device substrates — flat, light.
const PCB = "#e8ede4"; // pale PCB-green board substrate
const PCB_BORDER = "#d2dac9";
const COPPER = "#b08d57"; // traces / pads / vias
const CHIP = "#16241b"; // SOIC body
const CASE = "#e7e9ec"; // workstation case gray
const CASE_BORDER = "#c4c7cc";

// Status semantics — green = working, red = fault.
const WORKING = "#16a34a";
const FAULT = "#dc2626";

// ── Block geometry. Board column on the left (stacked bottom→top: Hardware,
//    OS, HAL, Client), host column on the right (Dashboard, Server, Records),
//    PySDK centered below reaching up into both. ──────────────────────────
interface BlockDef {
    x: number;
    y: number;
    w: number;
    h: number;
    cy: number;
    label: string;
    sub?: string;
}

const BLOCKS: Record<Exclude<DiagramFocus, "overview">, BlockDef> = {
    dashboard: { x: 370, y: 88, w: 210, h: 54, cy: 115, label: "DASHBOARD", sub: "operator console" },
    server: { x: 370, y: 168, w: 210, h: 54, cy: 195, label: "SERVER", sub: "orchestration" },
    records: { x: 370, y: 248, w: 210, h: 70, cy: 283, label: "RECORDS STORE", sub: "append-only" },
    client: { x: 60, y: 130, w: 210, h: 54, cy: 157, label: "CLIENT", sub: "on the DUT" },
    hal: { x: 60, y: 200, w: 210, h: 54, cy: 227, label: "HAL", sub: "per platform" },
    os: { x: 60, y: 270, w: 210, h: 54, cy: 297, label: "OS", sub: "Yocto · A/B" },
    hardware: { x: 60, y: 340, w: 210, h: 54, cy: 367, label: "HARDWARE", sub: "the DUT" },
    pysdk: { x: 210, y: 410, w: 220, h: 120, cy: 470, label: "PySDK" },
};

// ── Edges. Each edge lists the focuses that animate it (the block's story).
//    `overview` animates every edge gently. The pysdk→client direct path is
//    drawn dashed at all times to read as the optional/quick-check path. ──
type EdgeDef =
    | { id: string; kind: "line"; x1: number; y1: number; x2: number; y2: number; label?: string; lx?: number; ly?: number; dashed?: boolean }
    | { id: string; kind: "path"; d: string; label?: string; lx?: number; ly?: number; dashed?: boolean };

const EDGES: EdgeDef[] = [
    { id: "hw-os", kind: "line", x1: 165, y1: 324, x2: 165, y2: 340 },
    { id: "os-hal", kind: "line", x1: 165, y1: 254, x2: 165, y2: 270 },
    { id: "hal-client", kind: "line", x1: 165, y1: 184, x2: 165, y2: 200, label: "HAL API", lx: 173, ly: 196 },
    { id: "client-server", kind: "path", d: "M270 157 C 312 157 332 195 370 195", label: "gRPC", lx: 296, ly: 168 },
    { id: "server-dashboard", kind: "line", x1: 475, y1: 142, x2: 475, y2: 168, label: "GraphQL", lx: 483, ly: 158 },
    { id: "server-records", kind: "line", x1: 475, y1: 222, x2: 475, y2: 248, label: "write", lx: 483, ly: 238 },
    { id: "pysdk-server", kind: "path", d: "M320 404 C 320 330 475 330 475 222" },
    { id: "pysdk-client", kind: "path", d: "M320 404 C 300 322 280 252 270 184", dashed: true },
];

const EDGE_FOCUS: Record<string, DiagramFocus[]> = {
    "hw-os": ["hardware", "os", "hal"],
    "os-hal": ["os", "hal"],
    "hal-client": ["hal", "client"],
    "client-server": ["client", "server"],
    "server-dashboard": ["server", "dashboard"],
    "server-records": ["server", "records"],
    "pysdk-server": ["pysdk", "server"],
    "pysdk-client": ["pysdk", "client"],
};

type BlockState = "active" | "lit" | "dim";
type ZoneKind = "pcb" | "workstation";

const ZONES: { x: number; y: number; w: number; h: number; label: string; kind: ZoneKind; fill: string; border: string }[] = [
    { x: 40, y: 58, w: 250, h: 342, label: "TARGET BOARD", kind: "pcb", fill: PCB, border: PCB_BORDER },
    { x: 350, y: 58, w: 250, h: 282, label: "LINUX HOST", kind: "workstation", fill: CASE, border: CASE_BORDER },
];

// PySDK ships on all three desktop OSes — shown as chips below the laptop.
const PYSDK_CHIPS = ["macOS", "Windows", "Linux"];

export const ProductDiagram: React.FC<ProductDiagramProps> = ({ accent, focus }) => {
    const blockState = (key: DiagramFocus): BlockState => {
        if (focus === "overview") return "lit";
        return focus === key ? "active" : "dim";
    };
    const edgeActive = (id: string): boolean =>
        focus === "overview" || EDGE_FOCUS[id].includes(focus);

    return (
        <div className="w-full h-full flex items-center justify-center p-2 lg:p-4">
            <div className="w-full max-w-[40rem] aspect-[8/7] relative">
                <svg
                    viewBox="0 0 640 560"
                    className="w-full h-full"
                    role="img"
                    aria-hidden="true"
                    fill="none"
                    fontFamily="var(--font-mono)"
                >
                    {/* Zone containers — pronounced device character: a PCB
                        board and a workstation case, each with a flat centered
                        header (green working dot + label). */}
                    {ZONES.map((z) => (
                        <Zone key={z.label} {...z} accent={accent} />
                    ))}

                    {/* Edges first so blocks paint over their endpoints. */}
                    {EDGES.map((e) => (
                        <Edge key={e.id} edge={e} active={edgeActive(e.id)} accent={accent} />
                    ))}

                    {/* Blocks. */}
                    {(Object.keys(BLOCKS) as Array<keyof typeof BLOCKS>).map((key) => (
                        <Block key={key} b={BLOCKS[key]} state={blockState(key)} accent={accent} />
                    ))}
                </svg>
            </div>
        </div>
    );
};

/* ── A zone container with a flat centered header (green working dot + label)
   over a device-substrate fill. ────────────────────────────────────────── */
function Zone({ x, y, w, h, label, kind, fill, border }: { x: number; y: number; w: number; h: number; label: string; kind: ZoneKind; fill: string; border: string; accent: string }) {
    // Flat header: no dark bar — just a centered green working dot above a
    // centered label. Both substrates are light, so dark labels read on either.
    const labelFill = INK;
    return (
        <g>
            <rect x={x} y={y} width={w} height={h} rx={4} fill={fill} />
            {kind === "pcb" ? <PcbDetail x={x} y={y} w={w} h={h} /> : <WorkstationDetail x={x} y={y} w={w} h={h} />}
            <rect x={x} y={y} width={w} height={h} rx={4} fill="none" stroke={border} strokeWidth={1.4} />
            <circle cx={x + w / 2} cy={y + 10} r={3} fill={WORKING} className="diag-blink" />
            <text x={x + w / 2} y={y + 23} fontSize={11} fontWeight={700} fill={labelFill} textAnchor="middle" letterSpacing="2">{label}</text>
        </g>
    );
}

/* ── PCB tracework on the green board substrate: copper bus traces in the
   side margins, an SOIC chip in the top band with a trace routing to the
   first component, and vias on the buses. Reads as a real PCB. ─────────── */
function PcbDetail({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
    return (
        <g stroke={COPPER} strokeWidth={1.2} fill="none" opacity={0.8}>
            <path d={`M${x + 10} ${y + 44} V${y + h - 14}`} className="diag-flow" style={{ animationDuration: "3.6s" }} />
            <path d={`M${x + w - 10} ${y + 44} V${y + h - 14}`} className="diag-flow" style={{ animationDuration: "3.6s", animationDelay: "1.4s" }} />
            <rect x={x + 72} y={y + 46} width={30} height={16} rx={1} fill={CHIP} stroke={COPPER} strokeWidth={1} />
            <path d={`M${x + 72} ${y + 50} h-4 M${x + 72} ${y + 58} h-4 M${x + 102} ${y + 50} h4 M${x + 102} ${y + 58} h4`} />
            <path d={`M${x + 87} ${y + 62} V${y + 72} H${x + 165}`} className="diag-flow" style={{ animationDuration: "2.4s", animationDelay: "0.6s" }} opacity={0.6} />
            <circle cx={x + 10} cy={y + 74} r={2.2} fill={COPPER} stroke="none" />
            <circle cx={x + 10} cy={y + 210} r={2.2} fill={COPPER} stroke="none" />
            <circle cx={x + w - 10} cy={y + 130} r={2.2} fill={COPPER} stroke="none" />
            <circle cx={x + w - 10} cy={y + 270} r={2.2} fill={COPPER} stroke="none" />
        </g>
    );
}

/* ── Workstation case detail: a vent grille up the left margin, drive-bay
   lines on the right margin, and a power button with a green LED at the
   bottom-left. Reads as a desktop workstation tower. ───────────────────── */
function WorkstationDetail({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
    const vents = Array.from({ length: 9 }, (_, i) => y + 96 + i * 22);
    return (
        <g stroke={CASE_BORDER} strokeWidth={1.2} fill="none" opacity={0.7}>
            {vents.map((sy, i) => (
                <line key={i} x1={x + 4} y1={sy} x2={x + 16} y2={sy} />
            ))}
            <line x1={x + w - 14} y1={y + 96} x2={x + w - 14} y2={y + 252} />
            <line x1={x + w - 8} y1={y + 96} x2={x + w - 8} y2={y + 252} />
            <circle cx={x + 10} cy={y + h - 12} r={3.5} stroke={CASE_BORDER} />
            <circle cx={x + 10} cy={y + h - 12} r={1.6} fill={WORKING} stroke="none" className="diag-blink" />
        </g>
    );
}

/* ── A single block. Three visual states:
   - active: the slide's focus block — accent border, white fill, accent halo,
     a pulsing GREEN working dot, full opacity.
   - lit: overview — thin accent border, white fill, static GREEN working dot,
     full opacity, no pulse.
   - dim: not the focus — hairline border, tinted fill, muted label, the whole
     group at 0.5 opacity, no working dot.
   The HARDWARE (DUT) block always carries a RED fault marker — faults are
   injected into the device under test. ─────────────────────────────────── */
function Block({ b, state, accent }: { b: BlockDef; state: BlockState; accent: string }) {
    const active = state === "active";
    const dim = state === "dim";
    const stroke = active ? accent : dim ? STRUCT : accent;
    const sw = active ? 2.5 : dim ? 1.3 : 1.4;
    const fill = dim ? TINT : SURFACE;
    const labelFill = dim ? MUTED : INK;

    return (
        <g opacity={dim ? 0.5 : 1}>
            {active && (
                <rect x={b.x - 6} y={b.y - 6} width={b.w + 12} height={b.h + 12} rx={5} fill={accent} className="diag-halo" />
            )}
            {b.label !== "PySDK" && (
                <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={3} fill={fill} stroke={stroke} strokeWidth={sw} />
            )}
            {(active || state === "lit") && b.label !== "PySDK" && (
                <circle
                    cx={b.x + 14}
                    cy={b.cy}
                    r={4.5}
                    fill={WORKING}
                    className="diag-pulse"
                    style={active ? undefined : { animationDuration: "3.4s", animationDelay: `${(b.cy % 5) * 0.5}s` }}
                />
            )}
            {/* Red fault marker on the DUT — the IV&V story in one dot. */}
            {b.label === "HARDWARE" && (
                <circle cx={b.x + b.w - 14} cy={b.cy} r={4} fill={FAULT} className="diag-blink" />
            )}

            {/* Records Store gets a label + a blinking append-only cell row
                (green = healthy writes) + a sub, in place of the sub line. */}
            {b.label === "RECORDS STORE" ? (
                <>
                    <text x={b.x + b.w / 2} y={b.cy - 16} fontSize={13} fontWeight={600} fill={labelFill} textAnchor="middle" dominantBaseline="middle">{b.label}</text>
                    <g>
                        {Array.from({ length: 8 }).map((_, i) => (
                            <rect
                                key={i}
                                x={b.x + 21 + i * 22}
                                y={b.cy + 6}
                                width="14"
                                height="8"
                                rx="2"
                                fill={WORKING}
                                className="diag-write"
                                style={{ animationDelay: `${i * 0.22}s` }}
                            />
                        ))}
                    </g>
                    <text x={b.x + b.w / 2} y={b.cy + 28} fontSize={9} fill={MUTED} textAnchor="middle" dominantBaseline="middle">{b.sub}</text>
                </>
            ) : b.label === "PySDK" ? (
                <PySdkLaptop x={b.x} y={b.y} w={b.w} state={state} accent={accent} />
            ) : (
                <>
                    <text x={b.x + b.w / 2} y={b.cy - 7} fontSize={13} fontWeight={600} fill={labelFill} textAnchor="middle" dominantBaseline="middle">{b.label}</text>
                    {b.sub && <text x={b.x + b.w / 2} y={b.cy + 9} fontSize={10} fill={MUTED} textAnchor="middle" dominantBaseline="middle">{b.sub}</text>}
                </>
            )}
        </g>
    );
}

/* ── PySDK drawn as a Mac-style laptop: a thin rounded lid (screen) with a
   subtle notch, a shallow base, and the three desktop OSes it runs on as a
   chip row below. State drives stroke/fill like a block; the active halo
   comes from the parent Block. ────────────────────────────────────────── */
function PySdkLaptop({ x, y, w, state, accent }: { x: number; y: number; w: number; state: BlockState; accent: string }) {
    const active = state === "active";
    const dim = state === "dim";
    const stroke = active ? accent : dim ? STRUCT : accent;
    const sw = active ? 2.5 : dim ? 1.3 : 1.4;
    const fill = dim ? TINT : SURFACE;
    const labelFill = dim ? MUTED : INK;
    const cx = x + w / 2;
    // A real laptop silhouette: a wide shallow base (the body) under a tall
    // lid (the screen). The screen carries the "PySDK" label and the three
    // desktop OSes it runs on as a row of tiles on the display.
    const lidW = 200;
    const lidH = 116;
    const lidX = cx - lidW / 2;
    const lidY = y - 6;
    const baseW = 220;
    const baseH = 10;
    const baseX = cx - baseW / 2;
    const baseY = lidY + lidH;
    // Unique clip id per instance — the diagram renders once per slide, so a
    // hard-coded id would collide across the 17 SVGs in the document.
    const clipId = `pysdk-screen-${React.useId().replace(/:/g, "")}`;
    return (
        <>
            <defs>
                <clipPath id={clipId}>
                    <rect x={lidX} y={lidY} width={lidW} height={lidH} rx={2} />
                </clipPath>
            </defs>
            {/* base — wider than the lid, the laptop body */}
            <rect x={baseX} y={baseY} width={baseW} height={baseH} rx={2} fill={fill} stroke={stroke} strokeWidth={sw} />
            {/* lid — the screen */}
            <rect x={lidX} y={lidY} width={lidW} height={lidH} rx={2} fill={fill} stroke={stroke} strokeWidth={sw} />
            {/* screen content, clipped to the lid */}
            <g clipPath={`url(#${clipId})`}>
                {/* a faint accent scan traveling across the display */}
                <rect
                    x={lidX + 4}
                    y={lidY + 6}
                    width={3}
                    height={lidH - 12}
                    fill={accent}
                    opacity={dim ? 0.12 : 0.3}
                    className="diag-signal"
                    style={{ "--diag-travel": `${lidW - 11}px` } as React.CSSProperties}
                />
            </g>
            {/* camera notch */}
            <rect x={cx - 12} y={lidY} width={24} height={6} fill={INK} opacity={0.8} />
            <text x={cx} y={lidY + 38} fontSize={16} fontWeight={700} fill={labelFill} textAnchor="middle" dominantBaseline="middle">PySDK</text>
            {/* the three desktop OSes as tiles on the screen */}
            <PlatformChips cy={lidY + 64} panelX={x} panelW={w} state={state} accent={accent} />
        </>
    );
}

/* ── The three desktop OSes PySDK runs on, as small chips in a row. They
   follow the block's state: accent-bordered when active/lit, faint when dim. */
function PlatformChips({ cy, panelX, panelW, state, accent }: { cy: number; panelX: number; panelW: number; state: BlockState; accent: string }) {
    const active = state === "active";
    const dim = state === "dim";
    const chipW = 56;
    const gap = 6;
    const total = PYSDK_CHIPS.length * chipW + (PYSDK_CHIPS.length - 1) * gap;
    const startX = panelX + (panelW - total) / 2;
    const cStroke = active ? accent : dim ? STRUCT : accent;
    const cFill = dim ? TINT : SURFACE;
    const cText = dim ? MUTED : INK;
    return (
        <g>
            {PYSDK_CHIPS.map((c, i) => {
                const cx = startX + i * (chipW + gap);
                return (
                    <g key={c}>
                        <rect x={cx} y={cy + 6} width={chipW} height={18} rx={2} fill={cFill} stroke={cStroke} strokeWidth={active ? 1.5 : 1.1} />
                        <text x={cx + chipW / 2} y={cy + 15} fontSize={10} fill={cText} textAnchor="middle" dominantBaseline="middle">{c}</text>
                    </g>
                );
            })}
        </g>
    );
}

/* ── A single connection. When active (or overview), it strokes in the accent
   with the `diag-flow` keyframe so dashes travel along the link — the "story"
   flow. Otherwise it is a faint static hairline; the direct pysdk→client path
   stays dashed to mark it as the optional quick-check route. ─────────────── */
function Edge({ edge, active, accent }: { edge: EdgeDef; active: boolean; accent: string }) {
    const stroke = active ? accent : STRUCT;
    // Every link flows — the active (story) link bright and fast, the rest a
    // slow ambient trickle so the whole stack reads as connected and live.
    const shared = {
        stroke,
        strokeWidth: active ? 2 : 1.5,
        fill: "none" as const,
        opacity: active ? 1 : 0.4,
        className: "diag-flow",
        strokeDasharray: edge.dashed ? "6 6" : undefined,
        style: active ? undefined : { animationDuration: "3s" },
    };

    return (
        <g>
            {edge.kind === "line" ? (
                <line x1={edge.x1} y1={edge.y1} x2={edge.x2} y2={edge.y2} {...shared} />
            ) : (
                <path d={edge.d} {...shared} />
            )}
            {edge.label && (
                <text x={edge.lx} y={edge.ly} fontSize={9} fill={active ? accent : MUTED} letterSpacing="1">{edge.label}</text>
            )}
        </g>
    );
}