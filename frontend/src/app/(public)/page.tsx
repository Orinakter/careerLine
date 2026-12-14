import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  MapPin,
  Search,
  Sparkles,
  Users,
} from 'lucide-react';
import { ArtworkImage } from '@/components/shared/artwork-image';
import Link from 'next/link';
import { CompanyCard } from '@/components/companies/company-card';
import { JobCard } from '@/components/jobs/job-card';
import { CompanyMark } from '@/components/shared/company-mark';
import { EmptyState } from '@/components/shared/empty-state';
import { InlineAlert } from '@/components/shared/inline-alert';
import { SectionHeading } from '@/components/shared/section-heading';
import { Button } from '@/components/ui/button';
import { artwork } from '@/lib/imagery';
import { getPublishedJobsServer } from '@/lib/server-api';
import {
  deriveCompanies,
  formatRelativeDate,
  uniqueSorted,
} from '@/lib/utils';

export const dynamic = 'force-dynamic';

const steps = [
  {
    number: '01',
    title: 'Make your work legible',
    description:
      'Add a short bio, your contact details, and a link to your resume once. Every application carries that context with it.',
  },
  {
    number: '02',
    title: 'Apply with intent',
    description:
      'Filter by employment type, workplace, and location. Write a cover note that speaks to the actual role — not a template.',
  },
  {
    number: '03',
    title: 'Follow the pipeline',
    description:
      'Track every application from pending to offer in one place. No spreadsheets, no guessing where you stand.',
  },
];

export default async function HomePage() {
  const jobs = await getPublishedJobsServer();
  const isBackendDown = jobs.length === 0;
  const companies = deriveCompanies(jobs);
  const industries = uniqueSorted(companies.map((company) => company.industry));
  const remoteCount = jobs.filter((job) => job.workplaceType === 'REMOTE').length;
  const featuredJobs = jobs.slice(0, 6);
  const heroJobs = jobs.slice(0, 3);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border">
        <div
          aria-hidden="true"
          className="dot-grid absolute inset-0 -z-10 opacity-50 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
        />
        <div className="container-page grid grid-cols-1 items-center gap-12 py-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:py-24">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-xs">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary/60" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-primary" />
              </span>
              Independent hiring, without the noise
            </div>

            <h1 className="mt-6 text-balance font-display text-[2.65rem] leading-[1.02] tracking-tight text-foreground sm:text-6xl lg:text-[4.15rem]">
              Find work that fits{' '}
              <span className="italic text-primary">the life you want.</span>
            </h1>

            <p className="mt-5 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
              CareerLine connects thoughtful teams with people who care about
              their craft. Clear roles, real hiring managers, and a pipeline you
              can actually follow.
            </p>

            <form
              action="/jobs"
              method="get"
              role="search"
              className="mt-8 flex max-w-xl items-center gap-2 rounded-2xl border border-border bg-card p-2 shadow-sm focus-within:ring-2 focus-within:ring-ring/60"
            >
              <Search
                className="ml-2 h-4 w-4 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              <label htmlFor="hero-search" className="sr-only">
                Search jobs by title, company, or location
              </label>
              <input
                id="hero-search"
                name="q"
                type="search"
                placeholder="Search roles, teams, or cities"
                className="h-10 min-w-0 flex-1 bg-transparent px-1 text-sm text-foreground outline-none placeholder:text-muted-foreground"
              />
              <Button type="submit" size="lg" className="h-10 shrink-0 px-5">
                Search
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>

            {industries.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span className="font-medium">Explore:</span>
                {industries.slice(0, 4).map((industry) => (
                  <Link
                    key={industry}
                    href={`/jobs?q=${encodeURIComponent(industry)}`}
                    className="rounded-full border border-border bg-card px-2.5 py-1 transition-colors hover:border-primary/40 hover:text-foreground"
                  >
                    {industry}
                  </Link>
                ))}
              </div>
            )}

            <dl className="mt-9 grid max-w-lg grid-cols-3 gap-4 border-t border-border pt-6">
              <div>
                <dt className="text-xs uppercase tracking-wider text-muted-foreground">
                  Open roles
                </dt>
                <dd className="mt-1 font-mono text-2xl font-semibold text-foreground">
                  {jobs.length}
                </dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wider text-muted-foreground">
                  Hiring teams
                </dt>
                <dd className="mt-1 font-mono text-2xl font-semibold text-foreground">
                  {companies.length}
                </dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wider text-muted-foreground">
                  Remote-friendly
                </dt>
                <dd className="mt-1 font-mono text-2xl font-semibold text-foreground">
                  {remoteCount}
                </dd>
              </div>
            </dl>
          </div>

          {/* Editorial hero image with live roles */}
          <div className="relative min-w-0">
            <div className="relative overflow-hidden rounded-[1.5rem] border border-border bg-muted shadow-2xl shadow-black/10">
              <ArtworkImage
                src={artwork.heroTeam.src}
                alt={artwork.heroTeam.alt}
                width={artwork.heroTeam.width}
                height={artwork.heroTeam.height}
                priority
                sizes="(min-width: 1024px) 46vw, 100vw"
                className="h-[400px] w-full object-cover object-center sm:h-[500px] lg:h-[600px]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/5"
              />
              <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-black/40 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white backdrop-blur-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
                {jobs.length} roles live
              </div>

              <div className="absolute inset-x-3 bottom-3 overflow-hidden rounded-xl bg-[#0a120e]/95 p-4 text-white ring-1 ring-white/10 backdrop-blur sm:inset-x-4 sm:bottom-4 sm:p-5">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/60">
                    Fresh this week
                  </p>
                  <Link
                    href="/jobs"
                    className="text-xs font-semibold text-emerald-300 hover:text-emerald-200"
                  >
                    All roles
                  </Link>
                </div>

                {heroJobs.length > 0 ? (
                  <ul className="mt-1.5 divide-y divide-white/10">
                    {heroJobs.map((job) => (
                      <li key={job.id}>
                        <Link
                          href={`/jobs/${job.id}`}
                          className="group flex items-center gap-3 py-2.5"
                        >
                          <CompanyMark name={job.company.name} size="sm" />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold text-white transition-colors group-hover:text-emerald-200">
                              {job.title}
                            </span>
                            <span className="mt-0.5 block truncate text-xs text-white/55">
                              {job.company.name} · {job.location}
                            </span>
                          </span>
                          <ArrowRight className="h-4 w-4 shrink-0 text-white/40 transition-transform group-hover:translate-x-0.5 group-hover:text-emerald-200" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="py-4 text-sm text-white/70">
                    No published roles yet. Companies can publish their first
                    role from the recruiter workspace.
                  </p>
                )}
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-muted-foreground">
              <span className="flex -space-x-2">
                {companies.slice(0, 3).map((company) => (
                  <CompanyMark
                    key={company.id}
                    name={company.name}
                    size="sm"
                    className="h-7 w-7 rounded-full text-[10px] ring-2 ring-background"
                  />
                ))}
              </span>
              <p>
                Real teams, real hiring managers —{' '}
                <span className="font-semibold text-foreground">
                  {companies.length} companies
                </span>{' '}
                hiring now
                {jobs[0] ? ` · latest role ${formatRelativeDate(jobs[0].createdAt)}` : ''}
                .
              </p>
            </div>
          </div>
        </div>
      </section>

      {isBackendDown && (
        <div className="container-page pt-8">
          <InlineAlert variant="warning" title="No live roles are available right now">
            The public job feed returned no listings. If you expect data here,
            confirm the backend is running at{' '}
            <code className="font-mono text-xs">http://localhost:5000</code>.
          </InlineAlert>
        </div>
      )}

      {/* Company strip */}
      {companies.length > 0 && (
        <div className="border-b border-border bg-card/60">
          <div className="container-page flex flex-col gap-4 py-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Teams hiring on CareerLine
            </p>
            <div className="flex flex-wrap items-center gap-x-7 gap-y-3">
              {companies.slice(0, 6).map((company) => (
                <Link
                  key={company.id}
                  href={`/companies/${company.id}`}
                  className="text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
                >
                  {company.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Featured roles */}
      <section className="container-page py-16 sm:py-20">
        <SectionHeading
          eyebrow="Hand-picked from the feed"
          title="Roles worth a closer look"
          description="Every listing here comes directly from a hiring team on CareerLine. Filter the full board to narrow things down."
          action={{ href: '/jobs', label: 'View all jobs' }}
        />

        {featuredJobs.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {featuredJobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        ) : (
          <div className="mt-8">
            <EmptyState
              icon={<BriefcaseBusiness className="h-5 w-5" />}
              title="No published roles yet"
              description="Once a recruiter publishes a job post, it will appear here automatically."
              action={
                <Button asChild variant="outline">
                  <Link href="/register">Create a recruiter account</Link>
                </Button>
              }
            />
          </div>
        )}
      </section>

      {/* Hiring companies */}
      {companies.length > 0 && (
        <section className="border-y border-border bg-card/50">
          <div className="container-page py-16 sm:py-20">
            <SectionHeading
              eyebrow="The teams behind the roles"
              title="Small teams, clear intent"
              description="Browse the companies currently hiring and see every role they have open."
              action={{ href: '/companies', label: 'All companies' }}
            />
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {companies.slice(0, 4).map((company) => (
                <CompanyCard key={company.id} company={company} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* How it works */}
      <section className="container-page py-16 sm:py-20">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              How CareerLine works
            </p>
            <h2 className="mt-3 text-balance font-display text-3xl leading-[1.08] text-foreground sm:text-4xl">
              A hiring experience that respects your time.
            </h2>
            <p className="mt-4 max-w-md text-pretty text-sm leading-relaxed text-muted-foreground">
              No endless feeds, no sponsored listings, no black-hole
              applications. Just a short, honest pipeline between candidates and
              the people doing the hiring.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild>
                <Link href="/register">Create your account</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/jobs">Browse open roles</Link>
              </Button>
            </div>

            <div className="relative mt-7 overflow-hidden rounded-2xl border border-border bg-muted">
              <ArtworkImage
                src={artwork.interview.src}
                alt={artwork.interview.alt}
                width={artwork.interview.width}
                height={artwork.interview.height}
                sizes="(min-width: 1024px) 38vw, 100vw"
                className="h-56 w-full object-cover object-center sm:h-72"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent"
              />
              <div className="absolute inset-x-3 bottom-3 rounded-lg bg-card/95 p-3 shadow-sm backdrop-blur">
                <p className="text-xs font-semibold text-foreground">
                  The conversation is the point
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                  Real hiring managers, visible status, no sponsored noise.
                </p>
              </div>
            </div>
          </div>

          <ol className="space-y-4">
            {steps.map((step) => (
              <li
                key={step.number}
                className="flex gap-4 rounded-xl border border-border bg-card p-5 shadow-xs sm:p-6"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent font-mono text-xs font-semibold text-accent-foreground">
                  {step.number}
                </span>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-foreground">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Recruiter band */}
      <section className="container-page pb-16 sm:pb-20">
        <div className="overflow-hidden rounded-2xl border border-border bg-sand text-sand-foreground">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_0.9fr]">
            <div className="p-8 sm:p-10 lg:p-12 xl:p-14">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                For hiring teams
              </p>
              <h2 className="mt-3 max-w-xl text-balance font-display text-3xl leading-[1.08] sm:text-4xl">
                Publish a role. Review real applications. Decide faster.
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-sand-foreground/80">
                Build your company profile, publish drafts when you are ready,
                and move candidates through a clear pipeline — all from one
                workspace.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button asChild>
                  <Link href="/register?role=recruiter">Start hiring</Link>
                </Button>
                <Button asChild variant="outline" className="bg-transparent">
                  <Link href="/companies">See who is hiring</Link>
                </Button>
              </div>

              <ul className="mt-7 grid grid-cols-1 gap-2.5 text-sm sm:grid-cols-2 lg:grid-cols-1">
                {[
                  { icon: Building2, label: 'One company profile, editable anytime' },
                  { icon: BriefcaseBusiness, label: 'Draft, publish, and close roles' },
                  { icon: Users, label: 'Candidate pipeline with status updates' },
                  { icon: CheckCircle2, label: 'No third-party recruiter spam' },
                ].map((item) => (
                  <li
                    key={item.label}
                    className="flex items-center gap-3 rounded-lg border border-sand-foreground/15 bg-background/50 px-4 py-3"
                  >
                    <item.icon className="h-4 w-4 shrink-0 text-primary" />
                    <span className="text-sand-foreground">{item.label}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative min-h-[240px] lg:min-h-full">
              <ArtworkImage
                src={artwork.recruiterTeam.src}
                alt={artwork.recruiterTeam.alt}
                width={artwork.recruiterTeam.width}
                height={artwork.recruiterTeam.height}
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="absolute inset-0 h-full w-full object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent lg:bg-gradient-to-r lg:from-sand lg:via-sand/10 lg:to-transparent"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Industries */}
      {industries.length > 0 && (
        <section className="border-t border-border bg-card/60">
          <div className="container-page py-12">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                <Sparkles className="h-4 w-4 text-primary" />
                Browse by discipline
              </div>
              <div className="flex flex-wrap gap-2">
                {industries.map((industry) => (
                  <Link
                    key={industry}
                    href={`/jobs?q=${encodeURIComponent(industry)}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
                  >
                    <MapPin className="h-3 w-3" />
                    {industry}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
