import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useRef, useState, type ReactNode } from "react";
import {
  ArrowRight,
  Search,
  ShieldCheck,
  Zap,
  Upload,
  Star,
  History,
  Lock,
  X,
  FileText,
  Image as ImageIcon,
} from "lucide-react";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { VISIBLE_TOOLS, TOOL_BY_SLUG, type Tool } from "@/lib/tools/registry";
import { cn } from "@/lib/utils";
import { ToolCard } from "@/components/tools/ToolCard";
import { RequestToolSection } from "@/components/home/RequestToolSection";
import { useFavorites } from "@/hooks/use-favorites";
import { useRecents } from "@/hooks/use-recents";
import { setPendingFiles } from "@/lib/pending-files";
import { formatBytes } from "@/lib/format";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "DocBolt — Fast, private PDF, image & QR tools" },
      {
        name: "description",
        content:
          "Merge, split, compress, convert, OCR, generate & scan QR — PDF and image tools that run 100% in your browser. No signup, files never leave your device.",
      },
      { property: "og:title", content: "DocBolt — Fast, private PDF, image & QR tools" },
      { property: "og:description", content: "Merge, split, compress, convert, OCR, generate & scan QR — PDF and image tools that run 100% in your browser. No signup, files never leave your device." },
      { property: "og:url", content: "https://getdocbolt.vercel.app/" },
      { name: "twitter:title", content: "DocBolt — Fast, private PDF, image & QR tools" },
      { name: "twitter:description", content: "Merge, split, compress, convert, OCR, generate & scan QR — PDF and image tools that run 100% in your browser." },
    ],
    links: [{ rel: "canonical", href: "https://getdocbolt.vercel.app/" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQ_ITEMS.map((it) => ({
            "@type": "Question",
            name: it.q,
            acceptedAnswer: { "@type": "Answer", text: it.a },
          })),
        }),
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  return (
    <SiteLayout>
      <Hero />
      <Reveal>
        <TrustStrip />
      </Reveal>
      <Reveal>
        <FavoritesRow />
      </Reveal>
      <Reveal>
        <RecentsRow />
      </Reveal>
      <Reveal>
        <PopularTools />
      </Reveal>
      <Reveal>
        <RequestToolSection />
      </Reveal>
      <Reveal>
        <Features />
      </Reveal>
      <Reveal>
        <FAQ />
      </Reveal>
    </SiteLayout>
  );
}

function Hero() {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const [picked, setPicked] = useState<File[]>([]);
  const matches = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return [];
    return VISIBLE_TOOLS.filter(
      (t) =>
        t.name.toLowerCase().includes(s) ||
        t.short.toLowerCase().includes(s) ||
        t.category.toLowerCase().includes(s),
    ).slice(0, 6);
  }, [q]);

  function onPick(files: FileList | null) {
    if (!files || files.length === 0) return;
    setPicked(Array.from(files));
  }

  function goTo(slug: string) {
    setPendingFiles(picked);
    navigate({ to: "/tools/$tool", params: { tool: slug } });
  }

  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 bg-mesh -z-10" />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-14 pb-16 sm:pt-24 sm:pb-24">
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border bg-background/60 backdrop-blur px-3 py-1 text-xs font-medium text-muted-foreground">
            <Zap className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            Fast • Private • No Waiting
          </div>
          <h1 className="mt-6 text-3xl sm:text-6xl font-bold tracking-tight">
            The <span className="text-gradient-brand">private</span> way to work with
            <br className="hidden sm:block" /> PDFs and images.
          </h1>
          <p className="mt-4 text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto">
            Merge, split, compress, convert, OCR and more. Everything happens on your device — no
            signup, no uploads, no waiting.
          </p>

          <div className="mt-7 mx-auto max-w-xl">
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search a tool — try 'compress', 'crop', 'merge'..."
                className="h-14 pl-11 pr-4 rounded-full text-base bg-background shadow-soft"
                aria-label="Search tools"
              />
            </div>
            {matches.length > 0 && (
              <div className="mt-2 rounded-2xl border bg-popover shadow-soft overflow-hidden text-left">
                {matches.map((t) => (
                  <Link
                    key={t.slug}
                    to="/tools/$tool"
                    params={{ tool: t.slug }}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-muted"
                  >
                    <div className={cn("grid h-8 w-8 place-items-center rounded-lg text-white", t.accent)}>
                      <t.icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{t.name}</p>
                      <p className="text-xs text-muted-foreground">{t.short}</p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button
              size="lg"
              className="rounded-full h-12 px-6 shadow-glow"
              onClick={() => fileRef.current?.click()}
            >
              <Upload className="h-4 w-4 mr-2" /> Upload a file
            </Button>
            <Link to="/tools">
              <Button size="lg" variant="outline" className="rounded-full h-12 px-6">
                Browse all tools <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </Link>
            <input
              ref={fileRef}
              type="file"
              className="hidden"
              accept="application/pdf,image/*"
              multiple
              onChange={(e) => onPick(e.target.files)}
            />
          </div>

          {picked.length > 0 && (
            <SmartActions files={picked} onClear={() => setPicked([])} onPick={goTo} />
          )}
        </div>
      </div>
    </section>
  );
}

function SmartActions({
  files,
  onClear,
  onPick,
}: {
  files: File[];
  onClear: () => void;
  onPick: (slug: string) => void;
}) {
  const kind = detectKind(files);
  const suggestions = suggestForKind(kind, files.length);
  const totalSize = files.reduce((n, f) => n + f.size, 0);

  return (
    <div className="mt-8 mx-auto max-w-3xl rounded-3xl border bg-card/80 backdrop-blur p-5 sm:p-6 text-left shadow-soft">
      <div className="flex items-start gap-3">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
          {kind === "pdf" ? <FileText className="h-5 w-5" /> : <ImageIcon className="h-5 w-5" />}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold truncate">
            {files.length === 1 ? files[0].name : `${files.length} files selected`}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {kind === "pdf" ? "PDF" : kind === "image" ? "Image" : "File"} · {formatBytes(totalSize)}
          </p>
        </div>
        <button
          type="button"
          onClick={onClear}
          aria-label="Clear selection"
          className="shrink-0 grid h-8 w-8 place-items-center rounded-full hover:bg-muted text-muted-foreground"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <p className="mt-5 text-sm font-medium">What would you like to do?</p>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {suggestions.map((t) => (
          <button
            key={t.slug}
            type="button"
            onClick={() => onPick(t.slug)}
            className="flex items-center gap-3 rounded-xl border bg-background px-3 py-2.5 text-left hover:border-primary/60 hover:bg-primary/[0.03] transition-colors"
          >
            <div className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-lg text-white", t.accent)}>
              <t.icon className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold truncate">{t.name}</p>
              <p className="text-xs text-muted-foreground truncate">{t.short}</p>
            </div>
            <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0" />
          </button>
        ))}
      </div>
    </div>
  );
}

type Kind = "pdf" | "image" | "other";

function detectKind(files: File[]): Kind {
  if (files.every((f) => f.type === "application/pdf")) return "pdf";
  if (files.every((f) => f.type.startsWith("image/"))) return "image";
  return "other";
}

function suggestForKind(kind: Kind, count: number): Tool[] {
  const pick = (slugs: string[]) =>
    slugs.map((s) => TOOL_BY_SLUG[s]).filter(Boolean) as Tool[];

  if (kind === "pdf") {
    return count > 1
      ? pick(["merge-pdf", "compress-pdf", "split-pdf", "rotate-pdf"])
      : pick(["compress-pdf", "split-pdf", "rotate-pdf", "pdf-to-word"]);
  }
  if (kind === "image") {
    return count > 1
      ? pick(["images-to-pdf", "image-compress", "image-converter", "image-resize"])
      : pick(["image-compress", "image-resize", "crop-image", "remove-background"]);
  }
  return pick(["compress-pdf", "image-compress", "images-to-pdf"]);
}

const TRUST = [
  { icon: ShieldCheck, label: "Secure browser processing" },
  { icon: Lock, label: "Files never leave your device" },
  { icon: Zap, label: "Fast — no queue, no waiting" },
];

function TrustStrip() {
  return (
    <section className="border-y bg-card/40">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {TRUST.map((g) => (
            <div key={g.label} className="flex items-center gap-3 px-2 py-2">
              <div className="grid h-9 w-9 place-items-center rounded-xl bg-primary/10 text-primary">
                <g.icon className="h-4 w-4" />
              </div>
              <span className="text-sm font-medium">{g.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/** The eight tools people reach for most, in order. */
const POPULAR_ORDER = [
  "merge-pdf",
  "compress-pdf",
  "images-to-pdf",
  "image-compress",
  "image-ocr",
  "qr-generator",
  "pdf-to-word",
  "word-to-pdf",
];

function PopularTools() {
  const popular = POPULAR_ORDER.map((s) => TOOL_BY_SLUG[s]).filter(Boolean);
  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
      <div className="flex items-end justify-between mb-6 sm:mb-8 gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Popular tools</h2>
          <p className="mt-1 text-muted-foreground">The tools people reach for every day.</p>
        </div>
        <Link
          to="/tools"
          className="shrink-0 inline-flex text-sm font-medium text-primary hover:underline"
        >
          View all tools →
        </Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 [&>a]:h-full">
        {popular.map((t) => (
          <ToolCard key={t.slug} tool={t} />
        ))}
      </div>
    </section>
  );
}

/** Horizontally snap-scrolling row of at most 5 tools; grid from `lg` up. */
function ToolCarousel({
  title,
  icon,
  tools,
}: {
  title: string;
  icon: ReactNode;
  tools: Tool[];
}) {
  if (tools.length === 0) return null;
  const shown = tools.slice(0, 5);
  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10">
      <h2 className="text-lg font-semibold flex items-center gap-2">
        {icon} {title}
      </h2>
      <ul className="mt-3 -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth px-4 pb-2 lg:mx-0 lg:grid lg:grid-cols-5 lg:overflow-visible lg:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {shown.map((t) => (
          <li
            key={t.slug}
            className="min-w-[72%] snap-start sm:min-w-[44%] lg:min-w-0 [&>a]:h-full"
          >
            <ToolCard tool={t} compact />
          </li>
        ))}
      </ul>
    </section>
  );
}

function FavoritesRow() {
  const { favorites } = useFavorites();
  const tools = favorites.map((s) => TOOL_BY_SLUG[s]).filter(Boolean);
  return (
    <ToolCarousel
      title="Favorites"
      icon={<Star className="h-4 w-4 fill-primary text-primary" />}
      tools={tools}
    />
  );
}

function RecentsRow() {
  const { recents } = useRecents();
  const tools = recents.map((s) => TOOL_BY_SLUG[s]).filter(Boolean);
  return (
    <ToolCarousel
      title="Recently used"
      icon={<History className="h-4 w-4 text-muted-foreground" />}
      tools={tools}
    />
  );
}

function Features() {
  const features = [
    {
      title: "Runs 100% in your browser",
      body: "Every tool uses WebAssembly, Canvas, and modern browser APIs. Your files never touch a server.",
    },
    {
      title: "Real, working tools",
      body: "No half-built demos. Merge, split, compress, OCR — each tool is production ready.",
    },
    {
      title: "Beautiful previews",
      body: "See exactly what your output will look like before you download, plus before/after size stats.",
    },
    {
      title: "Fast and offline-friendly",
      body: "No queue, no waiting. Once loaded, most tools even work without an internet connection.",
    },
    {
      title: "Guest mode by default",
      body: "No accounts, no email, no tracking. Just open a tool and get to work.",
    },
    {
      title: "Dark & light themes",
      body: "A polished interface that respects your system theme — and lets you flip it any time.",
    },
  ];
  return (
    <section id="features" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
      <div className="max-w-2xl">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Built for people who care about their files.</h2>
        <p className="mt-3 text-muted-foreground">
          DocBolt is designed around one principle: your documents are yours. Everything else follows from that.
        </p>
      </div>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((f) => (
          <div key={f.title} className="rounded-2xl border bg-card p-6 shadow-soft">
            <h3 className="font-semibold">{f.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{f.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

const FAQ_ITEMS: { q: string; a: string }[] = [
    {
      q: "Do my files get uploaded anywhere?",
      a: "No. Every tool processes your files locally in your browser using WebAssembly and modern browser APIs. Nothing is uploaded, stored, or transmitted.",
    },
    {
      q: "Do I need to sign up?",
      a: "No account is required. DocBolt works entirely in guest mode.",
    },
    {
      q: "How large can my files be?",
      a: "Because processing happens on your device, the practical limit depends on your available memory. Most tools handle files up to a few hundred megabytes comfortably.",
    },
    {
      q: "Is it really free?",
      a: "Yes. Every tool is free to use, without any watermarks.",
    },
    {
      q: "Which browsers are supported?",
      a: "Modern versions of Chrome, Edge, Firefox, and Safari all work. For the best performance, use a Chromium-based browser.",
    },
    {
      q: "How accurate is OCR?",
      a: "OCR is powered by Tesseract compiled to WebAssembly. It works best on clear, high-contrast text and English content by default.",
    },
];

function FAQ() {
  const items = FAQ_ITEMS;
  return (
    <section id="faq" className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-16">
      <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-center">Frequently asked questions</h2>
      <Accordion type="single" collapsible className="mt-8">
        {items.map((it, i) => (
          <AccordionItem key={i} value={`i-${i}`} className="rounded-2xl border bg-card px-5 mb-3">
            <AccordionTrigger className="text-left font-medium">{it.q}</AccordionTrigger>
            <AccordionContent className="text-muted-foreground">{it.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
