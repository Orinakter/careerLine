import type { Metadata } from 'next';
import {
  ArrowLeft,
  BriefcaseBusiness,
  Building2,
  Globe,
  Info,
  MapPin,
} from 'lucide-react';
import Link from 'next/link';
import { ArtworkImage } from '@/components/shared/artwork-image';
import { notFound } from 'next/navigation';
import { JobCard } from '@/components/jobs/job-card';
import { CompanyMark } from '@/components/shared/company-mark';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  getCompanyCover,
  representativeImageNote,
} from '@/lib/imagery';
import { getPublishedJobsServer } from '@/lib/server-api';
import { deriveCompanies, uniqueSorted } from '@/lib/utils';

export const dynamic = 'force-dynamic';

interface CompanyPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: CompanyPageProps): Promise<Metadata> {
  const { id } = await params;
  const jobs = await getPublishedJobsServer();
  const company = deriveCompanies(jobs).find((item) => item.id === id);

  if (!company) {
    return { title: 'Company not found' };
  }

  return {
    title: `${company.name} — open roles`,
    description: `${company.name} is hiring ${company.openRolesCount} ${
      company.openRolesCount === 1 ? 'role' : 'roles'
    } on CareerLine${company.location ? ` in ${company.location}` : ''}.`,
  };
}

export default async function CompanyDetailPage({ params }: CompanyPageProps) {
  const { id } = await params;
  const jobs = await getPublishedJobsServer();
  const company = deriveCompanies(jobs).find((item) => item.id === id);

  if (!company) {
    notFound();
  }

  const locations = uniqueSorted(company.jobs.map((job) => job.location));
  const jobTypes = uniqueSorted(company.jobs.map((job) => job.jobType));
  const cover = getCompanyCover(company.id);
  const secondaryCover = getCompanyCover(company.id, 1);

  return (
    <div>
      <div className="border-b border-border bg-card/40">
        <div className="container-page py-6 sm:py-8">
          <div className="relative overflow-hidden rounded-2xl border border-border">
            <div className="relative h-40 w-full sm:h-56">
              <ArtworkImage
                src={cover.src}
                alt={cover.alt}
                fill
                priority
                sizes="(min-width: 1024px) 80rem, 100vw"
                className="object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/10 to-black/30"
              />
              <nav
                aria-label="Breadcrumb"
                className="absolute inset-x-4 top-4 text-xs text-white/80"
              >
                <ol className="flex flex-wrap items-center gap-1.5">
                  <li>
                    <Link href="/companies" className="hover:text-white">
                      Companies
                    </Link>
                  </li>
                  <li aria-hidden="true">/</li>
                  <li className="text-white">{company.name}</li>
                </ol>
              </nav>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
            <div className="flex min-w-0 items-start gap-4 sm:gap-5">
              <CompanyMark name={company.name} size="xl" />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="accent">{company.openRolesCount} open</Badge>
                  {company.industry && (
                    <Badge variant="outline">{company.industry}</Badge>
                  )}
                </div>
                <h1 className="mt-2 text-balance font-display text-4xl leading-[1.05] text-foreground sm:text-5xl">
                  {company.name}
                </h1>
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
                  {company.location && (
                    <span className="flex items-center gap-1.5">
                      <MapPin className="h-4 w-4" />
                      {company.location}
                    </span>
                  )}
                  {company.website && (
                    <a
                      href={company.website}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="flex items-center gap-1.5 hover:text-foreground"
                    >
                      <Globe className="h-4 w-4" />
                      {company.website.replace(/^https?:\/\//, '')}
                    </a>
                  )}
                </div>
              </div>
            </div>

            <Button asChild variant="outline" className="shrink-0">
              <Link href="/companies">
                <ArrowLeft className="h-4 w-4" />
                All companies
              </Link>
            </Button>
          </div>
        </div>
      </div>

      <div className="container-page grid grid-cols-1 gap-8 py-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:py-12">
        <div>
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold tracking-tight text-foreground">
                Open roles
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {company.openRolesCount}{' '}
                {company.openRolesCount === 1 ? 'position is' : 'positions are'}{' '}
                currently listed.
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            {company.jobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <Card className="overflow-hidden">
            <div className="relative aspect-[16/10] overflow-hidden bg-muted">
              <ArtworkImage
                src={secondaryCover.src}
                alt={secondaryCover.alt}
                fill
                sizes="(min-width: 1024px) 20rem, 100vw"
                className="object-cover object-center"
              />
            </div>
            <CardContent className="p-4">
              <p className="text-xs font-semibold text-foreground">
                A look inside the work
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {representativeImageNote}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <h2 className="text-sm font-semibold text-foreground">
                Hiring snapshot
              </h2>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <dt className="flex items-center gap-2 text-muted-foreground">
                    <BriefcaseBusiness className="h-4 w-4" />
                    Open roles
                  </dt>
                  <dd className="font-mono font-semibold text-foreground">
                    {company.openRolesCount}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="flex items-center gap-2 text-muted-foreground">
                    <Building2 className="h-4 w-4" />
                    Team size
                  </dt>
                  <dd className="text-foreground">Not disclosed</dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="flex items-center gap-2 text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    Locations
                  </dt>
                  <dd className="max-w-[11rem] text-right text-foreground">
                    {locations.join(', ')}
                  </dd>
                </div>
              </dl>

              <div className="mt-5 flex flex-wrap gap-1.5 border-t border-border pt-4">
                {jobTypes.map((type) => (
                  <Badge key={type} variant="secondary">
                    {type === 'FULL_TIME'
                      ? 'Full time'
                      : type === 'PART_TIME'
                        ? 'Part time'
                        : type === 'CONTRACT'
                          ? 'Contract'
                          : 'Internship'}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="rounded-xl border border-border bg-secondary/40 p-4 text-xs leading-relaxed text-muted-foreground">
            <p className="flex items-center gap-1.5 font-semibold text-foreground">
              <Info className="h-3.5 w-3.5 text-primary" />
              Limited profile data
            </p>
            <p className="mt-1.5">
              The API exposes company name, location, industry, and website
              through job listings only. A detailed company profile endpoint is
              not available, so this page summarises what the public feed
              contains.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
