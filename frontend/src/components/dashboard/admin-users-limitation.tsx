'use client';

import { KeyRound, Mail, ShieldAlert, UserRound } from 'lucide-react';
import { useAuth } from '@/components/providers/auth-provider';
import { InlineAlert } from '@/components/shared/inline-alert';
import { PageHeader } from '@/components/shared/page-header';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { API_LIMITATIONS } from '@/lib/constants';
import { formatDate, formatEnumLabel } from '@/lib/utils';

export function AdminUsersLimitation() {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Platform users"
        title="User directory"
        description="Platform-wide user management is not exposed by the backend API."
      />

      <InlineAlert
        variant="warning"
        title="This view is limited by the available API"
      >
        <p>
          The backend has no admin user-listing endpoint. Rather than displaying
          invented accounts, this page documents the gap and shows the one user
          record the API will confirm: your signed-in admin account.
        </p>
        <p className="mt-2 font-mono text-xs">
          Unavailable endpoint: {API_LIMITATIONS.adminUsers}
        </p>
      </InlineAlert>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-base">
              <UserRound className="h-4 w-4 text-primary" />
              Your admin account
            </CardTitle>
          </CardHeader>
          <CardContent>
            {user ? (
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent text-lg font-semibold text-accent-foreground">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-base font-semibold text-foreground">
                      {user.name}
                    </p>
                    <p className="truncate text-sm text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                </div>

                <dl className="grid grid-cols-1 gap-3 border-t border-border pt-4 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs text-muted-foreground">Role</dt>
                    <dd className="mt-1">
                      <Badge variant="accent">
                        {formatEnumLabel(user.role)}
                      </Badge>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">User ID</dt>
                    <dd className="mt-1 break-all font-mono text-xs text-foreground">
                      {user.id}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Joined</dt>
                    <dd className="mt-1 text-foreground">
                      {formatDate(user.createdAt)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Phone</dt>
                    <dd className="mt-1 text-foreground">
                      {user.phone ?? 'Not provided'}
                    </dd>
                  </div>
                </dl>
              </div>
            ) : (
              <div className="space-y-3">
                <Skeleton className="h-14 w-14 rounded-2xl" />
                <Skeleton className="h-5 w-48" />
                <Skeleton className="h-4 w-64" />
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm">
              <ShieldAlert className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              What is missing
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-xs leading-relaxed text-muted-foreground">
            <p>To build a full user directory, the backend would need:</p>
            <ul className="space-y-2">
              <li className="rounded-lg border border-border p-2.5">
                <span className="font-mono text-[11px] text-foreground">
                  GET /api/v1/admin/users
                </span>
                <p className="mt-1">Paginated users with role and status.</p>
              </li>
              <li className="rounded-lg border border-border p-2.5">
                <span className="font-mono text-[11px] text-foreground">
                  PATCH /api/v1/admin/users/:id
                </span>
                <p className="mt-1">Role or account-status changes.</p>
              </li>
            </ul>
            <p className="flex items-start gap-1.5 border-t border-border pt-3">
              <KeyRound className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              Admin authorization is enforced by the backend; the frontend route
              guard is only a usability layer.
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-secondary/30">
        <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
              <Mail className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">
                Need to manage a specific account?
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                There is currently no supported API path for this action. Use the
                database directly only if you have explicit operational access.
              </p>
            </div>
          </div>
          <Badge variant="outline" className="w-fit shrink-0">
            No frontend workaround
          </Badge>
        </CardContent>
      </Card>
    </div>
  );
}
