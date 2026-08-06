import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Mail, Send, Loader2, Check, ShieldCheck, Clock } from "lucide-react";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { submitContact } from "@/lib/submissions.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact DocBolt — Support & feedback" },
      {
        name: "description",
        content:
          "Get in touch with the DocBolt team. Support, feedback and tool requests — we usually respond within 24 hours.",
      },
      { property: "og:title", content: "Contact DocBolt — Support & feedback" },
      {
        property: "og:description",
        content:
          "Get in touch with the DocBolt team. Support, feedback and tool requests — we usually respond within 24 hours.",
      },
      { property: "og:url", content: "https://getdocbolt.vercel.app/contact" },
      { name: "twitter:title", content: "Contact DocBolt — Support & feedback" },
      { name: "twitter:description", content: "Support, feedback and tool requests — we usually respond within 24 hours." },
    ],
    links: [{ rel: "canonical", href: "https://getdocbolt.vercel.app/contact" }],
  }),
  component: ContactPage,
});

function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setError(null);
    setBusy(true);
    try {
      await submitContact({
        data: {
          name: name.trim(),
          email: email.trim(),
          subject: subject.trim(),
          message: message.trim(),
          userAgent: typeof navigator !== "undefined" ? navigator.userAgent.slice(0, 500) : undefined,
        },
      });
      setSent(true);
      toast.success("Message sent", {
        description: "Thanks — we'll be in touch within 24 hours.",
      });
    } catch (err: any) {
      const msg = err?.message || "Something went wrong. Please try again.";
      setError(msg);
      toast.error("Couldn't send message", { description: msg });
    } finally {
      setBusy(false);
    }
  }

  return (
    <SiteLayout>
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-mesh -z-10 opacity-70" />
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border bg-background/60 px-3 py-1 text-xs font-medium text-muted-foreground">
              <Mail className="h-3.5 w-3.5 text-primary" /> We'd love to hear from you
            </div>
            <h1 className="mt-5 text-3xl sm:text-5xl font-bold tracking-tight">
              Contact <span className="text-gradient-brand">DocBolt</span>
            </h1>
            <p className="mt-3 text-muted-foreground text-base sm:text-lg">
              Questions, feedback, bug reports or partnership ideas — send them our way. We usually
              respond within 24 hours.
            </p>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div className="rounded-2xl border bg-card p-6 sm:p-8 shadow-soft">
              {sent ? (
                <div className="text-center py-6">
                  <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-500/10 text-emerald-500">
                    <Check className="h-7 w-7" />
                  </div>
                  <h2 className="mt-4 text-xl font-semibold">Message received</h2>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Thanks for reaching out. We'll reply to{" "}
                    <span className="text-foreground">{email}</span> within 24 hours.
                  </p>
                  <Button
                    variant="outline"
                    className="mt-6 rounded-full"
                    onClick={() => {
                      setSent(false);
                      setName("");
                      setEmail("");
                      setSubject("");
                      setMessage("");
                    }}
                  >
                    Send another message
                  </Button>
                </div>
              ) : (
                <form onSubmit={onSubmit} className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="name">Name</Label>
                      <Input
                        id="name"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        maxLength={100}
                        autoComplete="name"
                        placeholder="Your name"
                        disabled={busy}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        maxLength={255}
                        autoComplete="email"
                        placeholder="you@example.com"
                        disabled={busy}
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="subject">Subject</Label>
                    <Input
                      id="subject"
                      required
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      maxLength={200}
                      placeholder="How can we help?"
                      disabled={busy}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="message">Message</Label>
                    <Textarea
                      id="message"
                      required
                      rows={6}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      maxLength={5000}
                      placeholder="Tell us what's on your mind..."
                      disabled={busy}
                    />
                    <p className="text-[11px] text-muted-foreground text-right">
                      {message.length} / 5000
                    </p>
                  </div>

                  {error && (
                    <p className="text-sm text-destructive" role="alert">
                      {error}
                    </p>
                  )}

                  <Button
                    type="submit"
                    className="rounded-full h-11 px-5"
                    disabled={busy}
                  >
                    {busy ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Sending
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4 mr-2" /> Send message
                      </>
                    )}
                  </Button>
                </form>
              )}
            </div>

            <aside className="space-y-4">
              <div className="rounded-2xl border bg-card p-5">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <Mail className="h-4 w-4 text-primary" /> Support email
                </div>
                <a
                  href="mailto:support.docbolt@gmail.com"
                  className="mt-2 block text-sm text-foreground hover:text-primary underline underline-offset-2 break-all"
                >
                  support.docbolt@gmail.com
                </a>
              </div>
              <div className="rounded-2xl border bg-card p-5">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <Clock className="h-4 w-4 text-primary" /> Response time
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  We usually respond within 24 hours, Monday to Friday.
                </p>
              </div>
              <div className="rounded-2xl border bg-card p-5">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <ShieldCheck className="h-4 w-4 text-primary" /> Privacy
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  We only use the information you share to respond to your inquiry. No newsletters,
                  no marketing, no third parties.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}