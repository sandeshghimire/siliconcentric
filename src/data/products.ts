// Product metadata — the single source of truth for the three SiliconCentric
// products and the umbrella brand. Slide *copy* is NOT here; it lives in
// public/yaml/<id>.yaml and is read at build time by src/lib/content.ts.
//
// This file only carries the small per-product chrome metadata that the
// stateful UI (Nav, ProgressBar, StatusLine, Scroller) needs synchronously:
// the route id, display name, the one-line tagline shown in the slide kicker,
// the accent color, and the counterBase that gives each product its own
// section-number band (Polaris 11–.., Orion 21–.., Vela 31–..).

export interface ProductMeta {
    id: string; // route slug + yaml filename, e.g. "polaris"
    name: string;
    tagline: string; // the chip-family analog shown in the slide kicker
    accent: string; // CSS hex color
    counterBase: number;
    blurb: string; // short description used in metadata + the home product cards
}

export const products: ProductMeta[] = [
    {
        id: "polaris",
        name: "Polaris",
        tagline: "Independent V&V",
        accent: "#2563b0",
        counterBase: 10,
        blurb:
            "Independent Verification & Validation on the bench — custom OS, HAL, client, server, and web UI built for your silicon. No source-code access.",
    },
    {
        id: "orion",
        name: "Orion",
        tagline: "Hardware-in-the-Loop",
        accent: "#6b4fd3",
        counterBase: 20,
        blurb:
            "Hardware-in-the-loop stimulus and bit-level fault injection — an industrial PC with custom PCIe FPGA cards, correlated into the same Polaris record.",
    },
    {
        id: "vela",
        name: "Vela",
        tagline: "Field Datalogger",
        accent: "#0f7a4d",
        counterBase: 30,
        blurb:
            "Field datalogger with 11 onboard sensors and independent bus capture — every field record lands in the same Polaris records store as the bench work.",
    },
];

// The umbrella brand / home page. platformId is "home" (derived from the "/"
// route), but the home copy is read from public/yaml/siliconcentric.yaml.
export const HOME_META: ProductMeta = {
    id: "home",
    name: "SiliconCentric",
    tagline: "The Connected Stack",
    accent: "#cc785c",
    counterBase: 0,
    blurb:
        "Three products, one connected stack — Polaris on the bench, Orion driving the conditions, Vela in the field. One records store, one data format, one console.",
};

// The yaml slug for the home page (the route is "/", platformId is "home").
export const HOME_SLUG = "siliconcentric";

export function getProductById(id: string): ProductMeta | undefined {
    return products.find((p) => p.id === id);
}

// Accent lookup used by the chrome (ProgressBar / StatusLine / Nav). Falls back
// to the warm brand coral for the home page and anything unmapped.
export function accentForId(id: string): string {
    if (id === "home") return HOME_META.accent;
    return getProductById(id)?.accent ?? "#16181a";
}
