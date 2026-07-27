import { useState } from "react";
import { Send, Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { submitToolRequest } from "@/lib/submissions.functions";
import { toast } from "sonner";

interface Request {
  text: string;
  at: number;
}

const KINDS = ["Feature request", "Bug report", "Suggestion"] as const;
type Kind = (typeof KINDS)[number];

const EXAMPLES = [
  "HEIC to JPG",
  "Compress to 200 KB",
  "PDF Password Remover",
  "Convert TIFF to PNG",
];

export function RequestToolSection() {
  const [text, setText] = useState("");
  const [email, setEmail] = useState("");
  const [kind, setKind] = useState<Kind>("Feature request");
  const [saved, setSaved] = useLocalStorage<Request[]>("docbolt:requests:v1", []);
  const [flash, setFlash] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e?: React.FormEvent) {
    e?.preventDefault();
    const t = text.trim();
    if (!t || busy) return;
    setBusy(true);
    setError(null);
    try {
      await submitToolRequest({
        data: {
          text: `[${kind}] ${t}`,
          email: email.trim() || undefined,
          userAgent: typeof navigator !== "undefined" ? navigator.userAgent.slice(0, 500) : undefined,
        },
      });
      setSaved((prev) => [{ text: t, at: Date.now() }, ...prev].slice(0, 20));
      setText("");
      setEmail("");
      setFlash(true);
      toast.success("Request received", {
        description: "Thanks — we'll review it and email you if we build it.",
      });
      setTimeout(() => setFlash(false), 4000);
    } catch (err: any) {
      const msg = err?.message || "Couldn't send your request. Please try again.";
      setError(msg);
      toast.error("Something went wrong", { description: msg });
    } finally {
      setBusy(false);
    }
  }

  const mailto = `mailto:support.docbolt@gmail.com?subject=${encodeURIComponent(
    "DocBolt tool request",
  )}&body=${encodeURIComponent(text || "I'd love to see a tool for: ")}`;

  return (
    <section
      id="request"
      className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-16"
    >
      <div className="rounded-3xl border bg-card p-8 sm:p-10 shadow-soft">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
          Feature requests, bugs & suggestions
        </h2>
        <p className="mt-2 text-muted-foreground">
          Tell us what you need, what broke, or how we can improve. Popular requests get built first.
        </p>

        <div role="group" aria-label="Request type" className="mt-5 flex flex-wrap gap-2">
          {KINDS.map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={kind === k}
              onClick={() => setKind(k)}
              className={
                "rounded-full border px-4 py-1.5 text-xs font-medium transition-colors " +
                (kind === k
                  ? "border-primary bg-primary/10 text-primary"
                  : "bg-background text-muted-foreground hover:bg-muted")
              }
            >
              {k}
            </button>
          ))}
        </div>

        <form onSubmit={submit} className="mt-5 grid gap-2 sm:grid-cols-[minmax(0,1fr)_220px_auto]">
          <Input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="e.g. HEIC to JPG, PDF Password Remover..."
            className="h-12 rounded-full"
            maxLength={500}
            aria-label="Describe the tool you'd like us to build"
            disabled={busy}
          />
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email (optional)"
            className="h-12 rounded-full"
            maxLength={255}
            aria-label="Your email so we can follow up"
            disabled={busy}
          />
          <Button type="submit" className="rounded-full h-12 px-5" disabled={busy || !text.trim()}>
            {busy ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Sending
              </>
            ) : (
              <>
                <Send className="h-4 w-4 mr-2" /> Send request
              </>
            )}
          </Button>
        </form>
        <p className="mt-2 text-xs text-muted-foreground">
          Or email us directly at{" "}
          <a href={mailto} className="text-foreground hover:text-primary underline underline-offset-2">
            support.docbolt@gmail.com
          </a>
          . We usually respond within 24 hours.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {EXAMPLES.map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => setText(ex)}
              className="text-xs px-3 py-1.5 rounded-full border bg-background hover:bg-muted"
            >
              {ex}
            </button>
          ))}
        </div>

        {flash && (
          <div className="mt-4 inline-flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400">
            <Check className="h-4 w-4" /> Received. Thanks — your request is safely saved.
          </div>
        )}

        {error && !busy && (
          <div className="mt-4 text-sm text-destructive">
            {error}
          </div>
        )}

        {saved.length > 0 && (
          <div className="mt-6">
            <p className="text-xs uppercase tracking-wider text-muted-foreground mb-2">
              Your recent requests
            </p>
            <ul className="space-y-1 text-sm text-muted-foreground">
              {saved.slice(0, 5).map((r) => (
                <li key={r.at} className="truncate">
                  · {r.text}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}