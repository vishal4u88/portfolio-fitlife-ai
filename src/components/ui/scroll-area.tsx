import * as React from "react";
import { cn } from "@/lib/utils";

/** Lightweight scroll container (native scroll, ref-forwarding). */
export const ScrollArea = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, children, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("overflow-y-auto [scrollbar-width:thin]", className)}
    {...props}
  >
    {children}
  </div>
));
ScrollArea.displayName = "ScrollArea";
