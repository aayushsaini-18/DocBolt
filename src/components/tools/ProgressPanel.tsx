import { Loader2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";

export function ProgressPanel({ label, value }: { label: string; value?: number }) {
  return (
    <div className="rounded-2xl border bg-card p-6">
      <div className="flex items-center gap-3">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
        <p className="font-medium">{label}</p>
      </div>
      {typeof value === "number" && (
        <div className="mt-4">
          <Progress value={value} />
          <p className="mt-2 text-xs text-muted-foreground">{Math.round(value)}%</p>
        </div>
      )}
    </div>
  );
}