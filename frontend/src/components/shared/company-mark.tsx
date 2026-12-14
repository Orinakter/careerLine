import { cn, initials } from '@/lib/utils';

const palettes = [
  'bg-accent text-accent-foreground',
  'bg-secondary text-secondary-foreground',
  'bg-sand text-sand-foreground',
  'bg-primary text-primary-foreground',
];

function paletteFor(name: string): string {
  let hash = 0;
  for (let index = 0; index < name.length; index += 1) {
    hash = (hash * 31 + name.charCodeAt(index)) % 997;
  }
  return palettes[hash % palettes.length];
}

interface CompanyMarkProps {
  name: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const sizeStyles = {
  sm: 'h-9 w-9 rounded-lg text-xs',
  md: 'h-11 w-11 rounded-xl text-sm',
  lg: 'h-14 w-14 rounded-xl text-base',
  xl: 'h-16 w-16 sm:h-20 sm:w-20 rounded-2xl text-2xl',
} as const;

export function CompanyMark({
  name,
  size = 'md',
  className,
}: CompanyMarkProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex shrink-0 items-center justify-center font-semibold tracking-wide',
        sizeStyles[size],
        paletteFor(name),
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}
