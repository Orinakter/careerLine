'use client';

import * as React from 'react';
import { ApiClientError } from '@/lib/api-client';

interface AsyncDataState<T> {
  data: T | null;
  error: string | null;
  isLoading: boolean;
  reload: () => void;
}

/**
 * Small client-side data loader used by dashboard pages.
 * Reload is stable and re-runs the latest loader closure.
 */
export function useAsyncData<T>(loader: () => Promise<T>): AsyncDataState<T> {
  const [data, setData] = React.useState<T | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [version, setVersion] = React.useState(0);

  const reload = React.useCallback(() => {
    setIsLoading(true);
    setError(null);
    setVersion((current) => current + 1);
  }, []);

  React.useEffect(() => {
    let active = true;

    loader()
      .then((value) => {
        if (active) setData(value);
      })
      .catch((cause: unknown) => {
        if (!active) return;
        setError(
          cause instanceof ApiClientError
            ? cause.message
            : 'Something went wrong while loading this view. Please try again.',
        );
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
    // The loader closure is intentionally excluded; `reload()` bumps `version`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version]);

  return { data, error, isLoading, reload };
}
