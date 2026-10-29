import { Link } from "@tanstack/react-router";
import { ArrowLeft, ShieldCheck, Zap, Lock } from "lucide-react";
import type { ReactNode } from "react";
import type { Tool } from "@/lib/tools/registry";
import { cn } from "@/lib/utils";
import { FavoriteButton } from "@/components/tools/FavoriteButton";
import { useRecordRecent } from "@/hooks/use-recents";
import { useEffect } from "react";
import { trackEvent } from "@/lib/analytics";

interface Props {
  tool: Tool;
  children: ReactNode;
}

export function ToolShell({ tool, children }: Props) {
  useRecordRecent(tool.slug);
  useEffect(() => {
    trackEvent("tool_open", { tool: tool.slug });
  }, [tool.slug]);
  const Icon = tool.icon;
  return (
    <div className="relative">
      <div className="absolute inset-x-0 top-0 h-64 bg-mesh -z-10 opacity-70" />
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10">
        <Link
          to="/tools"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> All tools
        </Link>

        <div className="mt-6 grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-4">
          <div
            className={cn(
              "grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-white shadow-glow",
              tool.accent,
            )}
          >
            <Icon className="h-7 w-7" />
          </div>
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight flex items-center gap-2 flex-wrap">
              <span className="truncate">{tool.name}</span>
              {tool.status === "beta" && (
                <span className="text-xs font-semibold uppercase tracking-wide rounded-full bg-primary/15 text-primary px-2 py-0.5">
                  beta
                </span>
              )}
            </h1>
            <p className="mt-1.5 text-sm sm:text-base text-muted-foreground max-w-2xl">
              {tool.description}
            </p>
          </div>
          <FavoriteButton slug={tool.slug} size="md" />
        </div>

        <div className="mt-8">{children}</div>

        <div className="mt-10 grid gap-3 sm:grid-cols-3">
          {[
            { icon: ShieldCheck, label: "Secure browser processing" },
            { icon: Lock, label: "Files never leave your device" },
            { icon: Zap, label: "Fast — no queue, no waiting" },
          ].map((f) => (
            <div
              key={f.label}
              className="flex items-center gap-3 rounded-xl border bg-card/60 px-4 py-3"
            >
              <f.icon className="h-4 w-4 text-primary" />
              <span className="text-sm">{f.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
