'use client';

import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowLeft,
  BriefcaseBusiness,
  Loader2,
  Save,
  Send,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { InlineAlert } from '@/components/shared/inline-alert';
import { PageHeader } from '@/components/shared/page-header';
import { JobStatusBadge } from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { applyBackendFieldErrors } from '@/lib/api-client';
import {
  JOB_STATUS_OPTIONS,
  JOB_TYPE_OPTIONS,
  WORKPLACE_TYPE_OPTIONS,
} from '@/lib/constants';
import { formatSalaryRange } from '@/lib/utils';
import { jobService } from '@/services/job.service';
import type { Job, JobStatus } from '@/types/api';

const integerField = z
  .string()
  .trim()
  .refine(
    (value) => value === '' || (/^\d+$/.test(value) && Number(value) >= 0),
    'Enter a whole number of 0 or more',
  );

const jobSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3, 'Title must be at least 3 characters')
      .max(150, 'Title must be 150 characters or fewer'),
    description: z
      .string()
      .trim()
      .min(10, 'Description must be at least 10 characters')
      .max(10000, 'Description must be 10,000 characters or fewer'),
    location: z
      .string()
      .trim()
      .min(2, 'Location must be at least 2 characters')
      .max(150, 'Location must be 150 characters or fewer'),
    jobType: z.enum(['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP']),
    workplaceType: z.enum(['ONSITE', 'REMOTE', 'HYBRID']),
    status: z.enum(['DRAFT', 'PUBLISHED', 'CLOSED']),
    salaryMin: integerField,
    salaryMax: integerField,
  })
  .refine(
    (values) =>
      values.salaryMin === '' ||
      values.salaryMax === '' ||
      Number(values.salaryMax) >= Number(values.salaryMin),
    {
      message: 'Maximum salary must be greater than or equal to the minimum',
      path: ['salaryMax'],
    },
  );

type JobFormValues = z.infer<typeof jobSchema>;

export function JobForm({ job }: { job?: Job }) {
  const router = useRouter();
  const isEditing = Boolean(job);
  const [formError, setFormError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<JobFormValues>({
    resolver: zodResolver(jobSchema),
    defaultValues: {
      title: job?.title ?? '',
      description: job?.description ?? '',
      location: job?.location ?? '',
      jobType: job?.jobType ?? 'FULL_TIME',
      workplaceType: job?.workplaceType ?? 'HYBRID',
      status: job?.status ?? 'DRAFT',
      salaryMin: job?.salaryMin != null ? String(job.salaryMin) : '',
      salaryMax: job?.salaryMax != null ? String(job.salaryMax) : '',
    },
  });

  const description = useWatch({ control, name: 'description' });
  const salaryMin = useWatch({ control, name: 'salaryMin' });
  const salaryMax = useWatch({ control, name: 'salaryMax' });
  const status = useWatch({ control, name: 'status' });

  const previewSalary = formatSalaryRange(
    salaryMin && /^\d+$/.test(salaryMin) ? Number(salaryMin) : null,
    salaryMax && /^\d+$/.test(salaryMax) ? Number(salaryMax) : null,
  );

  const onSubmit = async (values: JobFormValues) => {
    setFormError(null);

    const base = {
      title: values.title.trim(),
      description: values.description.trim(),
      location: values.location.trim(),
      jobType: values.jobType,
      workplaceType: values.workplaceType,
      status: values.status as JobStatus,
    };

    try {
      if (job) {
        await jobService.updateJob(job.id, {
          ...base,
          salaryMin: values.salaryMin === '' ? null : Number(values.salaryMin),
          salaryMax: values.salaryMax === '' ? null : Number(values.salaryMax),
        });
        toast.success('Job post updated', {
          description:
            values.status === 'PUBLISHED'
              ? 'Candidates can see the latest version immediately.'
              : 'Your changes are saved.',
        });
      } else {
        await jobService.createJob({
          ...base,
          ...(values.salaryMin !== ''
            ? { salaryMin: Number(values.salaryMin) }
            : {}),
          ...(values.salaryMax !== ''
            ? { salaryMax: Number(values.salaryMax) }
            : {}),
        });
        toast.success(
          values.status === 'PUBLISHED' ? 'Job published' : 'Draft created',
          {
            description:
              values.status === 'PUBLISHED'
                ? 'The role is now visible on the public job board.'
                : 'You can publish it from My Job Posts whenever you are ready.',
          },
        );
      }

      router.push('/dashboard/recruiter/jobs');
      router.refresh();
    } catch (cause: unknown) {
      applyBackendFieldErrors(cause, setError, [
        'title',
        'description',
        'location',
        'jobType',
        'workplaceType',
        'status',
        'salaryMin',
        'salaryMax',
      ]);
      setFormError(
        cause instanceof Error ? cause.message : 'Could not save the job post.',
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <PageHeader
          eyebrow={isEditing ? 'Edit job post' : 'Create job'}
          title={isEditing ? job!.title : 'Draft a new role'}
          description={
            isEditing
              ? 'Update the role details, compensation, or publishing status.'
              : 'Write the role once, clearly. You can keep it as a draft until you are ready to publish.'
          }
        />
        <Button asChild variant="outline" className="shrink-0">
          <Link href="/dashboard/recruiter/jobs">
            <ArrowLeft className="h-4 w-4" />
            Back to posts
          </Link>
        </Button>
      </div>

      {isEditing && job!.status !== 'PUBLISHED' && (
        <InlineAlert
          variant={job!.status === 'DRAFT' ? 'info' : 'warning'}
          title={
            job!.status === 'DRAFT'
              ? 'This role is still a draft'
              : 'This role is closed'
          }
        >
          {job!.status === 'DRAFT'
            ? 'Only you and administrators can see it. Set the status to Published when it is ready.'
            : 'It is hidden from the public board. Set the status to Published to reopen it.'}
        </InlineAlert>
      )}

      {formError && (
        <InlineAlert variant="error" title="The job post could not be saved">
          {formError}
        </InlineAlert>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="space-y-6">
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-base">Role basics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="job-title">Job title</Label>
                  <Input
                    id="job-title"
                    placeholder="Senior Product Designer"
                    aria-invalid={Boolean(errors.title)}
                    aria-describedby={errors.title ? 'job-title-error' : undefined}
                    {...register('title')}
                  />
                  {errors.title && (
                    <p id="job-title-error" className="text-xs text-destructive">
                      {errors.title.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="job-location">Location</Label>
                  <Input
                    id="job-location"
                    placeholder="Copenhagen, Denmark or Remote (Europe)"
                    aria-invalid={Boolean(errors.location)}
                    aria-describedby={
                      errors.location ? 'job-location-error' : undefined
                    }
                    {...register('location')}
                  />
                  {errors.location && (
                    <p
                      id="job-location-error"
                      className="text-xs text-destructive"
                    >
                      {errors.location.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="job-description">Description</Label>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {description?.length ?? 0}/10000
                    </span>
                  </div>
                  <Textarea
                    id="job-description"
                    rows={16}
                    placeholder={
                      'Describe the role, the team, and the work.\n\nWhat you will do\n- Own a clear area of the product\n- Work directly with engineering\n\nWhat we look for\n- Relevant experience\n- Clear communication'
                    }
                    aria-invalid={Boolean(errors.description)}
                    aria-describedby={
                      errors.description ? 'job-description-error' : undefined
                    }
                    {...register('description')}
                  />
                  {errors.description ? (
                    <p
                      id="job-description-error"
                      className="text-xs text-destructive"
                    >
                      {errors.description.message}
                    </p>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      Use a blank line between sections. Lines starting with
                      “-” render as a list on the public page.
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-base">Compensation</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="salary-min">Minimum (USD)</Label>
                    <Input
                      id="salary-min"
                      inputMode="numeric"
                      placeholder="78000"
                      aria-invalid={Boolean(errors.salaryMin)}
                      aria-describedby={
                        errors.salaryMin ? 'salary-min-error' : undefined
                      }
                      {...register('salaryMin')}
                    />
                    {errors.salaryMin && (
                      <p
                        id="salary-min-error"
                        className="text-xs text-destructive"
                      >
                        {errors.salaryMin.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="salary-max">Maximum (USD)</Label>
                    <Input
                      id="salary-max"
                      inputMode="numeric"
                      placeholder="98000"
                      aria-invalid={Boolean(errors.salaryMax)}
                      aria-describedby={
                        errors.salaryMax ? 'salary-max-error' : undefined
                      }
                      {...register('salaryMax')}
                    />
                    {errors.salaryMax && (
                      <p
                        id="salary-max-error"
                        className="text-xs text-destructive"
                      >
                        {errors.salaryMax.message}
                      </p>
                    )}
                  </div>
                </div>
                <div className="rounded-lg bg-secondary/50 px-3 py-2 text-xs text-muted-foreground">
                  Public preview:{' '}
                  <span className="font-mono font-semibold text-foreground">
                    {previewSalary}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Leave both empty if compensation is not disclosed. If both are
                  provided, the maximum must be greater than or equal to the
                  minimum.
                </p>
              </CardContent>
            </Card>
          </div>

          <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-base">Role settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="job-type">Employment type</Label>
                  <Controller
                    control={control}
                    name="jobType"
                    render={({ field }) => (
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <SelectTrigger id="job-type">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {JOB_TYPE_OPTIONS.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="workplace-type">Workplace</Label>
                  <Controller
                    control={control}
                    name="workplaceType"
                    render={({ field }) => (
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <SelectTrigger id="workplace-type">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {WORKPLACE_TYPE_OPTIONS.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="job-status">Status</Label>
                    <JobStatusBadge status={status} />
                  </div>
                  <Controller
                    control={control}
                    name="status"
                    render={({ field }) => (
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <SelectTrigger id="job-status">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {JOB_STATUS_OPTIONS.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  <p className="text-xs text-muted-foreground">
                    Draft roles are private. Published roles appear on the
                    public job board.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="space-y-3 p-5">
                <Button
                  type="submit"
                  className="w-full"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Saving
                    </>
                  ) : isEditing ? (
                    <>
                      <Save className="h-4 w-4" />
                      Save changes
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      {status === 'PUBLISHED' ? 'Publish role' : 'Create draft'}
                    </>
                  )}
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="w-full"
                >
                  <Link href="/dashboard/recruiter/jobs">Cancel</Link>
                </Button>
              </CardContent>
            </Card>

            <div className="rounded-xl border border-border bg-secondary/40 p-4 text-xs leading-relaxed text-muted-foreground">
              <p className="flex items-center gap-1.5 font-semibold text-foreground">
                <BriefcaseBusiness className="h-3.5 w-3.5 text-primary" />
                Writing a clear post
              </p>
              <ul className="mt-2 space-y-1.5">
                <li>Lead with the work, not the perks.</li>
                <li>Name the team and how it operates.</li>
                <li>Be specific about requirements.</li>
                <li>Publish compensation when you can.</li>
              </ul>
            </div>
          </aside>
        </div>
      </form>
    </div>
  );
}
