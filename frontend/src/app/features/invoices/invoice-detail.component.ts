import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { InvoiceService } from '@shared/services';
import { Invoice, InvoiceStatus } from '@shared/models';

@Component({
  selector: 'app-invoice-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, CurrencyPipe, DatePipe],
  template: `
    <div class="page-container">
      @if (isLoading()) {
        <div class="flex justify-center py-12">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        </div>
      } @else if (invoice()) {
        <!-- Header -->
        <div class="flex justify-between items-start mb-6">
          <div>
            <a routerLink="/invoices" class="text-sm text-gray-500 hover:text-gray-700 mb-2 inline-block">
              &larr; Tagasi arvete nimekirja
            </a>
            <h1 class="text-2xl font-bold text-gray-900">Arve {{ invoice()!.invoiceNumber }}</h1>
          </div>
          <div class="flex gap-2">
            @if (invoice()!.status === 'DRAFT') {
              <button (click)="updateStatus('SENT')"
                      class="px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700">
                Märgi saadetuks
              </button>
              <button (click)="deleteInvoice()"
                      class="px-4 py-2 border border-red-300 text-sm font-medium rounded-md text-red-700 bg-white hover:bg-red-50">
                Kustuta
              </button>
            }
            @if (invoice()!.status === 'SENT') {
              <button (click)="updateStatus('PAID')"
                      class="px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700">
                Märgi makstuks
              </button>
            }
            <button (click)="downloadXml()"
                    class="px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
              Lae XML
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <!-- Main Content -->
          <div class="lg:col-span-2 space-y-6">
            <!-- Invoice Info -->
            <div class="card">
              <div class="grid grid-cols-2 gap-6">
                <div>
                  <h3 class="text-sm font-medium text-gray-500 mb-1">Müüja</h3>
                  <p class="font-medium">{{ invoice()!.company?.name }}</p>
                  <p class="text-sm text-gray-500">{{ invoice()!.company?.regCode }}</p>
                  <p class="text-sm text-gray-500">{{ invoice()!.company?.address }}</p>
                </div>
                <div>
                  <h3 class="text-sm font-medium text-gray-500 mb-1">Ostja</h3>
                  <p class="font-medium">{{ invoice()!.client?.name }}</p>
                  <p class="text-sm text-gray-500">{{ invoice()!.client?.regCode }}</p>
                  <p class="text-sm text-gray-500">{{ invoice()!.client?.address }}</p>
                </div>
              </div>
            </div>

            <!-- Lines -->
            <div class="card overflow-hidden">
              <h2 class="text-lg font-medium text-gray-900 mb-4">Arve read</h2>
              <table class="min-w-full divide-y divide-gray-200">
                <thead class="bg-gray-50">
                  <tr>
                    <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">#</th>
                    <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Kirjeldus</th>
                    <th class="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Kogus</th>
                    <th class="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Hind</th>
                    <th class="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">KM</th>
                    <th class="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Summa</th>
                  </tr>
                </thead>
                <tbody class="bg-white divide-y divide-gray-200">
                  @for (line of invoice()!.lines; track line.id) {
                    <tr>
                      <td class="px-4 py-3 text-sm text-gray-500">{{ line.lineNumber }}</td>
                      <td class="px-4 py-3 text-sm text-gray-900">{{ line.description }}</td>
                      <td class="px-4 py-3 text-sm text-gray-500 text-right">{{ line.quantity }} {{ line.unit }}</td>
                      <td class="px-4 py-3 text-sm text-gray-500 text-right">{{ line.unitPrice | currency:'EUR' }}</td>
                      <td class="px-4 py-3 text-sm text-gray-500 text-right">{{ line.vatRate }}%</td>
                      <td class="px-4 py-3 text-sm text-gray-900 text-right font-medium">{{ line.total | currency:'EUR' }}</td>
                    </tr>
                  }
                </tbody>
                <tfoot class="bg-gray-50">
                  <tr>
                    <td colspan="5" class="px-4 py-3 text-sm text-gray-500 text-right">Summa:</td>
                    <td class="px-4 py-3 text-sm text-gray-900 text-right font-medium">{{ invoice()!.subtotal | currency:'EUR' }}</td>
                  </tr>
                  <tr>
                    <td colspan="5" class="px-4 py-3 text-sm text-gray-500 text-right">Käibemaks:</td>
                    <td class="px-4 py-3 text-sm text-gray-900 text-right font-medium">{{ invoice()!.vatAmount | currency:'EUR' }}</td>
                  </tr>
                  <tr>
                    <td colspan="5" class="px-4 py-3 text-sm font-medium text-gray-900 text-right">Kokku:</td>
                    <td class="px-4 py-3 text-lg font-bold text-gray-900 text-right">{{ invoice()!.total | currency:'EUR' }}</td>
                  </tr>
                </tfoot>
              </table>
            </div>

            @if (invoice()!.notes) {
              <div class="card">
                <h2 class="text-lg font-medium text-gray-900 mb-2">Märkused</h2>
                <p class="text-gray-600">{{ invoice()!.notes }}</p>
              </div>
            }
          </div>

          <!-- Sidebar -->
          <div class="space-y-6">
            <div class="card">
              <h2 class="text-lg font-medium text-gray-900 mb-4">Info</h2>
              <dl class="space-y-3">
                <div>
                  <dt class="text-sm text-gray-500">Staatus</dt>
                  <dd>
                    <span [class]="getStatusClass(invoice()!.status)">
                      {{ getStatusLabel(invoice()!.status) }}
                    </span>
                  </dd>
                </div>
                <div>
                  <dt class="text-sm text-gray-500">Väljastamise kuupäev</dt>
                  <dd class="font-medium">{{ invoice()!.issueDate | date:'dd.MM.yyyy' }}</dd>
                </div>
                <div>
                  <dt class="text-sm text-gray-500">Maksetähtaeg</dt>
                  <dd class="font-medium">{{ invoice()!.dueDate | date:'dd.MM.yyyy' }}</dd>
                </div>
                <div>
                  <dt class="text-sm text-gray-500">Loodud</dt>
                  <dd class="text-sm text-gray-600">{{ invoice()!.createdAt | date:'dd.MM.yyyy HH:mm' }}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      }
    </div>
  `
})
export class InvoiceDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private invoiceService = inject(InvoiceService);

  invoice = this.invoiceService.selectedInvoice;
  isLoading = signal(true);

  ngOnInit(): void {
    const id = this.route.snapshot.params['id'];
    this.invoiceService.getInvoice(id).subscribe({
      next: () => this.isLoading.set(false),
      error: () => this.router.navigate(['/invoices'])
    });
  }

  updateStatus(status: InvoiceStatus): void {
    const inv = this.invoice();
    if (inv) {
      this.invoiceService.updateStatus(inv.id, status).subscribe();
    }
  }

  deleteInvoice(): void {
    const inv = this.invoice();
    if (inv && confirm('Kas olete kindel, et soovite selle arve kustutada?')) {
      this.invoiceService.deleteInvoice(inv.id).subscribe(() => {
        this.router.navigate(['/invoices']);
      });
    }
  }

  downloadXml(): void {
    const inv = this.invoice();
    if (inv) {
      this.invoiceService.getInvoiceXml(inv.id).subscribe(xml => {
        const blob = new Blob([xml], { type: 'application/xml' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `arve-${inv.invoiceNumber}.xml`;
        a.click();
        window.URL.revokeObjectURL(url);
      });
    }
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
