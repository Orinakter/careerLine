import { ArrowRight, Globe, MapPin } from 'lucide-react';
import { ArtworkImage } from '@/components/shared/artwork-image';
import Link from 'next/link';
import { CompanyMark } from '@/components/shared/company-mark';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { getCompanyCover } from '@/lib/imagery';
import type { CompanySummary } from '@/types/api';

export interface DerivedCompanyItem extends CompanySummary {
  openRolesCount: number;
}

export function CompanyCard({ company }: { company: DerivedCompanyItem }) {
  const cover = getCompanyCover(company.id);

  return (
    <Card className="group flex flex-col overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md">
      <div className="relative aspect-[16/9] overflow-hidden bg-muted">
        <ArtworkImage
          src={cover.src}
          alt={cover.alt}
          fill
          sizes="(min-width: 1280px) 22vw, (min-width: 640px) 46vw, 100vw"
          className="object-cover object-center transition-transform duration-500 group-hover:scale-[1.04]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10"
        />
        <div className="absolute left-4 top-4">
          <CompanyMark
            name={company.name}
            size="md"
            className="shadow-sm ring-2 ring-white/30"
          />
        </div>

        <div className="absolute inset-x-4 bottom-3 flex items-end justify-between gap-3">
          <div className="min-w-0 text-white">
            <Link
              href={`/companies/${company.id}`}
              className="block truncate font-display text-xl leading-tight underline-offset-4 hover:underline"
            >
              {company.name}
            </Link>
            {company.industry && (
              <p className="mt-0.5 truncate text-xs text-white/70">
                {company.industry}
              </p>
            )}
          </div>
          <span className="shrink-0 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
            {company.openRolesCount} open
          </span>
        </div>
      </div>

      <CardContent className="flex flex-1 flex-col justify-between gap-4 p-5">
        <div className="space-y-1.5 text-sm text-muted-foreground">
          {company.location && (
            <p className="flex items-center gap-1.5 truncate">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{company.location}</span>
            </p>
          )}
          {company.website && (
            <p className="flex items-center gap-1.5 truncate">
              <Globe className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">
                {company.website.replace(/^https?:\/\//, '')}
              </span>
            </p>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-border pt-4">
          <span className="text-xs text-muted-foreground">
            {company.openRolesCount === 1
              ? '1 role hiring'
              : `${company.openRolesCount} roles hiring`}
          </span>
          <Button variant="ghost" size="sm" asChild className="-mr-2">
            <Link href={`/companies/${company.id}`}>
              View roles
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
