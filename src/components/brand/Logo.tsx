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
export function Logo({ className, size, showWordmark = true }: Props) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <img
        src="/brand/docbolt-logo.png"
        alt="DocBolt logo"
        style={size ? { height: size } : undefined}
        className={cn("w-auto max-w-full shrink-0 object-contain", !size && "h-9.5 md:h-11")}
        loading="eager"
        fetchPriority="high"
        decoding="async"
      />
      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span className="text-base font-bold tracking-tight text-[#111111] dark:text-white">
            Doc<span className="text-gradient-brand">Bolt</span>
          </span>
          <span className="text-[10px] font-medium text-[#4B5563] dark:text-muted-foreground">
            Everything Your Documents Need.
          </span>
        </span>
      )}
    </span>
  );
}
