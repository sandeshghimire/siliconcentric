import type { Metadata } from "next";
import Scroller from "@/components/Scroller";
import { loadContent } from "@/lib/content";
import { getProductById } from "@/data/products";

const META = getProductById("vela")!;

export const metadata: Metadata = {
    title: "Vela — Field Datalogger",
    description: META.blurb,
    alternates: { canonical: "/vela" },
};

export default function VelaPage() {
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
