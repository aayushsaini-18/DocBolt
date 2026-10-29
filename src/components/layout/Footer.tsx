import { Link } from "@tanstack/react-router";
import { TOOLS, CATEGORIES } from "@/lib/tools/registry";
import { Logo } from "@/components/brand/Logo";
import { Instagram } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border/60 bg-muted/30">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid gap-10 md:grid-cols-6">
          <div className="md:col-span-2">
            <Logo />
            <p className="mt-4 text-sm text-muted-foreground max-w-xs">
              Everything Your Documents Need. Fast, private PDF, image, QR and OCR tools that run
              entirely in your browser. No signup, no uploads, no tracking.
            </p>
            <p className="mt-4 text-xs text-muted-foreground">
              Need help?{" "}
              <a
                href="mailto:support.docbolt@gmail.com"
                className="text-foreground hover:text-primary underline underline-offset-2"
              >
                support.docbolt@gmail.com
              </a>
            </p>
            <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
              <li>
                <Link to="/tools" className="hover:text-foreground">
                  All Tools
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-foreground">
                  Contact
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-foreground">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-foreground">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link to="/" hash="request" className="hover:text-foreground">
                  Feature Request
                </Link>
              </li>
            </ul>
          </div>
          {CATEGORIES.map((cat) => (
            <div key={cat.key}>
              <h4 className="text-sm font-semibold">{cat.label}</h4>
              <ul className="mt-3 space-y-2">
                {TOOLS.filter((t) => t.category === cat.key).map((t) => (
                  <li key={t.slug}>
                    <Link
                      to="/tools/$tool"
                      params={{ tool: t.slug }}
                      className="text-sm text-muted-foreground hover:text-foreground"
                    >
                      {t.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-2 border-t border-border/60 pt-6 text-xs text-muted-foreground">
          <p>© 2026 DocBolt. All rights reserved.</p>
          <a
            href="https://instagram.com/built.by.aayush"
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-2 no-underline cursor-pointer transition-colors duration-250 ease-out hover:text-primary focus-visible:text-primary active:text-primary"
          >
            <svg width="0" height="0" aria-hidden className="absolute">
              <defs>
                <linearGradient id="db-ig-grad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="var(--brand)" />
                  <stop offset="100%" stopColor="oklch(0.78 0.13 225)" />
                </linearGradient>
              </defs>
            </svg>
            <Instagram
              aria-hidden
              className="h-4 w-4 shrink-0 will-change-transform [transition:stroke_260ms_ease-out,transform_280ms_cubic-bezier(0.34,1.56,0.64,1)] [stroke:url(#db-ig-grad)] group-hover:[stroke:var(--primary)] group-focus-visible:[stroke:var(--primary)] group-active:[stroke:var(--primary)] group-hover:rotate-12 group-hover:scale-[1.08] group-focus-visible:rotate-12 group-focus-visible:scale-[1.08] group-active:rotate-12 group-active:scale-[1.08]"
              strokeWidth={2}
            />
            <span className="relative leading-none">
              Designed &amp; Developed by{" "}
              <span className="text-foreground transition-colors duration-250 ease-out group-hover:text-primary group-focus-visible:text-primary group-active:text-primary">
                Aayush Saini
              </span>
              <span
                aria-hidden
                className="pointer-events-none absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-primary transition-transform duration-250 ease-out group-hover:scale-x-100 group-focus-visible:scale-x-100 group-active:scale-x-100"
              />
            </span>
          </a>
        </div>
      </div>
    </footer>
  );
}
