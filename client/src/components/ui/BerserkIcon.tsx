import { useId } from "react";
import { cn } from "@/lib/cn.js";

/** Berserk mark: three claw slashes, outlined in an orange to red gradient.
 *  It doesn't follow the surrounding text colour; size it with h-/w-
 *  classes. The gradient id is per instance, since a shared one breaks when
 *  its first owner is display:none. */
export function BerserkIcon({
  className,
  title,
}: {
  className?: string;
  title?: string;
}) {
  const gradientId = useId();
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke={`url(#${gradientId})`}
      strokeWidth={2.6}
      strokeLinecap="round"
      className={cn("shrink-0", className)}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {title && <title>{title}</title>}
      <defs>
        {/* userSpaceOnUse so all three strokes share one top-to-bottom fade. */}
        <linearGradient
          id={gradientId}
          gradientUnits="userSpaceOnUse"
          x1="12"
          y1="2"
          x2="12"
          y2="22"
        >
          <stop offset="0" stopColor="#fb923c" />
          <stop offset="1" stopColor="#dc2626" />
        </linearGradient>
      </defs>
      <path d="M9 3Q8 10 3 16" />
      <path d="M15.5 3.5Q14.5 13 7 21" />
      <path d="M21 8Q20 15 13.5 21" />
    </svg>
  );
}
