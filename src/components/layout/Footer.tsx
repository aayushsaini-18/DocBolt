import { Link } from "@tanstack/react-router";
import { TOOLS, CATEGORIES } from "@/lib/tools/registry";
import { Logo } from "@/components/brand/Logo";

export function Footer() {
  return (
    <footer className="border-t border-border/60 bg-muted/30">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid gap-10 md:grid-cols-6">
          <div className="md:col-span-2">
            <Logo />
            <p className="mt-4 text-sm text-muted-foreground max-w-xs">
              Everything Your Documents Need. Fast, private PDF, image, QR and OCR tools
              that run entirely in your browser. No signup, no uploads, no tracking.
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
              <li><Link to="/tools" className="hover:text-foreground">All Tools</Link></li>
              <li><Link to="/contact" className="hover:text-foreground">Contact</Link></li>
              <li><Link to="/privacy" className="hover:text-foreground">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-foreground">Terms of Service</Link></li>
              <li><Link to="/" hash="request" className="hover:text-foreground">Feature Request</Link></li>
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
            href="https://instagram.com/built.by.aayush/"
            target="_blank"
            rel="noopener noreferrer"
            className="no-underline cursor-pointer inline-block transition-all duration-300 ease-out will-change-transform hover:-translate-y-px hover:text-foreground hover:[text-shadow:0_0_12px_color-mix(in_oklab,var(--brand)_70%,transparent)] active:scale-[0.98] active:text-foreground active:opacity-80"
          >
            Designed &amp; Developed by <span className="text-foreground">Aayush Saini</span>
          </a>
        </div>
      </div>
    </footer>
  );
}