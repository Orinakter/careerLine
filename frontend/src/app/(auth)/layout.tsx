import { BriefcaseBusiness, CheckCircle2, Sparkles } from 'lucide-react';
import { ArtworkImage } from '@/components/shared/artwork-image';
import Link from 'next/link';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { artwork } from '@/lib/imagery';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden border-r border-border bg-[#0b120f] lg:flex lg:flex-col lg:justify-between lg:p-10 xl:p-14">
        <ArtworkImage
          src={artwork.authWorkspace.src}
          alt={artwork.authWorkspace.alt}
          fill
          priority
          sizes="(min-width: 1024px) 52vw, 100vw"
          className="object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/60 to-black/25"
        />

        <div className="relative z-10">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-base font-bold tracking-tight text-white"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15 text-white ring-1 ring-white/25 backdrop-blur-sm">
              <BriefcaseBusiness className="h-5 w-5" />
            </span>
            CareerLine
          </Link>

          <div className="mt-20 max-w-md xl:mt-28">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 text-emerald-300" />
              A calmer hiring pipeline
            </div>
            <p className="mt-6 font-display text-4xl leading-[1.08] text-white xl:text-5xl">
              Good work starts with a{' '}
              <span className="italic text-emerald-300">clear conversation.</span>
            </p>
            <p className="mt-5 text-sm leading-relaxed text-white/70">
              One account holds your profile, applications, and hiring pipeline.
              No sponsored noise, no duplicate listings.
            </p>
          </div>
        </div>

        <div className="relative z-10">
          <ul className="space-y-3 text-sm">
            {[
              'Apply once — your profile travels with every application',
              'See where every application actually stands',
              'Recruiters manage real candidates, not spreadsheets',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                <span className="text-white/85">{item}</span>
              </li>
            ))}
          </ul>
          <p className="mt-8 border-t border-white/15 pt-4 text-xs text-white/50">
            CareerLine · Local development environment
          </p>
        </div>
      </aside>

      <div className="flex min-h-screen flex-col">
        <header className="flex h-16 items-center justify-between px-4 sm:px-8">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm font-bold text-foreground lg:invisible"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <BriefcaseBusiness className="h-4 w-4" />
            </span>
            CareerLine
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/jobs"
              className="text-sm font-medium text-muted-foreground hover:text-foreground"
            >
              Browse jobs
            </Link>
            <ThemeToggle />
          </div>
        </header>

        <main className="flex flex-1 items-center justify-center px-4 py-8 sm:px-8">
          <div className="w-full max-w-md">{children}</div>
        </main>

        <footer className="px-4 py-4 text-center text-xs text-muted-foreground sm:px-8">
          © {new Date().getFullYear()} CareerLine
        </footer>
      </div>
    </div>
  );
}
