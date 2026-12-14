'use client';

import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { BadgeCheck, Loader2, Mail, Save } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { useAuth } from '@/components/providers/auth-provider';
import { InlineAlert } from '@/components/shared/inline-alert';
import { PageHeader } from '@/components/shared/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { applyBackendFieldErrors } from '@/lib/api-client';
import { formatDate, formatEnumLabel } from '@/lib/utils';
import { userService } from '@/services/user.service';

const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must be 100 characters or fewer'),
  phone: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || (value.length >= 5 && value.length <= 30),
      'Phone must be between 5 and 30 characters',
    ),
  bio: z.string().max(1000, 'Bio must be 1,000 characters or fewer'),
  resumeUrl: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || /^https?:\/\/\S+$/i.test(value),
      'Enter a full URL starting with http:// or https://',
    ),
});

type ProfileValues = z.infer<typeof profileSchema>;

export function CandidateProfileForm() {
  const { user, setUser } = useAuth();
  const [formError, setFormError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name ?? '',
      phone: user?.phone ?? '',
      bio: user?.bio ?? '',
      resumeUrl: user?.resumeUrl ?? '',
    },
  });

  const bioLength = useWatch({ control, name: 'bio' })?.length ?? 0;

  if (!user) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-16 w-72" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <Skeleton className="h-96 w-full rounded-xl" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  const onSubmit = async (values: ProfileValues) => {
    setFormError(null);
    try {
      const updated = await userService.updateMyProfile({
        name: values.name.trim(),
        phone: values.phone.trim() || null,
        bio: values.bio.trim() || null,
        resumeUrl: values.resumeUrl.trim() || null,
      });
      setUser(updated);
      toast.success('Profile updated', {
        description: 'Your changes are saved and will be used on future applications.',
      });
    } catch (cause: unknown) {
      applyBackendFieldErrors(cause, setError, [
        'name',
        'phone',
        'bio',
        'resumeUrl',
      ]);
      setFormError(
        cause instanceof Error ? cause.message : 'Could not save your profile.',
      );
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Candidate profile"
        title="Your professional profile"
        description="This information travels with every application. Keep it short, specific, and current."
      />

      {formError && (
        <InlineAlert variant="error" title="Profile could not be saved">
          {formError}
        </InlineAlert>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-base">Profile details</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
              <div className="space-y-2">
                <Label htmlFor="profile-name">Full name</Label>
                <Input
                  id="profile-name"
                  autoComplete="name"
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={
                    errors.name ? 'profile-name-error' : undefined
                  }
                  {...register('name')}
                />
                {errors.name && (
                  <p id="profile-name-error" className="text-xs text-destructive">
                    {errors.name.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="profile-phone">Phone number</Label>
                <Input
                  id="profile-phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="+1 415 555 0134"
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={
                    errors.phone ? 'profile-phone-error' : undefined
                  }
                  {...register('phone')}
                />
                {errors.phone ? (
                  <p id="profile-phone-error" className="text-xs text-destructive">
                    {errors.phone.message}
                  </p>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    Optional. Shared only with recruiters reviewing your
                    applications.
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="profile-bio">Short bio</Label>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {bioLength}/1000
                  </span>
                </div>
                <Textarea
                  id="profile-bio"
                  rows={6}
                  placeholder="What kind of work do you do, and what are you looking for next?"
                  aria-invalid={Boolean(errors.bio)}
                  aria-describedby={errors.bio ? 'profile-bio-error' : undefined}
                  {...register('bio')}
                />
                {errors.bio && (
                  <p id="profile-bio-error" className="text-xs text-destructive">
                    {errors.bio.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="profile-resume">Resume URL</Label>
                <Input
                  id="profile-resume"
                  type="url"
                  placeholder="https://example.com/your-resume.pdf"
                  aria-invalid={Boolean(errors.resumeUrl)}
                  aria-describedby={
                    errors.resumeUrl ? 'profile-resume-error' : undefined
                  }
                  {...register('resumeUrl')}
                />
                {errors.resumeUrl ? (
                  <p
                    id="profile-resume-error"
                    className="text-xs text-destructive"
                  >
                    {errors.resumeUrl.message}
                  </p>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    Link to a hosted PDF or your portfolio. It is used as the
                    default when you apply.
                  </p>
                )}
              </div>

              <div className="flex items-center gap-3 border-t border-border pt-5">
                <Button type="submit" disabled={isSubmitting || !isDirty}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Saving
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      Save changes
                    </>
                  )}
                </Button>
                {!isDirty && (
                  <p className="text-xs text-muted-foreground">
                    No unsaved changes
                  </p>
                )}
              </div>
            </form>
          </CardContent>
        </Card>

        <aside className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Account</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Email</p>
                  <p className="truncate font-medium text-foreground">
                    {user.email}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Role</p>
                  <Badge variant="accent" className="mt-1">
                    {formatEnumLabel(user.role)}
                  </Badge>
                </div>
              </div>
              <p className="border-t border-border pt-3 text-xs text-muted-foreground">
                Member since {formatDate(user.createdAt)}
              </p>
            </CardContent>
          </Card>

          <div className="rounded-xl border border-border bg-secondary/40 p-4 text-xs leading-relaxed text-muted-foreground">
            <p className="font-semibold text-foreground">What can be edited</p>
            <p className="mt-1.5">
              The API allows changes to your name, phone, bio, and resume link.
              Email address and account role are managed by the backend and
              cannot be edited from this form.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
