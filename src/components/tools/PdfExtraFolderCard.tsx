import { Link } from "@tanstack/react-router";
import { ArrowRight, FolderOpen } from "lucide-react";
import { PDF_EXTRA_TOOLS } from "@/lib/tools/registry";
import { cn } from "@/lib/utils";

/** Folder-style card that groups the less-used PDF tools behind one entry. */
export function PdfExtraFolderCard({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      to="/tools/pdf-extra"
      className={cn(
        "group relative flex h-full flex-col rounded-2xl border border-dashed bg-card shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-glow",
        compact ? "p-4" : "p-5",
      )}
    >
      <div
        className={cn(
          "grid place-items-center rounded-xl bg-gradient-brand text-white",
          compact ? "h-9 w-9" : "h-11 w-11",
        )}
      >
        <FolderOpen className={compact ? "h-4 w-4" : "h-5 w-5"} />
      </div>
      <h3 className={cn("mt-3 font-semibold", compact && "text-sm")}>PDF Extra Tools</h3>
      <p className={cn("mt-1 text-muted-foreground", compact ? "text-xs" : "text-sm")}>
        {PDF_EXTRA_TOOLS.length} more PDF tools — rotate, extract, delete, reorder, watermark and
        page numbers.
      </p>
      <div className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary">
        Open folder <ArrowRight className="h-3.5 w-3.5" />
      </div>
    </Link>
  );
}