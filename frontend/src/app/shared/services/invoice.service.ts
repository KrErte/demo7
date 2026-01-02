import { Injectable, inject, signal } from '@angular/core';
import { HttpParams } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { ApiService, Page } from './api.service';
import { Invoice, CreateInvoiceRequest, InvoiceStatus, DashboardSummary } from '../models';

@Injectable({
  providedIn: 'root'
})
export class InvoiceService {
  private api = inject(ApiService);

  invoices = signal<Invoice[]>([]);
  selectedInvoice = signal<Invoice | null>(null);
  isLoading = signal(false);
  dashboardSummary = signal<DashboardSummary | null>(null);

  getInvoices(companyId: number, page = 0, size = 20, status?: InvoiceStatus): Observable<Page<Invoice>> {
    let params = new HttpParams()
      .set('companyId', companyId)
      .set('page', page)
      .set('size', size);

    if (status) {
      params = params.set('status', status);
    }

    this.isLoading.set(true);
    return this.api.get<Page<Invoice>>('/invoices', params).pipe(
      tap(response => {
        this.invoices.set(response.content);
        this.isLoading.set(false);
      })
    );
  }

  getInvoice(id: number): Observable<Invoice> {
    this.isLoading.set(true);
    return this.api.get<Invoice>(`/invoices/${id}`).pipe(
      tap(invoice => {
        this.selectedInvoice.set(invoice);
        this.isLoading.set(false);
      })
    );
  }

  getInvoiceXml(id: number): Observable<string> {
    return this.api.get<string>(`/invoices/${id}/xml`);
  }

  createInvoice(request: CreateInvoiceRequest): Observable<Invoice> {
    return this.api.post<Invoice>('/invoices', request);
  }

  updateStatus(id: number, status: InvoiceStatus): Observable<Invoice> {
    return this.api.put<Invoice>(`/invoices/${id}/status`, { status });
  }

  deleteInvoice(id: number): Observable<void> {
    return this.api.delete<void>(`/invoices/${id}`);
  }

  getDashboardSummary(companyId: number): Observable<DashboardSummary> {
    const params = new HttpParams().set('companyId', companyId);
    return this.api.get<DashboardSummary>('/dashboard/summary', params).pipe(
      tap(summary => this.dashboardSummary.set(summary))
    );
  }

  getOverdueInvoices(companyId: number): Observable<Invoice[]> {
    const params = new HttpParams().set('companyId', companyId);
    return this.api.get<Invoice[]>('/dashboard/overdue', params);
  }
}
