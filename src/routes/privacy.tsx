import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/layout/SiteLayout";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy · DocBolt" },
      { name: "description", content: "How DocBolt handles your data — every tool runs locally in your browser, files never leave your device." },
      { property: "og:title", content: "Privacy Policy · DocBolt" },
      { property: "og:description", content: "How DocBolt handles your data — files never leave your device." },
      { property: "og:url", content: "https://doclify-ai.lovable.app/privacy" },
    ],
    links: [{ rel: "canonical", href: "https://doclify-ai.lovable.app/privacy" }],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <SiteLayout>
      <article className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-16 space-y-6">
        <header>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">Privacy Policy</h1>
          <p className="mt-2 text-sm text-muted-foreground">Last updated: July 26, 2026</p>
        </header>
        <Section title="1. Overview">
          DocBolt is a privacy-first web app. Every document, image, and QR tool runs
          entirely inside your browser using WebAssembly and standard browser APIs.
          Your files are <strong>never uploaded to our servers</strong>.
        </Section>
        <Section title="2. Information we collect">
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Files you process:</strong> none — they stay on your device.</li>
            <li><strong>Contact &amp; feature-request forms:</strong> the name, email, subject and message you submit, used only to reply.</li>
            <li><strong>Basic technical data:</strong> anonymous logs (IP, user agent) may be recorded by our hosting provider for security.</li>
          </ul>
        </Section>
        <Section title="3. Local browser storage">
          We use your browser's localStorage to remember your theme, favorites, and recently used tools. This never leaves your device and can be cleared any time.
        </Section>
        <Section title="4. Cookies &amp; tracking">
          DocBolt does not use advertising cookies or third-party trackers.
        </Section>
        <Section title="5. Third-party services">
          Web fonts are loaded from Google Fonts. Form submissions are stored via our managed backend. No file contents are ever transmitted.
        </Section>
        <Section title="6. Your rights">
          You may request deletion of any submission by emailing{" "}
          <a href="mailto:support.docbolt@gmail.com" className="text-primary hover:underline">support.docbolt@gmail.com</a>.
        </Section>
        <Section title="7. Contact">
          Questions? Email{" "}
          <a href="mailto:support.docbolt@gmail.com" className="text-primary hover:underline">support.docbolt@gmail.com</a>.
        </Section>
      </article>
    </SiteLayout>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2">
      <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
      <div className="text-muted-foreground leading-relaxed">{children}</div>
    </section>
  );
}
