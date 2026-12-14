'use client';

import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { BriefcaseBusiness, Eye, EyeOff, Loader2, UserPlus, Users } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import {
  getDashboardPathForRole,
  useAuth,
} from '@/components/providers/auth-provider';
import { InlineAlert } from '@/components/shared/inline-alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ApiClientError, applyBackendFieldErrors } from '@/lib/api-client';
import { cn } from '@/lib/utils';
import { authService } from '@/services/auth.service';

const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Name must be at least 2 characters')
      .max(100, 'Name must be 100 characters or fewer'),
    email: z.string().trim().email('Enter a valid email address'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(72, 'Password must be 72 characters or fewer'),
    confirmPassword: z.string().min(1, 'Confirm your password'),
    role: z.enum(['CANDIDATE', 'RECRUITER']),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type RegisterValues = z.infer<typeof registerSchema>;

export function RegisterForm({
  initialRole = 'CANDIDATE',
  nextPath,
}: {
  initialRole?: 'CANDIDATE' | 'RECRUITER';
  nextPath: string | null;
}) {
  const router = useRouter();
  const { user, isLoading, setUser } = useAuth();
  const [formError, setFormError] = React.useState<string | null>(null);
  const [showPassword, setShowPassword] = React.useState(false);

  const {
    register,
    handleSubmit,
    control,
    setError,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      role: initialRole,
    },
  });

  const role = useWatch({ control, name: 'role' });

  const destination = React.useMemo(
    () => (user ? getDashboardPathForRole(user.role) : null),
    [user],
  );

  React.useEffect(() => {
    if (!isLoading && destination) {
      router.replace(destination);
    }
  }, [isLoading, destination, router]);

  const onSubmit = async (values: RegisterValues) => {
    setFormError(null);
    try {
      const result = await authService.register({
        name: values.name,
        email: values.email,
        password: values.password,
        role: values.role,
      });
      setUser(result.user);
      toast.success('Account created', {
        description:
          result.user.role === 'RECRUITER'
            ? 'Set up your company profile to publish your first role.'
            : 'Your profile is ready. Start browsing open roles.',
      });
      router.replace(
        nextPath ??
          (result.user.role === 'RECRUITER'
            ? '/dashboard/recruiter/company'
            : getDashboardPathForRole(result.user.role)),
      );
      router.refresh();
    } catch (cause: unknown) {
      applyBackendFieldErrors(cause, setError, [
        'name',
        'email',
        'password',
        'role',
      ]);
      if (cause instanceof ApiClientError) {
        setFormError(
          cause.statusCode === 409
            ? 'An account already exists with that email address.'
            : cause.message,
        );
      } else {
        setFormError(
          'Something went wrong while creating your account. Please try again.',
        );
      }
    }
  };

  if (isLoading || user) {
    return (
      <div className="space-y-4" aria-busy="true">
        <div className="h-8 w-52 animate-pulse rounded-md bg-muted" />
        <div className="h-4 w-72 animate-pulse rounded-md bg-muted" />
        <div className="h-24 w-full animate-pulse rounded-xl bg-muted" />
        <div className="h-11 w-full animate-pulse rounded-lg bg-muted" />
        <div className="h-11 w-full animate-pulse rounded-lg bg-muted" />
      </div>
    );
  }

  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
        Get started
      </p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
        Create your CareerLine account
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Choose how you want to use the platform. You can browse either way; the
        role determines your workspace.
      </p>

      {formError && (
        <InlineAlert variant="error" className="mt-5">
          {formError}
        </InlineAlert>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium text-foreground">
            I&apos;m joining as
          </legend>
          <div className="grid grid-cols-2 gap-2">
            {[
              {
                value: 'CANDIDATE' as const,
                label: 'Candidate',
                description: 'Find and apply for roles',
                icon: Users,
              },
              {
                value: 'RECRUITER' as const,
                label: 'Recruiter',
                description: 'Post roles and hire',
                icon: BriefcaseBusiness,
              },
            ].map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() =>
                  setValue('role', option.value, { shouldValidate: true })
                }
                aria-pressed={role === option.value}
                className={cn(
                  'flex flex-col items-start gap-1 rounded-xl border p-3.5 text-left transition-colors',
                  role === option.value
                    ? 'border-primary bg-accent/60 ring-1 ring-primary/30'
                    : 'border-border bg-card hover:bg-secondary/40',
                )}
              >
                <option.icon
                  className={cn(
                    'h-4 w-4',
                    role === option.value
                      ? 'text-primary'
                      : 'text-muted-foreground',
                  )}
                />
                <span className="text-sm font-semibold text-foreground">
                  {option.label}
                </span>
                <span className="text-[11px] leading-tight text-muted-foreground">
                  {option.description}
                </span>
              </button>
            ))}
          </div>
          <input type="hidden" {...register('role')} />
        </fieldset>

        <div className="space-y-2">
          <Label htmlFor="name">Full name</Label>
          <Input
            id="name"
            autoComplete="name"
            placeholder="Alex Rivera"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'register-name-error' : undefined}
            {...register('name')}
          />
          {errors.name && (
            <p id="register-name-error" className="text-xs text-destructive">
              {errors.name.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="register-email">Email address</Label>
          <Input
            id="register-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={
              errors.email ? 'register-email-error' : undefined
            }
            {...register('email')}
          />
          {errors.email && (
            <p id="register-email-error" className="text-xs text-destructive">
              {errors.email.message}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="register-password">Password</Label>
            <div className="relative">
              <Input
                id="register-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="At least 8 characters"
                className="pr-10"
                aria-invalid={Boolean(errors.password)}
                aria-describedby={
                  errors.password ? 'register-password-error' : undefined
                }
                {...register('password')}
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-sm p-1 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            {errors.password && (
              <p
                id="register-password-error"
                className="text-xs text-destructive"
              >
                {errors.password.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirm password</Label>
            <Input
              id="confirmPassword"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Repeat your password"
              aria-invalid={Boolean(errors.confirmPassword)}
              aria-describedby={
                errors.confirmPassword
                  ? 'register-confirm-error'
                  : undefined
              }
              {...register('confirmPassword')}
            />
            {errors.confirmPassword && (
              <p id="register-confirm-error" className="text-xs text-destructive">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>
        </div>

        <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Creating account
            </>
          ) : (
            <>
              <UserPlus className="h-4 w-4" />
              Create account
            </>
          )}
        </Button>
      </form>

      <p className="mt-5 text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link
          href={
            nextPath ? `/login?next=${encodeURIComponent(nextPath)}` : '/login'
          }
          className="font-semibold text-primary hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
