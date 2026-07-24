import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

// This Route Handler runs on the server only — the SMTP credentials in .env
// are never bundled into the client. It sends the contact form submission to
// the address in EMAIL_ADDRESS (info@soccentric.com) over SMTP.

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

// Basic per-IP rate limiting (in-memory, per process). Sufficient for a low
// -volume contact form; not a hard distributed limit. Resets on server restart.
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, { count: number; firstAt: number }>();

function rateLimit(ip: string): boolean {
    const now = Date.now();
    const entry = hits.get(ip);
    if (!entry || now - entry.firstAt > WINDOW_MS) {
        hits.set(ip, { count: 1, firstAt: now });
        return true;
    }
    entry.count += 1;
    return entry.count <= MAX_PER_WINDOW;
}

function getClientIp(req: Request): string {
    const fwd = req.headers.get("x-forwarded-for");
    if (fwd) return fwd.split(",")[0]!.trim();
    const real = req.headers.get("x-real-ip");
    if (real) return real.trim();
    return "unknown";
}

interface Submission {
    name: string;
    email: string;
    company: string;
    product: string;
    message: string;
}

const FIELDS: (keyof Submission)[] = ["name", "email", "company", "product", "message"];
const MAX_LEN: Record<keyof Submission, number> = {
    name: 120,
    email: 254,
    company: 200,
    product: 120,
    message: 5000,
};

// RFC 5322 simplified — good enough for validation, not for parsing.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(body: unknown): Submission | { error: string } {
    if (typeof body !== "object" || body === null) {
        return { error: "Invalid request body." };
    }
    const rec = body as Record<string, unknown>;
    const out: Partial<Submission> = {};
    for (const f of FIELDS) {
        const v = rec[f];
        if (typeof v !== "string" || v.trim().length === 0) {
            return { error: `Missing field: ${f}.` };
        }
        const trimmed = v.trim();
        if (trimmed.length > MAX_LEN[f]) {
            return { error: `Field too long: ${f}.` };
        }
        (out as Record<string, string>)[f] = trimmed;
    }
    if (!EMAIL_RE.test(out.email!)) {
        return { error: "Invalid email address." };
    }
    return out as Submission;
}

function buildTransport() {
    const host = process.env.SMTP_SERVER;
    const port = parseInt(process.env.SMTP_PORT ?? "", 10);
    const user = process.env.EMAIL_ADDRESS;
    const pass = process.env.EMAIL_PASSWORD;
    if (!host || !Number.isFinite(port) || !user || !pass) {
        return { ok: false as const, reason: "missing-creds" };
    }
    const encryption = process.env.SMTP_ENCRYPTION?.toUpperCase();
    // Port 465 => implicit TLS (secure: true); 587/25 => STARTTLS (secure: false).
    const secure = Number.isFinite(port)
        ? port === 465
        : encryption === "SSL/TLS";
    // Some shared hosts (e.g. eigbox/Endurance) serve a provider wildcard cert
    // (*.eigbox.net) on the customer mail hostname (mail.soccentric.com), so the
    // hostname won't match the cert. Set SMTP_TLS_REJECT_UNAUTHORIZED=false to
    // connect over TLS without failing that hostname/cert mismatch. Defaults to
    // strict validation.
    const rejectUnauthorized =
        process.env.SMTP_TLS_REJECT_UNAUTHORIZED?.toLowerCase() !== "false";
    return {
        ok: true as const,
        transporter: nodemailer.createTransport({
            host,
            port,
            secure,
            auth: { user, pass },
            // STARTTLS upgrade for 587 when encryption expects TLS.
            requireTLS: encryption === "STARTTLS" || encryption === "SSL/TLS",
            tls: { rejectUnauthorized },
        }),
    };
}

function escapeHtml(s: string): string {
    return s
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
}

export async function POST(req: Request) {
    const ip = getClientIp(req);
    if (!rateLimit(ip)) {
        return NextResponse.json(
            { ok: false, error: "Too many submissions. Please try again shortly." },
            { status: 429 },
        );
    }

    let body: unknown;
    try {
        body = await req.json();
    } catch {
        return NextResponse.json(
            { ok: false, error: "Invalid JSON body." },
            { status: 400 },
        );
    }

    const parsed = validate(body);
    if ("error" in parsed) {
        return NextResponse.json({ ok: false, error: parsed.error }, { status: 400 });
    }
    const { name, email, company, product, message } = parsed;

    const transport = buildTransport();
    if (!transport.ok) {
        // Server misconfiguration — do NOT leak which env vars are missing.
        console.error("[contact] SMTP credentials not configured.");
        return NextResponse.json(
            { ok: false, error: "Email service is not configured. Please email us directly." },
            { status: 503 },
        );
    }

    const to = process.env.EMAIL_ADDRESS;
    const fromName = process.env.EMAIL_DISPLAY_NAME || "SiliconCentric Contact";
    const subject = `New contact submission — ${company}`;
    const text = [
        `New submission from the SiliconCentric contact form.`,
        ``,
        `Name:    ${name}`,
        `Email:   ${email}`,
        `Company: ${company}`,
        `Product: ${product}`,
        ``,
        `Message:`,
        message,
    ].join("\n");
    const html = [
        `<p>New submission from the SiliconCentric contact form.</p>`,
        `<p><b>Name:</b> ${escapeHtml(name)}<br/>`,
        `<b>Email:</b> ${escapeHtml(email)}<br/>`,
        `<b>Company:</b> ${escapeHtml(company)}<br/>`,
        `<b>Product:</b> ${escapeHtml(product)}</p>`,
        `<p style="white-space:pre-wrap;">${escapeHtml(message)}</p>`,
    ].join("\n");

    try {
        await transport.transporter.sendMail({
            from: `"${fromName}" <${process.env.EMAIL_ADDRESS}>`,
            to,
            replyTo: email,
            subject,
            text,
            html,
        });
        return NextResponse.json({ ok: true });
    } catch (err) {
        console.error("[contact] sendMail failed:", err);
        return NextResponse.json(
            { ok: false, error: "Failed to send message. Please email us directly." },
            { status: 502 },
        );
    }
}

// Reject other methods explicitly.
export function GET() {
    return NextResponse.json({ ok: false, error: "Method not allowed." }, { status: 405 });
}