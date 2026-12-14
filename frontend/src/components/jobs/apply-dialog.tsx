'use client';

import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, Send } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { applyBackendFieldErrors } from '@/lib/api-client';
import { applicationService } from '@/services/application.service';

const applySchema = z.object({
  coverLetter: z
    .string()
    .max(5000, 'Cover note must be 5,000 characters or fewer')
    .optional()
    .or(z.literal('')),
  resumeUrl: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || /^https?:\/\/\S+$/i.test(value),
      'Enter a full URL starting with http:// or https://',
    )
    .optional(),
});

type ApplyFormValues = z.infer<typeof applySchema>;

interface ApplyDialogProps {
  jobId: string;
  jobTitle: string;
  defaultResumeUrl?: string | null;
}

export function ApplyDialog({
  jobId,
  jobTitle,
  defaultResumeUrl,
}: ApplyDialogProps) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ApplyFormValues>({
    resolver: zodResolver(applySchema),
    defaultValues: {
      coverLetter: '',
      resumeUrl: defaultResumeUrl ?? '',
    },
  });

  const onSubmit = async (values: ApplyFormValues) => {
    try {
      await applicationService.applyForJob({
        jobId,
        coverLetter: values.coverLetter?.trim() || undefined,
        resumeUrl: values.resumeUrl?.trim() || undefined,
      });

      setSubmitted(true);
      toast.success('Application submitted', {
        description: `Your application for ${jobTitle} is now with the hiring team.`,
      });
      reset({ coverLetter: '', resumeUrl: defaultResumeUrl ?? '' });
      setOpen(false);
      router.refresh();
    } catch (cause: unknown) {
      applyBackendFieldErrors(cause, setError, ['coverLetter', 'resumeUrl']);
      toast.error(
        cause instanceof Error ? cause.message : 'Could not submit application',
      );
    }
  };

  if (submitted) {
    return (
      <Button disabled className="w-full">
        Application submitted
      </Button>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="w-full" size="lg">
          Apply for this role
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Apply for {jobTitle}</DialogTitle>
          <DialogDescription>
            Add an optional cover note and confirm the resume link the hiring
            team should review. You can only apply to a role once.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="coverLetter">Cover note (optional)</Label>
            <Textarea
              id="coverLetter"
              rows={6}
              placeholder="Why this role, and what you would bring to it?"
              aria-invalid={Boolean(errors.coverLetter)}
              aria-describedby={
                errors.coverLetter ? 'coverLetter-error' : undefined
              }
              {...register('coverLetter')}
            />
            {errors.coverLetter && (
              <p id="coverLetter-error" className="text-xs text-destructive">
                {errors.coverLetter.message}
              </p>
            )}
            <p className="text-xs text-muted-foreground">
              Maximum 5,000 characters.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="resumeUrl">Resume URL (optional)</Label>
            <Input
              id="resumeUrl"
              type="url"
              placeholder="https://example.com/your-resume.pdf"
              aria-invalid={Boolean(errors.resumeUrl)}
              aria-describedby={
                errors.resumeUrl ? 'resumeUrl-error' : undefined
              }
              {...register('resumeUrl')}
            />
            {errors.resumeUrl && (
              <p id="resumeUrl-error" className="text-xs text-destructive">
                {errors.resumeUrl.message}
              </p>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Submitting
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Submit application
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
