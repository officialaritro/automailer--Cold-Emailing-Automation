import * as React from "react";
import { cn } from "@/lib/utils";

const Badge = React.forwardRef<HTMLSpanElement, React.HTMLAttributes<HTMLSpanElement> & { variant?: "default" | "primary" | "success" | "destructive" | "warning" }>(
  ({ className, variant = "default", ...props }, ref) => {
    const variantMap = {
      default: "bg-muted text-muted-foreground",
      primary: "bg-primary/10 text-primary",
      success: "bg-success/10 text-success",
      destructive: "bg-destructive/10 text-destructive",
      warning: "bg-warning/10 text-warning",
    };
    return (
      <span
        ref={ref}
        className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors", variantMap[variant], className)}
        {...props}
      />
    );
  }
);
Badge.displayName = "Badge";

export { Badge };
