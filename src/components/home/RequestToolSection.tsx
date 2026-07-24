import { useState } from "react";
import { Send, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLocalStorage } from "@/hooks/use-local-storage";

interface Request {
  text: string;
  at: number;
}

const EXAMPLES = [
  "HEIC to JPG",
  "Compress to 200 KB",
  "PDF Password Remover",
  "Convert TIFF to PNG",
];

export function RequestToolSection() {
  const [text, setText] = useState("");
  const [saved, setSaved] = useLocalStorage<Request[]>("doclify:requests:v1", []);
  const [flash, setFlash] = useState(false);

  function submit(e?: React.FormEvent) {
    e?.preventDefault();
    const t = text.trim();
    if (!t) return;
    setSaved((prev) => [{ text: t, at: Date.now() }, ...prev].slice(0, 20));
    setText("");
    setFlash(true);
    setTimeout(() => setFlash(false), 2500);
  }

  const mailto = `mailto:aayushsaini0153@gmail.com?subject=${encodeURIComponent(
    "Doclify AI tool request",
  )}&body=${encodeURIComponent(text || "I'd love to see a tool for: ")}`;

  return (
    <section
      id="request"
      className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-16"
    >
      <div className="rounded-3xl border bg-card p-8 sm:p-10 shadow-soft">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
          Can't find a tool? Request one.
        </h2>
        <p className="mt-2 text-muted-foreground">
          Tell us what you need. Popular requests get built first.
        </p>

        <form onSubmit={submit} className="mt-5 flex flex-col sm:flex-row gap-2">
          <Input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="e.g. HEIC to JPG, PDF Password Remover..."
            className="h-12 rounded-full flex-1"
            aria-label="Describe the tool you'd like us to build"
          />
          <Button type="submit" className="rounded-full h-12 px-5">
            <Send className="h-4 w-4 mr-2" /> Send request
          </Button>
          <a
            href={mailto}
            className="inline-flex items-center justify-center rounded-full h-12 px-5 border text-sm font-medium hover:bg-muted"
          >
            Email instead
          </a>
        </form>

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
            <Check className="h-4 w-4" /> Saved. Thanks — your request is noted.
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