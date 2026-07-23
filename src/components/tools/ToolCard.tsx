import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import type { Tool } from "@/lib/tools/registry";
import { cn } from "@/lib/utils";
import { FavoriteButton } from "@/components/tools/FavoriteButton";

export function ToolCard({ tool, compact = false }: { tool: Tool; compact?: boolean }) {
  const Icon = tool.icon;
  return (
    <Link
      to="/tools/$tool"
      params={{ tool: tool.slug }}
      className={cn(
        "group relative rounded-2xl border bg-card shadow-soft hover:shadow-glow transition-all hover:-translate-y-0.5",
        compact ? "p-4" : "p-5",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div
          className={cn(
            "grid place-items-center rounded-xl bg-gradient-to-br text-white",
            tool.accent,
            compact ? "h-9 w-9" : "h-11 w-11",
          )}
        >
          <Icon className={compact ? "h-4 w-4" : "h-5 w-5"} />
        </div>
        <FavoriteButton slug={tool.slug} />
      </div>
      <h3 className={cn("mt-3 font-semibold flex items-center gap-2", compact && "text-sm")}>
        <span className="truncate">{tool.name}</span>
        {tool.status === "beta" && (
          <span className="text-[10px] font-semibold uppercase tracking-wide rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 px-1.5 py-0.5">
            beta
          </span>
        )}
      </h3>
      <p className={cn("mt-1 text-muted-foreground line-clamp-2", compact ? "text-xs" : "text-sm")}>
        {tool.short}
      </p>
      {!compact && (
        <div className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary opacity-0 group-hover:opacity-100 transition">
          Open <ArrowRight className="h-3.5 w-3.5" />
        </div>
      )}
    </Link>
  );
}