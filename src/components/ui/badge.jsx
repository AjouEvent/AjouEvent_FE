import * as React from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const badgeVariants = cva(
  'inline-flex items-center rounded-lg px-2 py-0.5 text-xs font-semibold transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-primary text-white',
        secondary: 'bg-primary-soft text-primary',
        destructive: 'bg-danger text-white',
        outline: 'border border-line text-ink-sub',
        subtle: 'bg-fill text-ink-sub font-bold',
      },
    },
    defaultVariants: {
      variant: 'subtle',
    },
  }
);

function Badge({ className, variant, ...props }) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
