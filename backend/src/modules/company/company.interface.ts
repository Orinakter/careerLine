export interface CreateCompanyPayload {
  name: string;
  description?: string;
  website?: string;
  location?: string;
  industry?: string;
}

export interface UpdateCompanyPayload {
  name?: string;
  description?: string | null;
  website?: string | null;
  location?: string | null;
  industry?: string | null;
}
