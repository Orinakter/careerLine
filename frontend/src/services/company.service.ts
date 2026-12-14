import { apiRequest } from '@/lib/api-client';
import type { Company } from '@/types/api';

export interface CreateCompanyInput {
  name: string;
  description?: string;
  website?: string;
  location?: string;
  industry?: string;
}

export interface UpdateCompanyInput {
  name?: string;
  description?: string | null;
  website?: string | null;
  location?: string | null;
  industry?: string | null;
}

export const companyService = {
  async createCompany(payload: CreateCompanyInput): Promise<Company> {
    const response = await apiRequest<Company>('/api/v1/companies', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return response.data as Company;
  },

  async getMyCompany(): Promise<Company> {
    const response = await apiRequest<Company>('/api/v1/companies/me', {
      method: 'GET',
      cache: 'no-store',
    });
    return response.data as Company;
  },

  async updateMyCompany(payload: UpdateCompanyInput): Promise<Company> {
    const response = await apiRequest<Company>('/api/v1/companies/me', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
    return response.data as Company;
  },
};
