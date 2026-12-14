'use client';

import Image, { type ImageProps } from 'next/image';
import * as React from 'react';
import { cn } from '@/lib/utils';

/**
 * next/image with a neutral, layout-stable fallback if a local asset ever
 * fails to load. The fallback keeps the same box and exposes the alt text.
 */
export function ArtworkImage({
  className,
  alt,
  fallbackClassName,
  ...props
}: ImageProps & { fallbackClassName?: string }) {
  const [failed, setFailed] = React.useState(false);

  if (failed) {
    return (
      <span
        role="img"
        aria-label={typeof alt === 'string' ? alt : 'Workplace photograph'}
        className={cn(
          'block bg-[linear-gradient(135deg,var(--secondary),var(--muted))]',
          props.fill && 'absolute inset-0 h-full w-full',
          className,
          fallbackClassName,
        )}
      />
    );
  }

  return (
    <Image
      {...props}
      alt={alt}
      className={className}
      onError={() => setFailed(true)}
    />
  );
}
