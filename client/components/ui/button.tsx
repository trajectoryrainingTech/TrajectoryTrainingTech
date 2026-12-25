import { forwardRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'inverse';
export type ButtonSize = 'sm' | 'md' | 'lg';

const base =
  'inline-flex items-center justify-center gap-2 font-medium transition-colors duration-150 ' +
  'disabled:cursor-not-allowed disabled:opacity-55 whitespace-nowrap';

const variants: Record<ButtonVariant, string> = {
  // #2C4995 is the single action colour; the hover state is a shade darker (#223A78).
  primary: 'bg-royal text-white hover:bg-royal-dark active:bg-royal-dark',
  secondary: 'bg-navy text-white hover:bg-royal active:bg-royal',
  outline: 'border border-navy/20 bg-white text-navy hover:border-navy/40 hover:bg-surface',
  ghost: 'text-navy hover:bg-navy/5',
  inverse: 'bg-white text-navy hover:bg-white/90',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'h-9 rounded-sm px-3 text-sm',
  md: 'h-11 rounded px-4 text-sm',
  lg: 'h-12 rounded px-6 text-base',
};

export function buttonClasses(
  variant: ButtonVariant = 'primary',
  size: ButtonSize = 'md',
  className?: string,
): string {
  return cn(base, variants[variant], sizes[size], className);
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', loading = false, className, children, disabled, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      className={buttonClasses(variant, size, className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
      {children}
    </button>
  );
});

export interface ButtonLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

/** Anchor styled as a button. Renders a plain <a> so callers pass `href` directly. */
export function ButtonLink({
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...rest
}: ButtonLinkProps) {
  return (
    <a className={buttonClasses(variant, size, className)} {...rest}>
      {children}
    </a>
  );
}
