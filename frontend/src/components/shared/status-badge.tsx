import { Badge } from '@/components/ui/badge';
import { formatEnumLabel } from '@/lib/utils';
import type { ApplicationStatus, JobStatus } from '@/types/api';

export function JobStatusBadge({ status }: { status: JobStatus }) {
  const variant =
    status === 'PUBLISHED'
      ? 'success'
      : status === 'DRAFT'
        ? 'warning'
        : 'secondary';

  return <Badge variant={variant}>{formatEnumLabel(status)}</Badge>;
}

export function ApplicationStatusBadge({
  status,
}: {
  status: ApplicationStatus;
}) {
  const variant =
    status === 'ACCEPTED'
      ? 'success'
      : status === 'SHORTLISTED'
        ? 'accent'
        : status === 'REVIEWING'
          ? 'warning'
          : status === 'REJECTED'
            ? 'destructive'
            : 'secondary';

  return <Badge variant={variant}>{formatEnumLabel(status)}</Badge>;
}
