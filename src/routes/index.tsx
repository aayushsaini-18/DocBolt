import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowRight, Search, ShieldCheck, Zap, HardDriveDownload, MousePointerClick, Mail, Sparkles } from "lucide-react";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { TOOLS, CATEGORIES } from "@/lib/tools/registry";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Doclify AI — Fast, private PDF & image tools" },
      {
        name: "description",
        content:
          "15 production-ready PDF and image tools that run 100% in your browser. Merge, split, compress, convert, OCR — no signup, files never leave your device.",
      },
      { property: "og:title", content: "Doclify AI — Fast, private PDF & image tools" },
      { property: "og:description", content: "15 production-ready PDF and image tools that run 100% in your browser. Merge, split, compress, convert, OCR — no signup, files never leave your device." },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  return (
    <SiteLayout>
      <Hero />
      <Guarantees />
      <PopularTools />
      <ToolCategoriesSection />
      <Features />
      <FAQ />
      <Contact />
    </SiteLayout>
  );
}

function Hero() {
  const [q, setQ] = useState("");
  const matches = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return [];
    return TOOLS.filter(
      (t) =>
        t.name.toLowerCase().includes(s) ||
        t.short.toLowerCase().includes(s) ||
        t.category.toLowerCase().includes(s),
    ).slice(0, 6);
  }, [q]);

  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 bg-mesh -z-10" />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-16 pb-20 sm:pt-24 sm:pb-28">
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border bg-background/60 backdrop-blur px-3 py-1 text-xs font-medium text-muted-foreground">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            15 production-ready tools · runs in your browser
          </div>
          <h1 className="mt-6 text-4xl sm:text-6xl font-bold tracking-tight">
            The <span className="text-gradient-brand">private</span> way to work with
            <br className="hidden sm:block" /> PDFs and images.
          </h1>
          <p className="mt-5 text-lg text-muted-foreground max-w-2xl mx-auto">
            Merge, split, compress, convert, OCR and more. Everything happens on your device — no
            signup, no uploads, no waiting.
          </p>

          <div className="mt-8 mx-auto max-w-xl">
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search tools — try 'compress', 'ocr', 'merge'..."
                className="h-14 pl-11 pr-4 rounded-full text-base bg-background shadow-soft"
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
                    <div className={cn("grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br text-white", t.accent)}>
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
            <Link to="/tools">
              <Button size="lg" className="rounded-full h-12 px-6 shadow-glow">
                Browse all tools <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </Link>
            <Link to="/tools/$tool" params={{ tool: "merge-pdf" }}>
              <Button size="lg" variant="outline" className="rounded-full h-12 px-6">
                Try Merge PDF
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

const GUARANTEES = [
  { icon: ShieldCheck, label: "Secure browser processing" },
  { icon: HardDriveDownload, label: "Files deleted automatically" },
  { icon: MousePointerClick, label: "No installation required" },
  { icon: Zap, label: "Free to use" },
];

function Guarantees() {
  return (
    <section className="border-y bg-card/40">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {GUARANTEES.map((g) => (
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

function PopularTools() {
  const popular = TOOLS.filter((t) => t.popular);
  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
      <div className="flex items-end justify-between mb-8">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Popular tools</h2>
          <p className="mt-1 text-muted-foreground">The tools people reach for every day.</p>
        </div>
        <Link to="/tools" className="hidden sm:inline-flex text-sm font-medium text-primary hover:underline">
          View all →
        </Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {popular.map((t) => (
          <ToolCard key={t.slug} tool={t} />
        ))}
      </div>
    </section>
  );
}

function ToolCard({ tool }: { tool: (typeof TOOLS)[number] }) {
  const Icon = tool.icon;
  return (
    <Link
      to="/tools/$tool"
      params={{ tool: tool.slug }}
      className="group relative rounded-2xl border bg-card p-5 shadow-soft hover:shadow-glow transition-all hover:-translate-y-0.5"
    >
      <div className={cn("grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br text-white", tool.accent)}>
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="mt-4 font-semibold">{tool.name}</h3>
      <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{tool.short}</p>
      <div className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary opacity-0 group-hover:opacity-100 transition">
        Open <ArrowRight className="h-3.5 w-3.5" />
      </div>
    </Link>
  );
}

function ToolCategoriesSection() {
  return (
    <section id="tools" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
      <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">All tools by category</h2>
      <div className="mt-8 space-y-10">
        {CATEGORIES.map((cat) => {
          const items = TOOLS.filter((t) => t.category === cat.key);
          return (
            <div key={cat.key}>
              <div className="flex items-baseline justify-between">
                <h3 className="text-lg font-semibold">{cat.label}</h3>
                <p className="text-sm text-muted-foreground">{cat.blurb}</p>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {items.map((t) => (
                  <ToolCard key={t.slug} tool={t} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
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
          Doclify AI is designed around one principle: your documents are yours. Everything else follows from that.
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

function FAQ() {
  const items = [
    {
      q: "Do my files get uploaded anywhere?",
      a: "No. Every tool processes your files locally in your browser using WebAssembly and modern browser APIs. Nothing is uploaded, stored, or transmitted.",
    },
    {
      q: "Do I need to sign up?",
      a: "No account is required. Doclify AI works entirely in guest mode.",
    },
    {
      q: "How large can my files be?",
      a: "Because processing happens on your device, the practical limit depends on your available memory. Most tools handle files up to a few hundred megabytes comfortably.",
    },
    {
      q: "Is it really free?",
      a: "Yes. All 15 tools are free to use, without any watermarks.",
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

function Contact() {
  return (
    <section id="contact" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
      <div className="relative overflow-hidden rounded-3xl border bg-card p-10 sm:p-14 shadow-soft">
        <div className="absolute inset-0 bg-mesh opacity-60 -z-10" />
        <div className="grid md:grid-cols-2 gap-8 items-center">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Have a question or a tool request?</h2>
            <p className="mt-3 text-muted-foreground">
              We'd love to hear from you. Reach out and we'll get back within a day or two.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row md:justify-end gap-3">
            <a
              href="mailto:hello@doclify.ai"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-primary text-primary-foreground px-6 h-12 font-medium shadow-glow"
            >
              <Mail className="h-4 w-4" /> hello@doclify.ai
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
