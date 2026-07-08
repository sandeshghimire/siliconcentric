"use client";

import React from "react";

/**
 * ProductDiagram — the animated SVG that fills one column of the 50/50 slide
 * layout. SiliconCentric's product (Polaris) is ONE connected stack, so this
 * renders a single architecture diagram — TARGET BOARD (Hardware → OS → HAL →
 * Client) bridged by gRPC to the LINUX HOST (Server + Records Store, Dashboard),
 * with the PySDK reaching in from below — and highlights the block the current
 * slide is about. The full diagram (every block, every flow) is always drawn;
 * only the highlight changes per slide, so the page tells one coherent story
 * instead of cycling through unrelated scenes.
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
 * call site. Any transform-animated element sets `transform-box: fill-box`
 * via its `.diag-*` class so the origin resolves against its own bbox. The
 * global prefers-reduced-motion guard in globals.css neutralizes all of it.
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
    pysdk: { x: 280, y: 430, w: 80, h: 36, cy: 448, label: "PySDK" },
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
    { id: "pysdk-server", kind: "path", d: "M320 430 C 320 360 475 360 475 222" },
    { id: "pysdk-client", kind: "path", d: "M320 430 C 300 340 280 270 270 184", dashed: true },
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

export const ProductDiagram: React.FC<ProductDiagramProps> = ({ accent, focus }) => {
    const blockState = (key: DiagramFocus): BlockState => {
        if (focus === "overview") return "lit";
        return focus === key ? "active" : "dim";
    };
    const edgeActive = (id: string): boolean =>
        focus === "overview" || EDGE_FOCUS[id].includes(focus);

    return (
        <div className="w-full h-full flex items-center justify-center p-2 lg:p-4">
            <div className="w-full max-w-[40rem] aspect-[4/3] relative">
                <svg
                    viewBox="0 0 640 480"
                    className="w-full h-full"
                    role="img"
                    aria-hidden="true"
                    fill="none"
                    fontFamily="var(--font-mono)"
                >
                    {/* Zone containers — dashed, transparent, labeled. */}
                    <rect x="40" y="58" width="250" height="362" rx="14" stroke={STRUCT} strokeWidth="1.2" strokeDasharray="5 5" />
                    <text x="165" y="76" fontSize="10" fill={MUTED} textAnchor="middle" letterSpacing="2">TARGET BOARD</text>
                    <rect x="350" y="58" width="250" height="282" rx="14" stroke={STRUCT} strokeWidth="1.2" strokeDasharray="5 5" />
                    <text x="475" y="76" fontSize="10" fill={MUTED} textAnchor="middle" letterSpacing="2">LINUX HOST</text>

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

/* ── A single block. Three visual states:
   - active: the slide's focus block — accent border, white fill, accent halo,
     a pulsing accent dot, full opacity.
   - lit: overview — thin accent border, white fill, static accent dot, full
     opacity, no pulse.
   - dim: not the focus — hairline border, tinted fill, muted label, the whole
     group at 0.5 opacity. ─────────────────────────────────────────────── */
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
                <rect x={b.x - 4} y={b.y - 4} width={b.w + 8} height={b.h + 8} rx={12} fill={accent} opacity={0.1} />
            )}
            <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={10} fill={fill} stroke={stroke} strokeWidth={sw} />
            {(active || state === "lit") && (
                <circle cx={b.x + 14} cy={b.cy} r={4} fill={accent} className={active ? "diag-pulse" : undefined} />
            )}

            {/* Records Store gets a label + a blinking append-only cell row
                + a sub, in place of the standard sub line. */}
            {b.label === "RECORDS STORE" ? (
                <>
                    <text x={b.x + 28} y={b.cy - 6} fontSize={13} fontWeight={600} fill={labelFill}>{b.label}</text>
                    <g>
                        {Array.from({ length: 8 }).map((_, i) => (
                            <rect
                                key={i}
                                x={b.x + 18 + i * 22}
                                y={b.cy + 6}
                                width="14"
                                height="8"
                                rx="2"
                                fill={accent}
                                className="diag-blink"
                                style={{ animationDelay: `${i * 0.16}s` }}
                            />
                        ))}
                    </g>
                    <text x={b.x + 28} y={b.cy + 26} fontSize={9} fill={MUTED}>{b.sub}</text>
                </>
            ) : b.label === "PySDK" ? (
                <text x={b.x + b.w / 2} y={b.cy + 4} fontSize={13} fontWeight={600} fill={labelFill} textAnchor="middle">{b.label}</text>
            ) : (
                <>
                    <text x={b.x + 28} y={b.cy - 1} fontSize={13} fontWeight={600} fill={labelFill}>{b.label}</text>
                    {b.sub && <text x={b.x + 28} y={b.cy + 13} fontSize={10} fill={MUTED}>{b.sub}</text>}
                </>
            )}
        </g>
    );
}

/* ── A single connection. When active (or overview), it strokes in the accent
   with the `diag-flow` keyframe so dashes travel along the link — the "story"
   flow. Otherwise it is a faint static hairline; the direct pysdk→client path
   stays dashed to mark it as the optional quick-check route. ─────────────── */
function Edge({ edge, active, accent }: { edge: EdgeDef; active: boolean; accent: string }) {
    const stroke = active ? accent : STRUCT;
    const animated = active;
    const baseDash = edge.dashed ? "4 4" : undefined;
    const shared = {
        stroke,
        strokeWidth: 2,
        fill: "none" as const,
        opacity: active ? 1 : 0.5,
        className: animated ? "diag-flow" : undefined,
        strokeDasharray: animated ? undefined : baseDash,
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