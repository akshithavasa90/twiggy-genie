import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cn("size-9 shrink-0", className)} aria-hidden="true">
      <rect width="64" height="64" rx="16" className="fill-primary" />
      <path
        d="M18 48c4-13 12-22 26-28"
        fill="none"
        strokeWidth="4.5"
        strokeLinecap="round"
        className="stroke-primary-foreground"
      />
      <path d="M27 34c-7-1-11-6-11-12 7 0 12 4 11 12z" className="fill-primary-foreground" />
      <path
        d="M35 27c6 3 12 1 15-4-5-4-12-3-15 4z"
        transform="translate(-2 14)"
        className="fill-primary-foreground"
      />
      <path
        d="M46 8l1.8 4.7 4.7 1.8-4.7 1.8L46 21l-1.8-4.7-4.7-1.8 4.7-1.8z"
        className="fill-primary-glow"
      />
    </svg>
  );
}

export function BrandLogo({ className, showName = true }: { className?: string; showName?: boolean }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <BrandMark />
      {showName && (
        <span className="font-display text-lg font-bold leading-none tracking-tight">
          Twiggy <span className="text-primary">Genie</span>
        </span>
      )}
    </span>
  );
}
