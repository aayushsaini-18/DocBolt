import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { Input } from "@/components/ui/input";
import { TOOLS, CATEGORIES, type ToolCategory } from "@/lib/tools/registry";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/tools/")({
  head: () => ({
    meta: [
      { title: "All Tools · Doclify AI" },
      { name: "description", content: "Browse all 15 PDF, image, and OCR tools available on Doclify AI." },
      { property: "og:title", content: "All Tools · Doclify AI" },
      { property: "og:description", content: "Every PDF, image, and OCR tool available on Doclify AI." },
    ],
  }),
  component: AllTools,
});

function AllTools() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<ToolCategory | "All">("All");

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return TOOLS.filter(
      (t) =>
        (cat === "All" || t.category === cat) &&
        (!s ||
          t.name.toLowerCase().includes(s) ||
          t.short.toLowerCase().includes(s) ||
          t.description.toLowerCase().includes(s)),
    );
  }, [q, cat]);

  return (
    <SiteLayout>
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-mesh -z-10 opacity-70" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">All tools</h1>
          <p className="mt-2 text-muted-foreground max-w-2xl">
            15 focused, production-ready tools for PDFs and images. Pick one to get started.
          </p>

          <div className="mt-6 flex flex-col sm:flex-row gap-3 sm:items-center">
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search tools..."
                className="h-11 pl-11 rounded-full bg-background"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {(["All", ...CATEGORIES.map((c) => c.key)] as const).map((k) => (
                <button
                  key={k}
                  onClick={() => setCat(k as any)}
                  className={cn(
                    "px-3.5 h-9 rounded-full text-sm font-medium border transition-colors",
                    cat === k ? "bg-primary text-primary-foreground border-primary" : "bg-card hover:bg-muted",
                  )}
                >
                  {k}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((t) => {
              const Icon = t.icon;
              return (
                <Link
                  key={t.slug}
                  to="/tools/$tool"
                  params={{ tool: t.slug }}
                  className="group rounded-2xl border bg-card p-5 shadow-soft hover:shadow-glow transition-all hover:-translate-y-0.5"
                >
                  <div className={cn("grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br text-white", t.accent)}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-semibold">{t.name}</h3>
                  <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{t.short}</p>
                </Link>
              );
            })}
          </div>

          {filtered.length === 0 && (
            <div className="mt-16 text-center text-muted-foreground">No tools match your search.</div>
          )}
        </div>
      </section>
    </SiteLayout>
  );
}