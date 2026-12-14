import { Info } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface ApiLimitationBannerProps {
  title: string;
  description: string;
  missingEndpoint: string;
}

export function ApiLimitationBanner({
  title,
  description,
  missingEndpoint,
}: ApiLimitationBannerProps) {
  return (
    <Card className="border-amber-300/70 bg-amber-50/70 dark:border-amber-800/60 dark:bg-amber-950/30">
      <CardContent className="flex items-start gap-3 p-4 sm:p-5">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-400" />
        <div className="space-y-1 text-sm">
          <p className="font-semibold text-amber-950 dark:text-amber-200">
            {title}
          </p>
          <p className="text-amber-900/80 dark:text-amber-200/80">
            {description}
          </p>
          <p className="font-mono text-xs text-amber-900/90 dark:text-amber-300/90">
            Unavailable backend endpoint: {missingEndpoint}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
