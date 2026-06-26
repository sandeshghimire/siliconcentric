import type { Metadata } from "next";
import Scroller from "@/components/Scroller";
import { loadContent } from "@/lib/content";
import { getProductById } from "@/data/products";

const META = getProductById("polaris")!;

export const metadata: Metadata = {
    title: "Polaris — Independent Verification & Validation",
    description: META.blurb,
    alternates: { canonical: "/polaris" },
};

export default function PolarisPage() {
    const doc = loadContent(META.id);

    return (
        <Scroller
            id={META.id}
            name={META.name}
            tagline={META.tagline}
            accent={META.accent}
            counterBase={META.counterBase}
            sections={doc.sections}
            brochureUrl={`/brochure/${META.id}-brochure.pdf`}
            powerpointUrl={`/powerpoint/${META.id}-powerpoint.pdf`}
        />
    );
}
