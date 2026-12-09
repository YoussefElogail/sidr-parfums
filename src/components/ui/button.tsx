import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.14em] transition-all duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ink disabled:pointer-events-none disabled:opacity-45",
  {
    variants: {
      variant: {
        primary:
          "bg-ink text-canvas border border-ink hover:bg-[#2A2A2A] hover:border-b-gold",
        outline:
          "bg-transparent text-ink border border-ink hover:bg-surface",
        subtle:
          "bg-surface text-ink border border-border hover:border-ink",
        ghost: "bg-transparent text-ink hover:bg-surface",
        gold: "bg-gold text-white border border-gold hover:bg-[#9E7D44]",
        destructive:
          "bg-danger text-white border border-danger hover:bg-[#821F20]",
      },
      size: {
        sm: "h-8 px-4 text-[10px]",
        md: "h-10 px-6",
        lg: "h-12 px-8",
        icon: "h-10 w-10 p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
