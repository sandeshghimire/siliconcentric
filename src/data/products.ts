// Product metadata — the single source of truth for the SiliconCentric
// product. Slide *copy* is NOT here; it lives in public/yaml/polaris.yaml and
// is read at build time by src/lib/content.ts.
//
// The site is a single Polaris-focused page: the home route ("/") renders the
// Polaris content directly, so there is one product entry and the "home"
// identity maps onto it.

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
];

// The home page IS Polaris — the single-page site renders the Polaris content
// at the "/" route. platformId is "polaris" (derived from the root route in
// LayoutContext), and the copy is read from public/yaml/polaris.yaml.
export const HOME_META: ProductMeta = products[0];

// The yaml slug for the home page (the route is "/", platformId is "polaris").
export const HOME_SLUG = "polaris";

export function getProductById(id: string): ProductMeta | undefined {
    return products.find((p) => p.id === id);
}

// Accent lookup used by the chrome (ProgressBar / StatusLine / Nav). Falls back
// to the Polaris accent for the home page and anything unmapped.
export function accentForId(id: string): string {
    if (id === "home") return HOME_META.accent;
    return getProductById(id)?.accent ?? "#16181a";
}
