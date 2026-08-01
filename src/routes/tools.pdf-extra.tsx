import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { ToolCard } from "@/components/tools/ToolCard";
import { PDF_EXTRA_TOOLS } from "@/lib/tools/registry";

const TITLE = "PDF Extra Tools — rotate, extract, watermark & more · DocBolt";
const DESC =
  "Rotate, extract, delete and reorder PDF pages, add watermarks or page numbers — free, private and running entirely in your browser.";
const URL = "https://doclify-ai.lovable.app/tools/pdf-extra";

export const Route = createFileRoute("/tools/pdf-extra")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { property: "og:url", content: URL },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: URL }],
  }),
  component: PdfExtraPage,
});

function PdfExtraPage() {
  return (
    <SiteLayout>
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-mesh -z-10 opacity-70" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
          <Link
            to="/tools"
            className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            <ChevronLeft className="h-4 w-4" /> All tools
          </Link>
          <h1 className="mt-4 text-3xl sm:text-4xl font-bold tracking-tight">PDF Extra Tools</h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            Page-level PDF editing — rotate, extract, delete, reorder, watermark and number pages.
            Everything runs locally on your device.
          </p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 [&>a]:h-full">
            {PDF_EXTRA_TOOLS.map((t) => (
              <ToolCard key={t.slug} tool={t} />
            ))}
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}