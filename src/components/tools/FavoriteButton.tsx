import { Star } from "lucide-react";
import { useFavorites } from "@/hooks/use-favorites";
import { cn } from "@/lib/utils";

interface Props {
  slug: string;
  className?: string;
  size?: "sm" | "md";
  stopPropagation?: boolean;
}

export function FavoriteButton({ slug, className, size = "sm", stopPropagation = true }: Props) {
  const { has, toggle } = useFavorites();
  const active = has(slug);
  const s = size === "md" ? "h-9 w-9" : "h-8 w-8";
  const i = size === "md" ? "h-4 w-4" : "h-3.5 w-3.5";
  return (
    <button
      type="button"
      aria-label={active ? "Remove from favorites" : "Add to favorites"}
      aria-pressed={active}
      onClick={(e) => {
        if (stopPropagation) {
          e.preventDefault();
          e.stopPropagation();
        }
        toggle(slug);
      }}
      className={cn(
        "grid place-items-center rounded-full border bg-background/80 backdrop-blur transition-colors hover:bg-background",
        active && "text-amber-500 border-amber-500/40",
        s,
        className,
      )}
    >
      <Star className={cn(i, active && "fill-current")} />
    </button>
  );
}