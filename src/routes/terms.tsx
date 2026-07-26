import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/layout/SiteLayout";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of Service · DocBolt" },
      { name: "description", content: "The terms that govern your use of DocBolt's free browser-based document tools." },
      { property: "og:title", content: "Terms of Service · DocBolt" },
      { property: "og:description", content: "The terms that govern your use of DocBolt." },
      { property: "og:url", content: "https://doclify-ai.lovable.app/terms" },
    ],
    links: [{ rel: "canonical", href: "https://doclify-ai.lovable.app/terms" }],
  }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <SiteLayout>
      <article className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-16 space-y-6">
        <header>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">Terms of Service</h1>
          <p className="mt-2 text-sm text-muted-foreground">Last updated: July 26, 2026</p>
        </header>
        <Section title="1. Acceptance">
          By using DocBolt you agree to these terms. If you don't agree, please don't use the site.
        </Section>
        <Section title="2. The service">
          DocBolt provides free browser-based tools for PDFs, images, QR codes and OCR. All processing happens on your device.
        </Section>
        <Section title="3. Acceptable use">
          <ul className="list-disc pl-5 space-y-1">
            <li>Don't process content you don't have the rights to.</li>
            <li>Don't disrupt, reverse-engineer, or overload the service.</li>
            <li>Don't submit unlawful or abusive content through our forms.</li>
          </ul>
        </Section>
        <Section title="4. No warranty">
          DocBolt is provided "as is" without warranties of any kind. Always keep a backup of important files.
        </Section>
        <Section title="5. Limitation of liability">
          To the fullest extent permitted by law, DocBolt will not be liable for any indirect, incidental, or consequential damages arising from your use of the service.
        </Section>
        <Section title="6. Changes">
          We may update these terms from time to time. Continued use means you accept the updates.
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
