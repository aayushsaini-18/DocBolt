import { cn } from "@/lib/utils";

interface Props {
  className?: string;
  size?: number;
  showWordmark?: boolean;
}

/**
 * DocBolt brand mark — production asset served from /brand/docbolt-logo.png.
 * Set `showWordmark` to render the wordmark alongside it.
 */
export function Logo({ className, size = 36, showWordmark = true }: Props) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <span
        className="relative grid place-items-center overflow-hidden rounded-xl"
        style={{ height: size, width: size }}
      >
        <img
          src="/brand/docbolt-logo.png"
          alt="DocBolt logo"
          width={size}
          height={size}
          className="h-full w-full object-contain"
          loading="eager"
          fetchPriority="high"
          decoding="async"
        />
      </span>
      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span className="text-base font-bold tracking-tight text-white">
            Doc<span className="text-gradient-brand">Bolt</span>
          </span>
          <span className="text-[10px] font-medium text-muted-foreground">
            Everything Your Documents Need.
          </span>
        </span>
      )}
    </span>
  );
}