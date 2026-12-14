import status from 'http-status';
import type { Company } from '../../generated/prisma/client.ts';
import { prisma } from '../../lib/prisma.ts';
import { ApiError } from '../../utils/ApiError.ts';
import type {
  CreateCompanyPayload,
  UpdateCompanyPayload,
} from './company.interface.ts';

const createCompany = async (
  ownerId: string,
  payload: CreateCompanyPayload,
): Promise<Company> => {
  const existingCompany = await prisma.company.findUnique({
    where: { ownerId },
    select: { id: true },
  });

  if (existingCompany) {
    throw new ApiError(status.CONFLICT, 'You already have a registered company');
  }

  return prisma.company.create({
    data: {
      ...payload,
      ownerId,
    },
  });
};

const getMyCompany = async (ownerId: string): Promise<Company> => {
  const company = await prisma.company.findUnique({
    where: { ownerId },
  });

  if (!company) {
    throw new ApiError(status.NOT_FOUND, 'Company profile not found');
  }

  return company;
};

const updateMyCompany = async (
  ownerId: string,
  payload: UpdateCompanyPayload,
): Promise<Company> => {
  const existingCompany = await prisma.company.findUnique({
    where: { ownerId },
    select: { id: true },
  });

  if (!existingCompany) {
    throw new ApiError(status.NOT_FOUND, 'Company profile not found');
  }

  return prisma.company.update({
    where: { ownerId },
    data: payload,
  });
};

export const companyService = {
  createCompany,
  getMyCompany,
  updateMyCompany,
};
