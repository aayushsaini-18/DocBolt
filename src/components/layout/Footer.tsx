import { Link } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";
import { TOOLS, CATEGORIES } from "@/lib/tools/registry";

export function Footer() {
  return (
    <footer className="border-t border-border/60 bg-muted/30">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid gap-10 md:grid-cols-6">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2">
              <div className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground">
                <Sparkles className="h-5 w-5" />
              </div>
              <span className="text-base font-bold tracking-tight">Doclify AI</span>
            </div>
            <p className="mt-4 text-sm text-muted-foreground max-w-xs">
              Fast, private PDF and image tools that run entirely in your browser. No signup, no
              uploads, no tracking.
            </p>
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
          <p>© {new Date().getFullYear()} Doclify AI. All rights reserved.</p>
          <p>
            Designed &amp; Developed by Aayush Saini ·{" "}
            <a
              href="mailto:aayushsaini0153@gmail.com"
              className="text-foreground hover:text-primary underline underline-offset-2"
            >
              aayushsaini0153@gmail.com
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}