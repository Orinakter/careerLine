'use client';

import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Loader2, LogIn } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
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
import { authService } from '@/services/auth.service';

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginValues = z.infer<typeof loginSchema>;

const demoAccounts = [
  { label: 'Candidate', email: 'alex@example.com' },
  { label: 'Recruiter', email: 'lena@northwind.studio' },
  { label: 'Admin', email: 'admin@careerline.dev' },
];

export function LoginForm({ nextPath }: { nextPath: string | null }) {
  const router = useRouter();
  const { user, isLoading, setUser } = useAuth();
  const [formError, setFormError] = React.useState<string | null>(null);
  const [showPassword, setShowPassword] = React.useState(false);

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const destination = React.useMemo(
    () => (user ? nextPath ?? getDashboardPathForRole(user.role) : null),
    [user, nextPath],
  );

  React.useEffect(() => {
    if (!isLoading && destination) {
      router.replace(destination);
    }
  }, [isLoading, destination, router]);

  const onSubmit = async (values: LoginValues) => {
    setFormError(null);
    try {
      const result = await authService.login(values);
      setUser(result.user);
      toast.success(`Welcome back, ${result.user.name.split(' ')[0]}`);
      router.replace(nextPath ?? getDashboardPathForRole(result.user.role));
      router.refresh();
    } catch (cause: unknown) {
      applyBackendFieldErrors(cause, setError, ['email', 'password']);
      if (cause instanceof ApiClientError) {
        setFormError(
          cause.statusCode === 401
            ? 'That email and password combination did not match an account.'
            : cause.message,
        );
      } else {
        setFormError('Something went wrong while signing in. Please try again.');
      }
    }
  };

  const fillDemo = (email: string) => {
    setValue('email', email, { shouldValidate: true });
    setValue('password', 'Password123!', { shouldValidate: true });
  };

  if (isLoading) {
    return (
      <div className="space-y-4" aria-busy="true">
        <div className="h-8 w-40 animate-pulse rounded-md bg-muted" />
        <div className="h-4 w-64 animate-pulse rounded-md bg-muted" />
        <div className="h-11 w-full animate-pulse rounded-lg bg-muted" />
        <div className="h-11 w-full animate-pulse rounded-lg bg-muted" />
        <div className="h-10 w-full animate-pulse rounded-lg bg-muted" />
      </div>
    );
  }

  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
        Welcome back
      </p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
        Sign in to CareerLine
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Continue to your dashboard, applications, or hiring pipeline.
      </p>

      {formError && (
        <InlineAlert variant="error" className="mt-5">
          {formError}
        </InlineAlert>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
        <div className="space-y-2">
          <Label htmlFor="email">Email address</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'login-email-error' : undefined}
            {...register('email')}
          />
          {errors.email && (
            <p id="login-email-error" className="text-xs text-destructive">
              {errors.email.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
          </div>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Your password"
              className="pr-10"
              aria-invalid={Boolean(errors.password)}
              aria-describedby={
                errors.password ? 'login-password-error' : undefined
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
            <p id="login-password-error" className="text-xs text-destructive">
              {errors.password.message}
            </p>
          )}
        </div>

        <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Signing in
            </>
          ) : (
            <>
              <LogIn className="h-4 w-4" />
              Sign in
            </>
          )}
        </Button>
      </form>

      <p className="mt-5 text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{' '}
        <Link
          href={
            nextPath
              ? `/register?next=${encodeURIComponent(nextPath)}`
              : '/register'
          }
          className="font-semibold text-primary hover:underline"
        >
          Create one
        </Link>
      </p>

      {process.env.NODE_ENV !== 'production' && (
        <details className="mt-8 rounded-xl border border-border bg-card p-4">
          <summary className="cursor-pointer text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Local demo accounts
          </summary>
          <p className="mt-2 text-xs text-muted-foreground">
            Seeded test data. Shared password:{' '}
            <code className="font-mono text-foreground">Password123!</code>
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {demoAccounts.map((account) => (
              <Button
                key={account.email}
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fillDemo(account.email)}
              >
                {account.label}
              </Button>
            ))}
          </div>
        </details>
      )}
    </div>
  );
}
