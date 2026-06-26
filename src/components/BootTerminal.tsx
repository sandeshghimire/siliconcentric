"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

// Linux boot sequence of a SiliconCentric Polaris validation server. Models
// what an engineer sees on the serial console of the bench host that
// orchestrates Polaris runs, Orion stimulus, and Vela field captures:
//
//   1. ROM bootloader (golden boot) reads the A/B metadata, picks slot A.
//   2. Secondary U-Boot initializes DRAM / clock / MAC, loads kernel + dtb.
//   3. Linux kernel mounts the rootfs and hands off to systemd.
//   4. Device drivers enumerate over I2C, SPI, PCI, network.
//   5. systemd starts the Polaris records store + server services.
//   6. getty spawns on ttyS0 and prints the login prompt.
//
// The terminal HOLDS at the login prompt. Type any username + Enter, then any
// non-empty password + Enter to release to the home page; Escape / Ctrl-C /
// click skips immediately. Under prefers-reduced-motion the lines are revealed
// in one batch and we jump straight to the prompt.

const bootLines: string[] = [
    // 1. ROM bootloader / golden boot
    "U-Boot SPL 2026.01-siliconcentric (Jun 11 2026 - 11:00:15)",
    "DRAM:  ECC DDR4 32 GiB @ 3200 MHz ... OK",
    "NVMe:  PCIe Gen4 x4 — 2 TB records store: gpt",
    "GOLDEN BOOT: scanning slots ... slot A: state=good  bootcount=2",
    "GOLDEN BOOT:                    slot B: state=good  bootcount=0",
    "GOLDEN BOOT: selecting slot A (current)",
    "",
    // 2. Secondary U-Boot
    "U-Boot 2026.01-siliconcentric (Jun 11 2026 - 11:00:15)",
    "CPU:   x86-64 8-core @ 3.4 GHz",
    "Host:  SiliconCentric Polaris Bench Server (PN: SC-PLRS-32G-2T)",
    "Net:   eth0: mac 02:00:00:51:11:c7",
    "Hit any key to stop autoboot: 0",
    "Loading kernel Image from nvme 0:1 (slot A) ...",
    "Loading device tree siliconcentric-polaris.dtb ...",
    "Loading initramfs ... OK",
    "Starting kernel ...",
    "",
    // 3. Kernel + init
    "[    0.000000] Booting Linux on physical CPU 0x0000000000",
    "[    0.001234] Linux version 6.6.21-siliconcentric+ (build@ci-runner)",
    "[    0.182001] siliconcentric-platform polaris-bench: registered",
    "[    0.198742] EXT4-fs (nvme0n1p3): mounted filesystem r/w on /",
    "[    0.214891] systemd[1]: Starting systemd 255 (255.6-1) in system mode",
    "",
    // 4. Drivers / capture hardware
    "drivers: enumerating buses ...",
    "  i2c-i2c0:  3 devices  (rtc, eeprom, pmic)",
    "  spi-spi1:  2 devices  (nor-flash, can-fd-iface)",
    "  pci-pcie0: 2 devices  (orion-fpga-card, eth-10g)",
    "  net-eth0:  link up, 10 Gbps full-duplex",
    "  nvme-nvme0: records store healthy, 1.84 TiB available",
    "",
    // 5. systemd — Polaris / Orion / Vela services
    "[ OK ]   Reached target Local File Systems",
    "[ OK ]   Mounted /var/records (append-only)",
    "[ OK ]   Started Journal Service",
    "[ OK ]   Started Kernel Module Loader",
    "[ OK ]   Started Load Kernel Modules: sc-canfd, sc-fpga",
    "[ OK ]   Reached target Network",
    "[ OK ]   Started Polaris Records Store (append-only, version-pinned)",
    "[ OK ]   Started Polaris Server (orchestrator, gRPC :50051)",
    "[ OK ]   Started Orion Stimulus Bridge (PCIe FPGA card detected)",
    "[ OK ]   Started Vela Ingest Node (field captures → records store)",
    "[ OK ]   Reached target siliconcentric.target",
    "",
    // 6. getty + login
    "systemd-logind: New session c1 of user root.",
    " ",
    "siliconcentric 1.0.0 (polaris) ttyS0",
    "",
    "polaris login:",
];

type Phase = "boot" | "login";

export default function BootTerminal({
    onComplete,
}: {
    onComplete: () => void;
}) {
    const reducedMotion = useReducedMotion();

    const [phase, setPhase] = useState<Phase>("boot");

    // Typewriter state — track only the typed length; the visible string is
    // derived with bootLines[lineIndex].slice(0, lineLength).
    const [lineIndex, setLineIndex] = useState(0);
    const [lineLength, setLineLength] = useState(0);

    // History of fully-typed lines.
    const [history, setHistory] = useState<string[]>([]);

    // Login prompt input state.
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [awaitingPassword, setAwaitingPassword] = useState(false);

    const dialogRef = useRef<HTMLDivElement | null>(null);
    const scrollRef = useRef<HTMLDivElement | null>(null);

    // ---- Typewriter (boot phase) ----
    useEffect(() => {
        if (phase !== "boot") return;

        if (reducedMotion) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setHistory(bootLines);
            setLineIndex(bootLines.length);
        }

        if (lineIndex >= bootLines.length) return;

        const full = bootLines[lineIndex];
        if (lineLength < full.length) {
            const t = setTimeout(() => setLineLength((n) => n + 1), 1);
            return () => clearTimeout(t);
        }

        setHistory((prev) => (prev.length > lineIndex ? prev : [...prev, full]));
        const t = setTimeout(() => {
            setLineIndex((i) => i + 1);
            setLineLength(0);
        }, 60);
        return () => clearTimeout(t);
    }, [phase, lineIndex, lineLength, reducedMotion]);

    // ---- Transition boot → login ----
    useEffect(() => {
        if (phase !== "boot") return;
        if (lineIndex < bootLines.length) return;
        const t = setTimeout(() => setPhase("login"), reducedMotion ? 0 : 200);
        return () => clearTimeout(t);
    }, [phase, lineIndex, reducedMotion]);

    // ---- Autofocus on mount and on every phase change ----
    useEffect(() => {
        dialogRef.current?.focus({ preventScroll: true });
    }, [phase]);

    // ---- Auto-scroll the terminal to the bottom as content grows ----
    useEffect(() => {
        const el = scrollRef.current;
        if (!el) return;
        el.scrollTop = el.scrollHeight;
    });

    // ---- Skip handler (Escape or click-anywhere) ----
    const skip = () => {
        if (phase === "boot") {
            setHistory(bootLines);
            setLineIndex(bootLines.length);
            setPhase("login");
        } else {
            onComplete();
        }
    };

    // ---- Login prompt keyboard handler ----
    const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
        if (e.key === "Escape" || (e.key === "c" && e.ctrlKey)) {
            e.preventDefault();
            onComplete();
            return;
        }
        if (phase !== "login") return;

        if (awaitingPassword) {
            if (e.key === "Enter") {
                e.preventDefault();
                if (password.length > 0) {
                    onComplete();
                }
                return;
            }
            if (e.key === "Backspace") {
                e.preventDefault();
                setPassword((p) => p.slice(0, -1));
                return;
            }
            if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
                setPassword((p) => p + e.key);
            }
            return;
        }

        // Awaiting username.
        if (e.key === "Enter") {
            e.preventDefault();
            if (username.length === 0) {
                setHistory((prev) => [...prev, "polaris login:"]);
                return;
            }
            setAwaitingPassword(true);
            return;
        }
        if (e.key === "Backspace") {
            e.preventDefault();
            setUsername((u) => u.slice(0, -1));
            return;
        }
        if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
            setUsername((u) => u + e.key);
        }
    };

    // ---- Derived render values ----
    let liveLine = "";
    if (phase === "boot" && lineIndex < bootLines.length) {
        liveLine = bootLines[lineIndex].slice(0, lineLength);
    } else if (phase === "login") {
        if (awaitingPassword) {
            liveLine = "Password: " + "*".repeat(password.length);
        } else {
            liveLine = "polaris login: " + username;
        }
    }

    const showLiveLine =
        (phase === "boot" && lineIndex < bootLines.length) || phase === "login";

    return (
        <AnimatePresence>
            <motion.div
                role="dialog"
                aria-modal="true"
                aria-label="Linux boot sequence"
                aria-live="polite"
                tabIndex={-1}
                ref={dialogRef}
                onKeyDown={onKeyDown}
                onClick={skip}
                initial={{ clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 100%)" }}
                exit={{
                    clipPath: "polygon(0 0, 100% 0, 0 0, 0 0)",
                    transition: {
                        duration: reducedMotion ? 0 : 0.5,
                        ease: [0.76, 0, 0.24, 1],
                    },
                }}
                className="fixed inset-0 z-[100] bg-[#0a0a0a] text-[#fafaf8] font-mono text-[11px] md:text-[13px] leading-[1.55] p-4 md:p-10 select-text cursor-text overflow-hidden"
            >
                <div className="max-w-4xl mx-auto h-full flex flex-col">
                    {/* Top bar: monospaced, terminal-style. */}
                    <div className="flex items-center gap-2 text-[#6b7075] text-[10px] md:text-xs pb-3 mb-3 border-b border-[#1f2024]">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#c43a3a]"></span>
                        <span className="w-2.5 h-2.5 rounded-full bg-[#d4622a]"></span>
                        <span className="w-2.5 h-2.5 rounded-full bg-[#0f7a4d]"></span>
                        <span className="ml-3 tracking-wider">
                            root@polaris — ttyS0 — 115200 8N1
                        </span>
                        <span className="ml-auto tracking-wider opacity-60">
                            press esc to skip
                        </span>
                    </div>

                    {/* The terminal scroll area. */}
                    <div
                        ref={scrollRef}
                        onClick={(e) => e.stopPropagation()}
                        className="flex-1 overflow-y-auto pr-2"
                    >
                        <div className="flex flex-col">
                            {history.map((line, idx) => (
                                <div key={idx} className="whitespace-pre-wrap">
                                    {line || "\u00A0"}
                                </div>
                            ))}
                            {showLiveLine && (
                                <div className="whitespace-pre-wrap">
                                    {liveLine}
                                    <span
                                        className="inline-block w-2 h-[1.1em] align-text-bottom cursor-blink ml-px"
                                        style={{ backgroundColor: "currentColor" }}
                                    />
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Bottom help bar. */}
                    <div className="pt-3 mt-3 border-t border-[#1f2024] text-[10px] md:text-xs text-[#6b7075] flex flex-wrap items-center gap-x-6 gap-y-1 tracking-wider">
                        <span>
                            <span className="text-[#fafaf8]">type</span>
                            <span className="opacity-60"> a username, then any password,</span>
                        </span>
                        <span className="opacity-60">or press esc to skip</span>
                        <span className="ml-auto opacity-60">siliconcentric-os 1.0.0</span>
                    </div>
                </div>
            </motion.div>
        </AnimatePresence>
    );
}
