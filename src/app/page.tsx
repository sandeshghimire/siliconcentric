import type { Metadata } from "next";
import Scroller from "@/components/Scroller";
import { loadContent } from "@/lib/content";
import { HOME_META, HOME_SLUG } from "@/data/products";

export const metadata: Metadata = {
    title: "Polaris — Independent Verification & Validation",
    description: HOME_META.blurb,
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
        />
    );
}
