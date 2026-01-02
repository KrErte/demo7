export interface Client {
  id: number;
  companyId: number;
  name: string;
  regCode?: string;
  vatNumber?: string;
  email?: string;
  address?: string;
  phone?: string;
  createdAt: string;
  updatedAt: string;
}
