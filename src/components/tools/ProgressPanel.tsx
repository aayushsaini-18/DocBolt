import { Loader2, X } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";

interface Props {
  label: string;
  value?: number;
  onCancel?: () => void;
}

export function ProgressPanel({ label, value, onCancel }: Props) {
  return (
    <div className="rounded-2xl border bg-card p-6">
      <div className="flex items-center gap-3">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
        <p className="font-medium flex-1">{label}</p>
        {onCancel && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onCancel}
            className="rounded-full"
            aria-label="Cancel"
          >
            <X className="h-4 w-4 mr-1" /> Cancel
          </Button>
        )}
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
