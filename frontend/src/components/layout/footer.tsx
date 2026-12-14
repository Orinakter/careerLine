import { BriefcaseBusiness } from 'lucide-react';
import Link from 'next/link';

export function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-card">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <Link
              href="/"
              className="flex items-center gap-2.5 text-base font-bold tracking-tight text-foreground"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <BriefcaseBusiness className="h-4 w-4" />
              </span>
              <span>CareerLine</span>
            </Link>
            <p className="text-sm leading-relaxed text-muted-foreground">
              A focused hiring platform connecting verified companies with
              ambitious candidates through transparent job pipelines.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-foreground">Explore</h4>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/jobs" className="hover:text-foreground">
                  Browse Open Roles
                </Link>
              </li>
              <li>
                <Link href="/companies" className="hover:text-foreground">
                  Hiring Companies
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-foreground">
              For Candidates
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/register" className="hover:text-foreground">
                  Create Candidate Account
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard/candidate/applications"
                  className="hover:text-foreground"
                >
                  Track Applications
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard/candidate/profile"
                  className="hover:text-foreground"
                >
                  Manage Profile
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-foreground">
              For Recruiters
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/register" className="hover:text-foreground">
                  Start Hiring
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard/recruiter/jobs/new"
                  className="hover:text-foreground"
                >
                  Post a Job
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard/recruiter/applications"
                  className="hover:text-foreground"
                >
                  Review Applicants
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} CareerLine. All rights reserved.</p>
          <p>Connected to CareerLine REST API</p>
        </div>
      </div>
    </footer>
  );
}
