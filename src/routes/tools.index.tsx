import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search, Star } from "lucide-react";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { Input } from "@/components/ui/input";
import {
  MAIN_TOOLS,
  VISIBLE_TOOLS,
  CATEGORIES,
  TOOL_COUNT,
  type ToolCategory,
} from "@/lib/tools/registry";
import { PdfExtraFolderCard } from "@/components/tools/PdfExtraFolderCard";
import { cn } from "@/lib/utils";
import { ToolCard } from "@/components/tools/ToolCard";
import { useFavorites } from "@/hooks/use-favorites";

type Filter = "All" | ToolCategory | "Favorites";

export const Route = createFileRoute("/tools/")({
  head: () => ({
    meta: [
      { title: `All Tools — ${TOOL_COUNT} free PDF, image & QR tools · DocBolt` },
      {
        name: "description",
        content:
          "Browse every PDF, image, converter, QR and OCR tool on DocBolt. Search and filter to find exactly what you need — everything runs in your browser.",
      },
      { property: "og:title", content: `All Tools — ${TOOL_COUNT} free PDF, image & QR tools · DocBolt` },
      {
        property: "og:description",
        content: "Every PDF, image, converter, QR and OCR tool available on DocBolt.",
      },
      { property: "og:url", content: "https://getdocbolt.vercel.app/tools" },
      { name: "twitter:title", content: `All Tools — ${TOOL_COUNT} free PDF, image & QR tools · DocBolt` },
      { name: "twitter:description", content: "Every PDF, image, converter, QR and OCR tool available on DocBolt — all in your browser." },
    ],
    links: [{ rel: "canonical", href: "https://getdocbolt.vercel.app/tools" }],
  }),
  component: AllTools,
});

function AllTools() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<Filter>("All");
  const { favorites } = useFavorites();

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    const base =
      cat === "Favorites"
        ? MAIN_TOOLS.filter((t) => favorites.includes(t.slug))
        : cat === "PDF"
          ? VISIBLE_TOOLS.filter((t) => t.category === "PDF")
          : MAIN_TOOLS.filter((t) => cat === "All" || t.category === cat);
    return base.filter(
      (t) =>
        !s ||
        t.name.toLowerCase().includes(s) ||
        t.short.toLowerCase().includes(s) ||
        t.description.toLowerCase().includes(s),
    );
  }, [q, cat, favorites]);

  const showFolder = !q.trim() && cat === "All";

  const chips: Filter[] = ["All", ...CATEGORIES.map((c) => c.key), "Favorites"];

  return (
    <SiteLayout>
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-mesh -z-10 opacity-70" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">All tools</h1>
          <p className="mt-2 text-muted-foreground max-w-2xl">
            {TOOL_COUNT} focused, production-ready tools for PDFs, images, QR codes and OCR. Pick
            one to get started.
          </p>

          <div className="mt-6 flex flex-col sm:flex-row gap-3 sm:items-center">
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search tools..."
                type="search"
                aria-label="Search tools"
                className="h-11 pl-11 rounded-full bg-background"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {chips.map((k) => (
                <button
                  key={k}
                  onClick={() => setCat(k)}
                  className={cn(
                    "inline-flex items-center gap-1.5 px-3.5 h-9 rounded-full text-sm font-medium border transition-colors",
                    cat === k
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-card hover:bg-muted",
                  )}
                >
                  {k === "Favorites" && <Star className="h-3.5 w-3.5" />}
                  {k}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 [&>a]:h-full">
            {filtered.map((t) => (
              <ToolCard key={t.slug} tool={t} />
            ))}
            {showFolder && <PdfExtraFolderCard />}
          </div>

          {filtered.length === 0 && (
            <div className="mt-16 text-center text-muted-foreground">
              {cat === "Favorites"
                ? "No favorites yet. Tap the star on any tool to save it here."
                : "No tools match your search."}
            </div>
          )}
        </div>
      </section>
    </SiteLayout>
  );
}