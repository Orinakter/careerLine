'use client';

import * as React from 'react';
import { Building2, Search } from 'lucide-react';
import { CompanyCard } from '@/components/companies/company-card';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { DerivedCompany } from '@/lib/utils';

export function CompaniesDirectory({ companies }: { companies: DerivedCompany[] }) {
  const [query, setQuery] = React.useState('');

  const filtered = React.useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return companies;
    return companies.filter((company) =>
      [company.name, company.industry, company.location, company.website]
        .filter(Boolean)
        .some((value) => value!.toLowerCase().includes(needle)),
    );
  }, [companies, query]);

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <label htmlFor="company-search" className="sr-only">
            Search companies
          </label>
          <Input
            id="company-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by company, industry, or city"
            className="h-11 pl-10"
          />
        </div>
        <p className="text-sm text-muted-foreground">
          <span className="font-mono font-semibold text-foreground">
            {filtered.length}
          </span>{' '}
          {filtered.length === 1 ? 'company' : 'companies'}
        </p>
      </div>

      {filtered.length > 0 ? (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((company) => (
            <CompanyCard key={company.id} company={company} />
          ))}
        </div>
      ) : (
        <div className="mt-6">
          <EmptyState
            icon={<Building2 className="h-5 w-5" />}
            title="No companies match that search"
            description="Try a different industry, city, or company name."
            action={
              <Button variant="outline" onClick={() => setQuery('')}>
                Clear search
              </Button>
            }
          />
        </div>
      )}
    </div>
  );
}
