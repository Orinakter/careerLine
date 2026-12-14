import type * as React from 'react';
import { AlertCircle, CheckCircle2, Info, TriangleAlert } from 'lucide-react';
import { cn } from '@/lib/utils';

type AlertVariant = 'error' | 'info' | 'success' | 'warning';

const variantStyles: Record<
  AlertVariant,
  { container: string; icon: string; title: string; body: string }
> = {
  error: {
    container:
      'border-red-200 bg-red-50 dark:border-red-900/60 dark:bg-red-950/30',
    icon: 'text-red-600 dark:text-red-400',
    title: 'text-red-900 dark:text-red-200',
    body: 'text-red-800/90 dark:text-red-200/80',
  },
  info: {
    container: 'border-border bg-accent/60',
    icon: 'text-accent-foreground',
    title: 'text-foreground',
    body: 'text-muted-foreground',
  },
  success: {
    container:
      'border-emerald-200 bg-emerald-50 dark:border-emerald-900/60 dark:bg-emerald-950/30',
    icon: 'text-emerald-600 dark:text-emerald-400',
    title: 'text-emerald-900 dark:text-emerald-200',
    body: 'text-emerald-800/90 dark:text-emerald-200/80',
  },
  warning: {
    container:
      'border-amber-200 bg-amber-50 dark:border-amber-900/60 dark:bg-amber-950/30',
    icon: 'text-amber-600 dark:text-amber-400',
    title: 'text-amber-900 dark:text-amber-200',
    body: 'text-amber-800/90 dark:text-amber-200/80',
  },
};

const variantIcons = {
  error: AlertCircle,
  info: Info,
  success: CheckCircle2,
  warning: TriangleAlert,
} as const;

interface InlineAlertProps {
  variant?: AlertVariant;
  title?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export function InlineAlert({
  variant = 'info',
  title,
  children,
  action,
  className,
}: InlineAlertProps) {
  const styles = variantStyles[variant];
  const Icon = variantIcons[variant];

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={cn(
        'flex items-start gap-3 rounded-xl border p-4 text-sm',
        styles.container,
        className,
      )}
    >
      <Icon className={cn('mt-0.5 h-4.5 w-4.5 shrink-0', styles.icon)} />
      <div className="min-w-0 flex-1 space-y-1">
        {title && <p className={cn('font-semibold', styles.title)}>{title}</p>}
        <div className={cn('leading-relaxed', styles.body)}>{children}</div>
        {action && <div className="pt-2">{action}</div>}
      </div>
    </div>
  );
}
