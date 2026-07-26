import logoAsset from "@/assets/docbolt-logo-v2.png.asset.json";
import { cn } from "@/lib/utils";

interface Props {
  className?: string;
  size?: number;
  showWordmark?: boolean;
}

/**
 * DocBolt brand mark. Uses the generated logo (document + gold bolt).
 * Set `showWordmark` to render the wordmark alongside it.
 */
export function Logo({ className, size = 36, showWordmark = true }: Props) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <span
        className="relative grid place-items-center rounded-xl bg-white dark:bg-neutral-950 ring-1 ring-border/60 overflow-hidden"
        style={{ height: size, width: size }}
      >
        <img
          src={logoAsset.url}
          alt="DocBolt"
          width={size}
          height={size}
          className="h-[92%] w-[92%] object-contain"
          loading="eager"
          decoding="async"
        />
      </span>
      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span className="text-base font-bold tracking-tight">
            Doc<span className="text-primary">Bolt</span>
          </span>
          <span className="text-[10px] font-medium text-muted-foreground">
            Everything Your Documents Need.
          </span>
        </span>
      )}
    </span>
  );
}