'use client';

import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Building2,
  Globe,
  Loader2,
  MapPin,
  Save,
  Sparkles,
} from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { InlineAlert } from '@/components/shared/inline-alert';
import { PageHeader } from '@/components/shared/page-header';
import { CompanyMark } from '@/components/shared/company-mark';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { useAsyncData } from '@/hooks/use-async-data';
import { ApiClientError, applyBackendFieldErrors } from '@/lib/api-client';
import { formatDate } from '@/lib/utils';
import { companyService } from '@/services/company.service';
import type { Company } from '@/types/api';

const companySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Company name must be at least 2 characters')
    .max(120, 'Company name must be 120 characters or fewer'),
  industry: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || (value.length >= 2 && value.length <= 100),
      'Industry must be between 2 and 100 characters',
    ),
  location: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || (value.length >= 2 && value.length <= 150),
      'Location must be between 2 and 150 characters',
    ),
  website: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || /^https?:\/\/\S+$/i.test(value),
      'Enter a full URL starting with http:// or https://',
    ),
  description: z
    .string()
    .max(2000, 'Description must be 2,000 characters or fewer'),
});

type CompanyValues = z.infer<typeof companySchema>;

function CompanyForm({ company }: { company: Company | null }) {
  const isEditing = Boolean(company);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [savedCompany, setSavedCompany] = React.useState<Company | null>(company);

  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<CompanyValues>({
    resolver: zodResolver(companySchema),
    defaultValues: {
      name: company?.name ?? '',
      industry: company?.industry ?? '',
      location: company?.location ?? '',
      website: company?.website ?? '',
      description: company?.description ?? '',
    },
  });

  const descriptionLength =
    useWatch({ control, name: 'description' })?.length ?? 0;

  const onSubmit = async (values: CompanyValues) => {
    setFormError(null);
    try {
      if (savedCompany) {
        const updated = await companyService.updateMyCompany({
          name: values.name.trim(),
          industry: values.industry.trim() || null,
          location: values.location.trim() || null,
          website: values.website.trim() || null,
          description: values.description.trim() || null,
        });
        setSavedCompany(updated);
      } else {
        const created = await companyService.createCompany({
          name: values.name.trim(),
          ...(values.industry.trim() ? { industry: values.industry.trim() } : {}),
          ...(values.location.trim() ? { location: values.location.trim() } : {}),
          ...(values.website.trim() ? { website: values.website.trim() } : {}),
          ...(values.description.trim()
            ? { description: values.description.trim() }
            : {}),
        });
        setSavedCompany(created);
      }
      toast.success(
        isEditing ? 'Company profile updated' : 'Company profile created',
        {
          description: isEditing
            ? 'Your changes are live on your public company page.'
            : 'You can now create and publish job posts.',
        },
      );
    } catch (cause: unknown) {
      applyBackendFieldErrors(cause, setError, [
        'name',
        'industry',
        'location',
        'website',
        'description',
      ]);
      setFormError(
        cause instanceof Error
          ? cause.message
          : 'Could not save the company profile.',
      );
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-base">
            {savedCompany ? 'Company details' : 'Create your company'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {formError && (
            <InlineAlert variant="error" className="mb-5" title="Could not save">
              {formError}
            </InlineAlert>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
            <div className="space-y-2">
              <Label htmlFor="company-name">Company name</Label>
              <Input
                id="company-name"
                placeholder="Northwind Studio"
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'company-name-error' : undefined}
                {...register('name')}
              />
              {errors.name && (
                <p id="company-name-error" className="text-xs text-destructive">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="company-industry">Industry</Label>
                <Input
                  id="company-industry"
                  placeholder="Design & Branding"
                  aria-invalid={Boolean(errors.industry)}
                  aria-describedby={
                    errors.industry ? 'company-industry-error' : undefined
                  }
                  {...register('industry')}
                />
                {errors.industry && (
                  <p
                    id="company-industry-error"
                    className="text-xs text-destructive"
                  >
                    {errors.industry.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="company-location">Headquarters</Label>
                <Input
                  id="company-location"
                  placeholder="Copenhagen, Denmark"
                  aria-invalid={Boolean(errors.location)}
                  aria-describedby={
                    errors.location ? 'company-location-error' : undefined
                  }
                  {...register('location')}
                />
                {errors.location && (
                  <p
                    id="company-location-error"
                    className="text-xs text-destructive"
                  >
                    {errors.location.message}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="company-website">Website</Label>
              <Input
                id="company-website"
                type="url"
                placeholder="https://yourcompany.com"
                aria-invalid={Boolean(errors.website)}
                aria-describedby={
                  errors.website ? 'company-website-error' : undefined
                }
                {...register('website')}
              />
              {errors.website ? (
                <p
                  id="company-website-error"
                  className="text-xs text-destructive"
                >
                  {errors.website.message}
                </p>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Shown on your public company page and on every job listing.
                </p>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="company-description">About the company</Label>
                <span className="font-mono text-[11px] text-muted-foreground">
                  {descriptionLength}/2000
                </span>
              </div>
              <Textarea
                id="company-description"
                rows={7}
                placeholder="What does your team build, how do you work, and what kind of people thrive there?"
                aria-invalid={Boolean(errors.description)}
                aria-describedby={
                  errors.description ? 'company-description-error' : undefined
                }
                {...register('description')}
              />
              {errors.description && (
                <p
                  id="company-description-error"
                  className="text-xs text-destructive"
                >
                  {errors.description.message}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 border-t border-border pt-5">
              <Button type="submit" disabled={isSubmitting || !isDirty}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    {savedCompany ? 'Save changes' : 'Create company'}
                  </>
                )}
              </Button>
              {savedCompany && !isDirty && (
                <span className="text-xs text-muted-foreground">
                  No unsaved changes
                </span>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      <aside className="space-y-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Live preview</CardTitle>
          </CardHeader>
          <CardContent>
            {savedCompany ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <CompanyMark name={savedCompany.name} size="lg" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {savedCompany.name}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {savedCompany.industry ?? 'Industry not set'}
                    </p>
                  </div>
                </div>
                <div className="space-y-1.5 text-xs text-muted-foreground">
                  <p className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5" />
                    {savedCompany.location ?? 'Location not set'}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Globe className="h-3.5 w-3.5" />
                    {savedCompany.website
                      ? savedCompany.website.replace(/^https?:\/\//, '')
                      : 'Website not set'}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 border-t border-border pt-3">
                  <Badge variant="success">Company saved</Badge>
                  <Badge variant="outline">
                    Added {formatDate(savedCompany.createdAt)}
                  </Badge>
                </div>
                <Button asChild variant="outline" size="sm" className="w-full">
                  <a
                    href={`/companies/${savedCompany.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View public page
                  </a>
                </Button>
              </div>
            ) : (
              <div className="flex flex-col items-center py-4 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                  <Building2 className="h-5 w-5" />
                </div>
                <p className="mt-3 text-sm font-semibold text-foreground">
                  No profile yet
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Your preview will appear here after you create the company.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="rounded-xl border border-border bg-secondary/40 p-4 text-xs leading-relaxed text-muted-foreground">
          <p className="flex items-center gap-1.5 font-semibold text-foreground">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            One company per recruiter
          </p>
          <p className="mt-1.5">
            The backend ties one company to your recruiter account. Job posts
            always inherit this profile.
          </p>
          <p className="mt-2">
            Public company pages are assembled from the job feed, so the
            description here is not yet rendered on the public directory.
          </p>
        </div>
      </aside>
    </div>
  );
}

export function CompanyProfileManager() {
  const { data: company, error, isLoading, reload } = useAsyncData(() =>
    companyService.getMyCompany().catch((cause: unknown) => {
      if (cause instanceof ApiClientError && cause.statusCode === 404) {
        return null;
      }
      throw cause;
    }),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Company profile"
        title={company ? 'Your company profile' : 'Set up your company'}
        description="This profile appears on every job you publish and on your public company page."
      />

      {error && (
        <InlineAlert
          variant="error"
          title="Company profile could not be loaded"
          action={
            <Button size="sm" variant="outline" onClick={reload}>
              Try again
            </Button>
          }
        >
          {error}
        </InlineAlert>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <Skeleton className="h-[32rem] w-full rounded-xl" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      ) : (
        <CompanyForm
          key={company?.id ?? 'new-company'}
          company={company ?? null}
        />
      )}
    </div>
  );
}
