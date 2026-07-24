import type { Metadata } from "next";
import { EB_Garamond } from "next/font/google";
import "./globals.css";
import ClientShell from "@/components/ClientShell";
import GoogleAnalytics from "@/components/GoogleAnalytics";

// EB Garamond is the single typeface across the whole site — display,
// body, and mono all resolve to it via the CSS font tokens in
// globals.css. It carries a true italics axis used for the section
// subtitles. One variable is exposed and reused everywhere.
const ebGaramond = EB_Garamond({
    variable: "--font-eb-garamond",
    subsets: ["latin"],
    weight: ["400", "500", "600", "700", "800"],
    style: ["normal", "italic"],
    display: "swap",
});

// Site-wide metadata. Per-route metadata in each page.tsx file extends
// this — Next.js merges them automatically.
export const metadata: Metadata = {
    metadataBase: new URL("https://siliconcentric.com"),
    title: {
        default: "Polaris — Independent Verification & Validation",
        template: "%s · SiliconCentric",
    },
    description:
        "Polaris validates the board on the bench — every core, peripheral, bus, and sensor — before software ever touches it. Custom OS, HAL, client, server, and web UI, writing to one append-only records store. No source-code access.",
    keywords: [
        "independent verification and validation",
        "IV&V",
        "embedded validation",
        "hardware validation",
        "bench validation",
        "fault injection",
        "bus capture",
        "Polaris",
        "records store",
        "Yocto",
        "HAL",
        "Python SDK",
        "CAN-FD",
        "EtherCAT",
    ],
    openGraph: {
        type: "website",
        siteName: "SiliconCentric",
        title: "Polaris — Independent Verification & Validation",
        description:
            "Polaris validates the board on the bench before software ever touches it — one records store, one data format, one console.",
        url: "https://siliconcentric.com",
    },
    twitter: {
        card: "summary_large_image",
        title: "Polaris — Independent Verification & Validation",
        description:
            "Polaris validates the board on the bench before software ever touches it — one records store, one data format, one console.",
    },
    icons: {
        icon: "/favicon.ico",
    },
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html
            lang="en"
            className={`${ebGaramond.variable} antialiased`}
        >
            <body className="min-h-screen flex flex-col bg-[#faf9f5] text-[#1f1e1c]">
                <GoogleAnalytics />
                <ClientShell>{children}</ClientShell>
            </body>
        </html>
    );
}
