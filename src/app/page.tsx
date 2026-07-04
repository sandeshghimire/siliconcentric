import type { Metadata } from "next";
import Scroller from "@/components/Scroller";
import { loadContent } from "@/lib/content";
import { HOME_META, HOME_SLUG } from "@/data/products";

export const metadata: Metadata = {
    title: "SiliconCentric — Independent Hardware Validation",
    description:
        "Three products, one connected stack. Polaris validates the board on the bench, Orion drives the conditions around it, and Vela rides into the field — sharing one append-only records store.",
    alternates: { canonical: "/" },
};

export default function Home() {
    const doc = loadContent(HOME_SLUG);

    return (
        <Scroller
            id={HOME_META.id}
            name={HOME_META.name}
            tagline={HOME_META.tagline}
            accent={HOME_META.accent}
            counterBase={HOME_META.counterBase}
            sections={doc.sections}
            brochureUrl={`/brochure/${HOME_SLUG}-brochure.pdf`}
            powerpointUrl={`/powerpoint/${HOME_SLUG}-powerpoint.pdf`}
            ctaMode="contact"
        />
    );
}
