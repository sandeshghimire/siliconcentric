import type { Metadata } from "next";
import { EB_Garamond } from "next/font/google";
import "./globals.css";
import ClientShell from "@/components/ClientShell";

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
        default: "SiliconCentric — Independent Hardware Validation",
        template: "%s · SiliconCentric",
    },
    description:
        "Three products, one connected stack. Polaris validates the board on the bench, Orion drives the conditions around it, and Vela rides into the field — sharing one append-only records store.",
    keywords: [
        "independent verification and validation",
        "IV&V",
        "hardware-in-the-loop",
        "HIL",
        "fault injection",
        "field datalogger",
        "embedded validation",
        "bus capture",
        "Polaris",
        "Orion",
        "Vela",
        "records store",
        "Yocto",
        "Python SDK",
        "CAN-FD",
        "EtherCAT",
    ],
    openGraph: {
        type: "website",
        siteName: "SiliconCentric",
        title: "SiliconCentric — Independent Hardware Validation",
        description:
            "Three products, one connected stack: Polaris on the bench, Orion in the loop, Vela in the field.",
        url: "https://siliconcentric.com",
    },
    twitter: {
        card: "summary_large_image",
        title: "SiliconCentric — Independent Hardware Validation",
        description:
            "Three products, one connected stack: Polaris on the bench, Orion in the loop, Vela in the field.",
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
            className={`${ebGaramond.variable} h-full antialiased`}
        >
            <body className="min-h-full flex flex-col bg-[#faf9f5] text-[#1f1e1c]">
                <ClientShell>{children}</ClientShell>
            </body>
        </html>
    );
}
