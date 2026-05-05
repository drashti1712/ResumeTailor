"use client";

import { forwardRef, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  function Textarea({ className, ...rest }, ref) {
    return (
      <textarea
        ref={ref}
        className={cn(
          "block w-full resize-none rounded-xl border bg-white/80 px-4 py-3",
          "border-zinc-200 text-sm leading-6 text-zinc-900 placeholder:text-zinc-400",
          "transition-all duration-150",
          "hover:border-zinc-300",
          "focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/15",
          "dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-100 dark:placeholder:text-zinc-600",
          "dark:hover:border-zinc-700 dark:focus:border-indigo-400 dark:focus:bg-zinc-950 dark:focus:ring-indigo-400/20",
          "font-mono text-[13px]",
          className,
        )}
        {...rest}
      />
    );
  },
);
