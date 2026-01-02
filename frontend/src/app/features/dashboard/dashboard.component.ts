import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { InvoiceService, CompanyService } from '@shared/services';
import { DashboardSummary, Invoice } from '@shared/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, CurrencyPipe],
  template: `
    <div class="page-container">
      <h1 class="page-title">Ülevaade</h1>

      @if (isLoading()) {
        <div class="flex justify-center py-12">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        </div>
      } @else {
        <!-- Stats Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <!-- Mustandid -->
          <div class="card">
            <div class="flex items-center">
              <div class="flex-shrink-0 p-3 bg-gray-100 rounded-lg">
                <svg class="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
                </svg>
              </div>
              <div class="ml-4">
                <p class="text-sm font-medium text-gray-500">Mustandid</p>
                <p class="text-2xl font-semibold text-gray-900">{{ summary()?.draftCount ?? 0 }}</p>
              </div>
            </div>
          </div>

          <!-- Saadetud -->
          <div class="card">
            <div class="flex items-center">
              <div class="flex-shrink-0 p-3 bg-blue-100 rounded-lg">
                <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                        d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"/>
                </svg>
              </div>
              <div class="ml-4">
                <p class="text-sm font-medium text-gray-500">Saadetud</p>
                <p class="text-2xl font-semibold text-gray-900">{{ summary()?.sentCount ?? 0 }}</p>
                <p class="text-sm text-gray-500">{{ summary()?.pendingTotal | currency:'EUR' }}</p>
              </div>
            </div>
          </div>

          <!-- Makstud -->
          <div class="card">
            <div class="flex items-center">
              <div class="flex-shrink-0 p-3 bg-green-100 rounded-lg">
                <svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
              </div>
              <div class="ml-4">
                <p class="text-sm font-medium text-gray-500">Makstud</p>
                <p class="text-2xl font-semibold text-gray-900">{{ summary()?.paidCount ?? 0 }}</p>
                <p class="text-sm text-gray-500">{{ summary()?.paidTotal | currency:'EUR' }}</p>
              </div>
            </div>
          </div>

          <!-- Üleaegsed -->
          <div class="card">
            <div class="flex items-center">
              <div class="flex-shrink-0 p-3 bg-red-100 rounded-lg">
                <svg class="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                        d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
              </div>
              <div class="ml-4">
                <p class="text-sm font-medium text-gray-500">Üleaegsed</p>
                <p class="text-2xl font-semibold text-gray-900">{{ summary()?.overdueCount ?? 0 }}</p>
                <p class="text-sm text-red-600">{{ summary()?.overdueTotal | currency:'EUR' }}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Quick Actions -->
        <div class="mb-8">
          <h2 class="text-lg font-medium text-gray-900 mb-4">Kiirtoimingud</h2>
          <div class="flex gap-4">
            <a routerLink="/invoices/new"
               class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700">
              <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
              </svg>
              Uus arve
            </a>
            <a routerLink="/clients"
               class="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
              Halda kliente
            </a>
          </div>
        </div>

        <!-- Overdue Invoices -->
        @if (overdueInvoices().length > 0) {
          <div class="card">
            <h2 class="text-lg font-medium text-gray-900 mb-4">Üleaegsed arved</h2>
            <div class="overflow-x-auto">
              <table class="min-w-full divide-y divide-gray-200">
                <thead class="bg-gray-50">
                  <tr>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Arve nr</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Klient</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tähtaeg</th>
                    <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Summa</th>
                  </tr>
                </thead>
                <tbody class="bg-white divide-y divide-gray-200">
                  @for (invoice of overdueInvoices(); track invoice.id) {
                    <tr class="hover:bg-gray-50 cursor-pointer" [routerLink]="['/invoices', invoice.id]">
                      <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {{ invoice.invoiceNumber }}
                      </td>
                      <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {{ invoice.client?.name }}
                      </td>
                      <td class="px-6 py-4 whitespace-nowrap text-sm text-red-600">
                        {{ invoice.dueDate }}
                      </td>
                      <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right">
                        {{ invoice.total | currency:'EUR' }}
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        }
      }
    </div>
  `
})
export class DashboardComponent implements OnInit {
  private invoiceService = inject(InvoiceService);
  private companyService = inject(CompanyService);

  summary = this.invoiceService.dashboardSummary;
  overdueInvoices = signal<Invoice[]>([]);
  isLoading = signal(true);

  ngOnInit(): void {
    this.loadData();
  }

  private loadData(): void {
    const company = this.companyService.currentCompany();
    if (!company) {
      this.companyService.getCompanies().subscribe(() => {
        this.loadDashboardData();
      });
    } else {
      this.loadDashboardData();
    }
  }

  private loadDashboardData(): void {
    const company = this.companyService.currentCompany();
    if (!company) {
      this.isLoading.set(false);
      return;
    }

    this.invoiceService.getDashboardSummary(company.id).subscribe(() => {
      this.invoiceService.getOverdueInvoices(company.id).subscribe(invoices => {
        this.overdueInvoices.set(invoices);
        this.isLoading.set(false);
      });
    });
  }
}
