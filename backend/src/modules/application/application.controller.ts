import type { Request, Response } from 'express';
import status from 'http-status';
import { catchAsync } from '../../utils/catchAsync.ts';
import { sendResponse } from '../../utils/sendResponse.ts';
import type {
  ApplyForJobPayload,
  UpdateApplicationStatusPayload,
} from './application.interface.ts';
import { applicationService } from './application.service.ts';

const applyForJob = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const payload = req.body as ApplyForJobPayload;
    const application = await applicationService.applyForJob(
      req.user!.id,
      payload,
    );

    sendResponse(res, {
      statusCode: status.CREATED,
      message: 'Application submitted successfully',
      data: application,
    });
  },
);

const getMyApplications = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const applications = await applicationService.getMyApplications(
      req.user!.id,
    );

    sendResponse(res, {
      statusCode: status.OK,
      message: 'Applications retrieved successfully',
      data: applications,
    });
  },
);

const getRecruiterApplications = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const applications = await applicationService.getRecruiterApplications(
      req.user!.id,
      req.user!.role,
    );

    sendResponse(res, {
      statusCode: status.OK,
      message: 'Recruiter job applications retrieved successfully',
      data: applications,
    });
  },
);

const updateApplicationStatus = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const payload = req.body as UpdateApplicationStatusPayload;
    const updatedApplication = await applicationService.updateApplicationStatus(
      String(req.params.id),
      req.user!.id,
      req.user!.role,
      payload.status,
    );

    sendResponse(res, {
      statusCode: status.OK,
      message: 'Application status updated successfully',
      data: updatedApplication,
    });
  },
);

export const applicationController = {
  applyForJob,
  getMyApplications,
  getRecruiterApplications,
  updateApplicationStatus,
};
