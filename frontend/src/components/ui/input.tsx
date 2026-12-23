import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type = "text", ...props }, ref) => (
  <input
    ref={ref}
    type={type}
    className={cn(
      "flex h-9 w-full rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-[13px] text-zinc-900 placeholder:text-zinc-400 transition-colors hover:border-zinc-300 focus-visible:border-zinc-400 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-300 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/[0.08] dark:bg-[#09090b] dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:hover:border-white/[0.14] dark:focus-visible:border-white/[0.24] dark:focus-visible:ring-white/[0.18]",
      className
    )}
    {...props}
  />
));
Input.displayName = "Input";
