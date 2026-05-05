import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  glass?: boolean;
}

export function Card({ className, glass = true, ...rest }: CardProps) {
  return (
    <div
      className={cn(
        "relative rounded-2xl border p-6 shadow-sm transition-shadow",
        "border-zinc-200/70 dark:border-zinc-800/70",
        glass
          ? "glass"
          : "bg-white dark:bg-zinc-950",
        "hover:shadow-md",
        className,
      )}
      {...rest}
    />
  );
}

export function CardTitle({ className, ...rest }: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn(
        "text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100",
        className,
      )}
      {...rest}
    />
  );
}

export function CardSubtitle({ className, ...rest }: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p className={cn("mt-0.5 text-xs text-zinc-500 dark:text-zinc-400", className)} {...rest} />
  );
}
