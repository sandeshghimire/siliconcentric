"use client";

import React from "react";

/**
 * ProductDiagram — the animated SVG that fills one column of the 50/50 slide
 * layout. SiliconCentric's product (Polaris) is not a silicon platform with a
 * boot chain, so instead of per-stage boot diagrams this
 * cycles through a small set of domain-appropriate "scenes" (the connected
 * stack, a layered stack, the append-only records store, an oscilloscope with
 * fault injection, a bus grid, a sensor array, a server-to-boards network, and
 * a pipeline) chosen by the slide index and tinted by the product accent.
 *
 * CRITICAL animation rule (inherited from the reference): the scene bodies are
 * plain static SVG + the `diag-*` CSS keyframes defined in globals.css. There
 * is NO framer-motion inside a scene — only the crossfade in <DiagramSwap> at
 * the call site. Any transform-animated element sets `transform-box: fill-box`
 * via the `.diag-*` class so the origin resolves against its own bbox.
 */

interface ProductDiagramProps {
    accent: string;
    index: number; // 0-based slide index
}

const SCENE_COUNT = 8;

const STRUCT = "#d9d4c7"; // hairline structure stroke
const INK = "#1f1e1c";
const MUTED = "#9c988d";
const SURFACE = "#ffffff";

export const ProductDiagram: React.FC<ProductDiagramProps> = ({ accent, index }) => {
    const scene = ((index % SCENE_COUNT) + SCENE_COUNT) % SCENE_COUNT;

    return (
        <div className="w-full h-full flex items-center justify-center p-2 lg:p-4">
            <div className="w-full max-w-[40rem] aspect-[4/3] relative">
                <svg
                    viewBox="0 0 640 480"
                    className="w-full h-full"
                    role="img"
                    aria-hidden="true"
                    fill="none"
                >
                    {/* Frame */}
                    <rect
                        x="8"
                        y="8"
                        width="624"
                        height="464"
                        rx="18"
                        fill={SURFACE}
                        stroke={STRUCT}
                        strokeWidth="1.5"
                    />
                    {/* corner registration ticks */}
                    <g stroke={accent} strokeWidth="2" opacity="0.7">
                        <path d="M28 28 h16 M28 28 v16" />
                        <path d="M612 28 h-16 M612 28 v16" />
                        <path d="M28 452 h16 M28 452 v-16" />
                        <path d="M612 452 h-16 M612 452 v-16" />
                    </g>

                    {renderScene(scene, accent)}
                </svg>
            </div>
        </div>
    );
};

function renderScene(scene: number, accent: string): React.ReactNode {
    switch (scene) {
        case 0:
            return <ConnectedStack accent={accent} />;
        case 1:
            return <LayeredStack accent={accent} />;
        case 2:
            return <RecordsStore accent={accent} />;
        case 3:
            return <Oscilloscope accent={accent} />;
        case 4:
            return <BusGrid accent={accent} />;
        case 5:
            return <SensorArray accent={accent} />;
        case 6:
            return <ServerNetwork accent={accent} />;
        default:
            return <Pipeline accent={accent} />;
    }
}

/* ── Scene 0: the connected stack — Polaris tiers into one records store ── */
function ConnectedStack({ accent }: { accent: string }) {
    const nodes = [
        { x: 110, label: "CLIENT", sub: "on the DUT" },
        { x: 320, label: "SERVER", sub: "orchestration" },
        { x: 530, label: "CONSOLE", sub: "web UI · SDK" },
    ];
    return (
        <g fontFamily="var(--font-mono)">
            {nodes.map((n) => (
                <g key={n.label}>
                    <line x1={n.x} y1="150" x2={n.x} y2="300" stroke={STRUCT} strokeWidth="2" className="diag-flow" style={{ stroke: accent }} />
                    <rect x={n.x - 70} y="90" width="140" height="62" rx="10" fill={SURFACE} stroke={accent} strokeWidth="1.5" />
                    <circle cx={n.x - 50} cy="121" r="5" fill={accent} className="diag-pulse" />
                    <text x={n.x - 34} y="116" fontSize="14" fill={INK} fontWeight="600">{n.label}</text>
                    <text x={n.x - 34} y="134" fontSize="10" fill={MUTED}>{n.sub}</text>
                </g>
            ))}
            {/* records store */}
            <rect x="150" y="300" width="340" height="90" rx="12" fill="#faf9f5" stroke={STRUCT} strokeWidth="1.5" />
            <text x="320" y="334" fontSize="13" fill={INK} fontWeight="600" textAnchor="middle">RECORDS STORE</text>
            <text x="320" y="354" fontSize="10" fill={MUTED} textAnchor="middle">append-only · version-pinned · operator-attributed</text>
            <g>
                {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                    <rect
                        key={i}
                        x={176 + i * 36}
                        y="366"
                        width="26"
                        height="10"
                        rx="2"
                        fill={accent}
                        opacity="0.8"
                        className="diag-blink"
                        style={{ animationDelay: `${i * 0.18}s` }}
                    />
                ))}
            </g>
        </g>
    );
}

/* ── Scene 1: layered stack (OS / HAL / Client / Server / UI) ── */
function LayeredStack({ accent }: { accent: string }) {
    const layers = ["Web UI · SDK · API", "Server — orchestration", "Client — on the DUT", "HAL — per platform", "Custom Yocto OS"];
    return (
        <g fontFamily="var(--font-mono)">
            {layers.map((l, i) => {
                const y = 120 + i * 52;
                const active = i === 2;
                return (
                    <g key={l}>
                        <rect x="150" y={y} width="340" height="42" rx="8" fill={active ? SURFACE : "#faf9f5"} stroke={active ? accent : STRUCT} strokeWidth={active ? 2 : 1.3} />
                        <text x="320" y={y + 26} fontSize="13" fill={INK} textAnchor="middle">{l}</text>
                        {i < layers.length - 1 && (
                            <circle cx="320" cy={y + 47} r="3" fill={accent} className="diag-signal" style={{ ["--diag-travel" as string]: "0px", animationDelay: `${i * 0.2}s` }} />
                        )}
                    </g>
                );
            })}
            <text x="320" y="96" fontSize="12" fill={MUTED} textAnchor="middle" letterSpacing="2">ONE MODULAR STACK</text>
        </g>
    );
}

/* ── Scene 2: append-only records store filling ── */
function RecordsStore({ accent }: { accent: string }) {
    return (
        <g fontFamily="var(--font-mono)">
            <text x="320" y="92" fontSize="12" fill={MUTED} textAnchor="middle" letterSpacing="2">APPEND-ONLY RECORDS</text>
            <rect x="120" y="120" width="400" height="250" rx="12" fill="#faf9f5" stroke={STRUCT} strokeWidth="1.5" />
            {[0, 1, 2, 3, 4, 5].map((row) => (
                <g key={row}>
                    {[0, 1, 2, 3, 4, 5, 6].map((col) => {
                        const i = row * 7 + col;
                        return (
                            <rect
                                key={col}
                                x={148 + col * 50}
                                y={146 + row * 38}
                                width="40"
                                height="26"
                                rx="4"
                                fill={accent}
                                opacity="0.85"
                                className="diag-flood"
                                style={{ animationDelay: `${(i % 14) * 0.12}s` }}
                            />
                        );
                    })}
                </g>
            ))}
            <text x="320" y="358" fontSize="10" fill={MUTED} textAnchor="middle">timestamped · tamper-evident · audit-ready</text>
        </g>
    );
}

/* ── Scene 3: oscilloscope with a fault-injection spike ── */
function Oscilloscope({ accent }: { accent: string }) {
    return (
        <g fontFamily="var(--font-mono)">
            <text x="320" y="92" fontSize="12" fill={MUTED} textAnchor="middle" letterSpacing="2">STIMULUS · RESPONSE</text>
            <rect x="110" y="120" width="420" height="250" rx="12" fill="#0e1116" stroke={STRUCT} strokeWidth="1.5" />
            {/* grid */}
            <g stroke="#24303a" strokeWidth="1">
                {[1, 2, 3, 4, 5, 6, 7].map((i) => (
                    <line key={`v${i}`} x1={110 + i * 52.5} y1="120" x2={110 + i * 52.5} y2="370" />
                ))}
                {[1, 2, 3, 4].map((i) => (
                    <line key={`h${i}`} x1="110" y1={120 + i * 50} x2="530" y2={120 + i * 50} />
                ))}
            </g>
            {/* baseline waveform with a spike (the injected fault) */}
            <path
                d="M120 245 q26 0 40 0 q14 -45 28 0 q14 45 28 0 q26 0 40 0 q14 -45 28 0 q14 45 28 0 q14 -80 22 0 q8 80 22 0 q26 0 40 0 q14 -45 28 0 q14 45 28 0 q26 0 40 0"
                stroke={accent}
                strokeWidth="2.5"
                fill="none"
                strokeLinecap="round"
            />
            {/* scanning beam */}
            <g style={{ clipPath: "inset(0)" }}>
                <rect x="110" y="120" width="3" height="250" fill={accent} opacity="0.5" className="diag-sweep" style={{ transformBox: "view-box" } as React.CSSProperties} />
            </g>
            <circle cx="318" cy="180" r="6" fill={accent} className="diag-pulse" />
            <text x="318" y="408" fontSize="10" fill={MUTED} textAnchor="middle">single-bit fault injected · repeatable to the cycle</text>
        </g>
    );
}

/* ── Scene 4: bus grid with traveling packets ── */
function BusGrid({ accent }: { accent: string }) {
    const buses = ["CAN-FD", "EtherCAT", "PROFINET", "Ethernet", "SPI / I²C"];
    return (
        <g fontFamily="var(--font-mono)">
            <text x="320" y="92" fontSize="12" fill={MUTED} textAnchor="middle" letterSpacing="2">BUS EMULATION</text>
            {buses.map((b, i) => {
                const y = 130 + i * 50;
                return (
                    <g key={b}>
                        <text x="120" y={y + 5} fontSize="11" fill={INK}>{b}</text>
                        <line x1="210" y1={y} x2="520" y2={y} stroke={STRUCT} strokeWidth="2" />
                        <line x1="210" y1={y} x2="520" y2={y} stroke={accent} strokeWidth="2" className="diag-flow" opacity="0.6" />
                        <rect
                            x="210"
                            y={y - 5}
                            width="14"
                            height="10"
                            rx="2"
                            fill={accent}
                            className="diag-packet"
                            style={{ ["--diag-travel" as string]: "296px", animationDelay: `${i * 0.4}s` }}
                        />
                    </g>
                );
            })}
            <circle cx="540" cy="130" r="4" fill={accent} className="diag-blink" />
            <circle cx="540" cy="330" r="4" fill={accent} className="diag-blink" style={{ animationDelay: "0.5s" }} />
        </g>
    );
}

/* ── Scene 5: radial sensor array around a hub ── */
function SensorArray({ accent }: { accent: string }) {
    const cx = 320;
    const cy = 250;
    const r = 130;
    const count = 11;
    return (
        <g fontFamily="var(--font-mono)">
            <text x="320" y="92" fontSize="12" fill={MUTED} textAnchor="middle" letterSpacing="2">11 ONBOARD SENSORS</text>
            {Array.from({ length: count }).map((_, i) => {
                const a = (i / count) * Math.PI * 2 - Math.PI / 2;
                const x = cx + Math.cos(a) * r;
                const y = cy + Math.sin(a) * r;
                return (
                    <g key={i}>
                        <line x1={cx} y1={cy} x2={x} y2={y} stroke={STRUCT} strokeWidth="1.5" />
                        <line x1={cx} y1={cy} x2={x} y2={y} stroke={accent} strokeWidth="1.5" className="diag-flow" opacity="0.5" />
                        <circle cx={x} cy={y} r="11" fill={SURFACE} stroke={accent} strokeWidth="1.5" />
                        <circle cx={x} cy={y} r="4" fill={accent} className="diag-pulse" style={{ animationDelay: `${i * 0.15}s` }} />
                    </g>
                );
            })}
            <circle cx={cx} cy={cy} r="34" fill="#faf9f5" stroke={accent} strokeWidth="2" />
            <text x={cx} y={cy + 4} fontSize="11" fill={INK} textAnchor="middle" fontWeight="600">POLARIS</text>
        </g>
    );
}

/* ── Scene 6: one server orchestrating many boards ── */
function ServerNetwork({ accent }: { accent: string }) {
    const boards = [
        { x: 470, y: 130 },
        { x: 510, y: 240 },
        { x: 470, y: 350 },
    ];
    return (
        <g fontFamily="var(--font-mono)">
            <text x="320" y="92" fontSize="12" fill={MUTED} textAnchor="middle" letterSpacing="2">ONE SERVER · MANY BOARDS</text>
            {/* server */}
            <rect x="110" y="190" width="150" height="100" rx="12" fill={SURFACE} stroke={accent} strokeWidth="2" />
            <text x="185" y="232" fontSize="13" fill={INK} textAnchor="middle" fontWeight="600">SERVER</text>
            <text x="185" y="252" fontSize="10" fill={MUTED} textAnchor="middle">orchestrator</text>
            <circle cx="130" cy="210" r="4" fill={accent} className="diag-blink" />
            {boards.map((b, i) => (
                <g key={i}>
                    <path d={`M260 240 C 360 240, 360 ${b.y + 30}, ${b.x} ${b.y + 30}`} stroke={STRUCT} strokeWidth="2" fill="none" />
                    <path d={`M260 240 C 360 240, 360 ${b.y + 30}, ${b.x} ${b.y + 30}`} stroke={accent} strokeWidth="2" fill="none" className="diag-flow" opacity="0.6" />
                    <rect x={b.x} y={b.y} width="90" height="60" rx="8" fill="#faf9f5" stroke={STRUCT} strokeWidth="1.5" />
                    <text x={b.x + 45} y={b.y + 35} fontSize="10" fill={INK} textAnchor="middle">DUT {i + 1}</text>
                    <circle cx={b.x + 14} cy={b.y + 16} r="3.5" fill={accent} className="diag-pulse" style={{ animationDelay: `${i * 0.3}s` }} />
                </g>
            ))}
        </g>
    );
}

/* ── Scene 7: a left-to-right run pipeline ── */
function Pipeline({ accent }: { accent: string }) {
    const stages = ["arm", "run", "capture", "record"];
    return (
        <g fontFamily="var(--font-mono)">
            <text x="320" y="100" fontSize="12" fill={MUTED} textAnchor="middle" letterSpacing="2">RUN PIPELINE</text>
            <line x1="120" y1="250" x2="520" y2="250" stroke={STRUCT} strokeWidth="2" />
            <rect x="120" y="247" width="20" height="6" rx="3" fill={accent} className="diag-signal" style={{ ["--diag-travel" as string]: "380px" }} />
            {stages.map((s, i) => {
                const x = 130 + i * 130;
                return (
                    <g key={s}>
                        <rect x={x} y="218" width="100" height="64" rx="10" fill={SURFACE} stroke={accent} strokeWidth="1.5" />
                        <text x={x + 50} y="246" fontSize="13" fill={INK} textAnchor="middle" fontWeight="600">{`0${i + 1}`}</text>
                        <text x={x + 50} y="266" fontSize="11" fill={MUTED} textAnchor="middle">{s}</text>
                        <circle cx={x + 50} cy="305" r="4" fill={accent} className="diag-blink" style={{ animationDelay: `${i * 0.25}s` }} />
                    </g>
                );
            })}
        </g>
    );
}
