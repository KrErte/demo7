import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { InvoiceService, CompanyService } from '@shared/services';
import { Invoice, InvoiceStatus } from '@shared/models';

@Component({
  selector: 'app-invoice-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, CurrencyPipe, DatePipe],
  template: `
    <div class="page-container">
      <div class="flex justify-between items-center mb-6">
        <h1 class="page-title mb-0">Arved</h1>
        <a routerLink="/invoices/new"
           class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700">
          <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
          </svg>
          Uus arve
        </a>
      </div>

      <!-- Filters -->
      <div class="card mb-6">
        <div class="flex gap-4 items-center">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Staatus</label>
            <select [(ngModel)]="selectedStatus"
                    (ngModelChange)="onStatusChange()"
                    class="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm">
              <option [ngValue]="null">Kõik</option>
              <option value="DRAFT">Mustand</option>
              <option value="SENT">Saadetud</option>
              <option value="PAID">Makstud</option>
              <option value="OVERDUE">Üleaegne</option>
              <option value="CANCELLED">Tühistatud</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Invoice List -->
      @if (isLoading()) {
        <div class="flex justify-center py-12">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        </div>
      } @else {
        <div class="card overflow-hidden">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Arve nr</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Klient</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Kuupäev</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tähtaeg</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Staatus</th>
                <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Summa</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              @for (invoice of invoices(); track invoice.id) {
                <tr class="hover:bg-gray-50 cursor-pointer" [routerLink]="['/invoices', invoice.id]">
                  <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-primary-600">
                    {{ invoice.invoiceNumber }}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {{ invoice.client?.name }}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {{ invoice.issueDate | date:'dd.MM.yyyy' }}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {{ invoice.dueDate | date:'dd.MM.yyyy' }}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <span [class]="getStatusClass(invoice.status)">
                      {{ getStatusLabel(invoice.status) }}
                    </span>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right font-medium">
                    {{ invoice.total | currency:'EUR' }}
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="6" class="px-6 py-12 text-center text-gray-500">
                    Arveid ei leitud
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>
  `
})
export class InvoiceListComponent implements OnInit {
  private invoiceService = inject(InvoiceService);
  private companyService = inject(CompanyService);

  invoices = this.invoiceService.invoices;
  isLoading = this.invoiceService.isLoading;
  selectedStatus: InvoiceStatus | null = null;

  ngOnInit(): void {
    this.loadInvoices();
  }

  loadInvoices(): void {
    const company = this.companyService.currentCompany();
    if (!company) {
      this.companyService.getCompanies().subscribe(() => {
        this.fetchInvoices();
      });
    } else {
      this.fetchInvoices();
    }
  }

  private fetchInvoices(): void {
    const company = this.companyService.currentCompany();
    if (company) {
      this.invoiceService.getInvoices(company.id, 0, 50, this.selectedStatus ?? undefined).subscribe();
    }
  }

  onStatusChange(): void {
    this.fetchInvoices();
  }

  getStatusLabel(status: InvoiceStatus): string {
    const labels: Record<InvoiceStatus, string> = {
      DRAFT: 'Mustand',
      SENT: 'Saadetud',
      PAID: 'Makstud',
      OVERDUE: 'Üleaegne',
      CANCELLED: 'Tühistatud'
    };
    return labels[status];
  }

  getStatusClass(status: InvoiceStatus): string {
    const base = 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium';
    const colors: Record<InvoiceStatus, string> = {
      DRAFT: 'bg-gray-100 text-gray-800',
      SENT: 'bg-blue-100 text-blue-800',
      PAID: 'bg-green-100 text-green-800',
      OVERDUE: 'bg-red-100 text-red-800',
      CANCELLED: 'bg-gray-100 text-gray-500'
    };
    return `${base} ${colors[status]}`;
  }
}
