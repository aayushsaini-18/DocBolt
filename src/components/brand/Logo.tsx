import logoAsset from "@/assets/docbolt-logo.png.asset.json";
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
        className="relative grid place-items-center rounded-xl bg-gradient-to-br from-neutral-900 to-neutral-800 dark:from-neutral-950 dark:to-neutral-900 shadow-glow overflow-hidden"
        style={{ height: size, width: size }}
      >
        <img
          src={logoAsset.url}
          alt="DocBolt"
          width={size}
          height={size}
          className="h-[86%] w-[86%] object-contain drop-shadow"
          loading="eager"
          decoding="async"
        />
      </span>
      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span className="text-base font-bold tracking-tight">
            Doc<span className="text-[hsl(45_95%_55%)]">Bolt</span>
          </span>
          <span className="text-[10px] font-medium text-muted-foreground">
            PDF · Image · QR · OCR
          </span>
        </span>
      )}
    </span>
  );
}