import type { Request, Response } from 'express';
import status from 'http-status';
import { catchAsync } from '../../utils/catchAsync.ts';
import { sendResponse } from '../../utils/sendResponse.ts';
import type {
  CreateCompanyPayload,
  UpdateCompanyPayload,
} from './company.interface.ts';
import { companyService } from './company.service.ts';

const createCompany = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const payload = req.body as CreateCompanyPayload;
    const company = await companyService.createCompany(req.user!.id, payload);

    sendResponse(res, {
      statusCode: status.CREATED,
      message: 'Company created successfully',
      data: company,
    });
  },
);

const getMyCompany = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const company = await companyService.getMyCompany(req.user!.id);

    sendResponse(res, {
      statusCode: status.OK,
      message: 'Company retrieved successfully',
      data: company,
    });
  },
);

const updateMyCompany = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const payload = req.body as UpdateCompanyPayload;
    const company = await companyService.updateMyCompany(req.user!.id, payload);

    sendResponse(res, {
      statusCode: status.OK,
      message: 'Company updated successfully',
      data: company,
    });
  },
);

export const companyController = {
  createCompany,
  getMyCompany,
  updateMyCompany,
};
