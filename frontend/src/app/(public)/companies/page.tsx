import type { Metadata } from 'next';
import { Info } from 'lucide-react';
import { ArtworkImage } from '@/components/shared/artwork-image';
import { CompaniesDirectory } from '@/components/companies/companies-directory';
import { EmptyState } from '@/components/shared/empty-state';
import { InlineAlert } from '@/components/shared/inline-alert';
import { artwork } from '@/lib/imagery';
import { getPublishedJobsServer } from '@/lib/server-api';
import { deriveCompanies } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Companies hiring',
  description:
    'Explore the teams currently hiring on CareerLine and the roles they have open.',
};

export default async function CompaniesPage() {
  const jobs = await getPublishedJobsServer();
  const companies = deriveCompanies(jobs);

  return (
    <div className="container-page py-10 sm:py-14">
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          Company directory
        </p>
        <h1 className="mt-3 text-balance font-display text-4xl leading-[1.05] text-foreground sm:text-5xl">
          The teams doing the hiring.
        </h1>
        <p className="mt-4 text-pretty text-sm leading-relaxed text-muted-foreground sm:text-base">
          Every company below has at least one live role on CareerLine. Open a
          company to see its full set of listings.
        </p>
      </div>

      {jobs.length > 0 && (
        <div className="relative mt-8 overflow-hidden rounded-2xl border border-border">
          <div className="relative h-36 w-full sm:h-48">
            <ArtworkImage
              src={artwork.teamMeeting.src}
              alt={artwork.teamMeeting.alt}
              fill
              priority
              sizes="(min-width: 1024px) 80rem, 100vw"
              className="object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/35 to-black/5"
            />
            <div className="absolute inset-0 flex flex-col justify-center p-6 text-white sm:p-8">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/70">
                The hiring floor
              </p>
              <p className="mt-1.5 max-w-md font-display text-2xl leading-tight sm:text-3xl">
                {companies.length} teams, {jobs.length} open roles.
              </p>
              <p className="mt-1.5 text-xs text-white/60">
                Representative workplace photography.
              </p>
            </div>
          </div>
        </div>
      )}

      {jobs.length === 0 && (
        <div className="mt-8">
          <InlineAlert variant="warning" title="No companies to show yet">
            The directory is built from the live job feed, and the feed is
            currently empty. Publish a role to make a company appear here.
          </InlineAlert>
        </div>
      )}

      <div className="mt-8">
        {companies.length > 0 ? (
          <CompaniesDirectory companies={companies} />
        ) : (
          <EmptyState
            icon={<Info className="h-5 w-5" />}
            title="No hiring companies yet"
            description="Companies appear here automatically once they publish their first role."
          />
        )}
      </div>

      <div className="mt-10 rounded-xl border border-border bg-card p-5 text-sm leading-relaxed text-muted-foreground">
        <p className="flex items-center gap-2 font-semibold text-foreground">
          <Info className="h-4 w-4 text-primary" />
          How this directory is built
        </p>
        <p className="mt-1.5">
          The backend exposes company data through job listings rather than a
          standalone public directory. This page groups the live job feed by
          company. Full company descriptions and a dedicated company endpoint
          are not currently available in the API. Card photography is licensed
          stock imagery used as a visual treatment — it is not verified
          photography of the named company.
        </p>
      </div>
    </div>
  );
}
