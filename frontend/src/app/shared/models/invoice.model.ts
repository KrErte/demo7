import { Client } from './client.model';
import { Company } from './company.model';

export type InvoiceStatus = 'DRAFT' | 'SENT' | 'PAID' | 'OVERDUE' | 'CANCELLED';

export interface InvoiceLine {
  id?: number;
  lineNumber?: number;
  description: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  vatRate: number;
  total?: number;
}

export interface Invoice {
  id: number;
  invoiceNumber: string;
  companyId: number;
  clientId: number;
  company?: Company;
  client?: Client;
  issueDate: string;
  dueDate: string;
  subtotal: number;
  vatAmount: number;
  total: number;
  status: InvoiceStatus;
  notes?: string;
  lines: InvoiceLine[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateInvoiceRequest {
  companyId: number;
  clientId: number;
  invoiceNumber?: string;
  issueDate: string;
  dueDate: string;
  notes?: string;
  lines: InvoiceLine[];
}

export interface DashboardSummary {
  draftCount: number;
  sentCount: number;
  paidCount: number;
  overdueCount: number;
  pendingTotal: number;
  paidTotal: number;
  overdueTotal: number;
}
