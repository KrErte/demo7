import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ClientService, CompanyService } from '@shared/services';
import { Client } from '@shared/models';

@Component({
  selector: 'app-client-list',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe],
  template: `
    <div class="page-container">
      <div class="flex justify-between items-center mb-6">
        <h1 class="page-title mb-0">Kliendid</h1>
        <button (click)="showForm = true"
                class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700">
          <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
          </svg>
          Lisa klient
        </button>
      </div>

      <!-- Search -->
      <div class="card mb-6">
        <input type="text"
               [(ngModel)]="searchTerm"
               (ngModelChange)="onSearch()"
               placeholder="Otsi kliente..."
               class="block w-full max-w-md rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm">
      </div>

      <!-- Client List -->
      @if (isLoading()) {
        <div class="flex justify-center py-12">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        </div>
      } @else {
        <div class="card overflow-hidden">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nimi</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Registrikood</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">E-post</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Telefon</th>
                <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Tegevused</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              @for (client of clients(); track client.id) {
                <tr class="hover:bg-gray-50">
                  <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {{ client.name }}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {{ client.regCode }}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {{ client.email }}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {{ client.phone }}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button (click)="editClient(client)"
                            class="text-primary-600 hover:text-primary-900 mr-3">
                      Muuda
                    </button>
                    <button (click)="deleteClient(client)"
                            class="text-red-600 hover:text-red-900">
                      Kustuta
                    </button>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="5" class="px-6 py-12 text-center text-gray-500">
                    Kliente ei leitud
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }

      <!-- Add/Edit Form Modal -->
      @if (showForm) {
        <div class="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50">
          <div class="bg-white rounded-lg shadow-xl max-w-lg w-full mx-4">
            <div class="px-6 py-4 border-b border-gray-200">
              <h3 class="text-lg font-medium text-gray-900">
                {{ editingClient ? 'Muuda klienti' : 'Lisa uus klient' }}
              </h3>
            </div>
            <form (ngSubmit)="saveClient()" class="px-6 py-4 space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Nimi *</label>
                <input type="text"
                       [(ngModel)]="formData.name"
                       name="name"
                       required
                       class="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm">
              </div>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Registrikood</label>
                  <input type="text"
                         [(ngModel)]="formData.regCode"
                         name="regCode"
                         class="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm">
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">KMKR number</label>
                  <input type="text"
                         [(ngModel)]="formData.vatNumber"
                         name="vatNumber"
                         class="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm">
                </div>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">E-post</label>
                <input type="email"
                       [(ngModel)]="formData.email"
                       name="email"
                       class="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm">
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Telefon</label>
                <input type="text"
                       [(ngModel)]="formData.phone"
                       name="phone"
                       class="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm">
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Aadress</label>
                <textarea [(ngModel)]="formData.address"
                          name="address"
                          rows="2"
                          class="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"></textarea>
              </div>
            </form>
            <div class="px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
              <button (click)="cancelForm()"
                      class="px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
                Tühista
              </button>
              <button (click)="saveClient()"
                      [disabled]="!formData.name"
                      class="px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 disabled:opacity-50">
                Salvesta
              </button>
            </div>
          </div>
        </div>
      }
    </div>
  `
})
export class ClientListComponent implements OnInit {
  private clientService = inject(ClientService);
  private companyService = inject(CompanyService);

  clients = this.clientService.clients;
  isLoading = this.clientService.isLoading;
  searchTerm = '';
  showForm = false;
  editingClient: Client | null = null;

  formData = {
    name: '',
    regCode: '',
    vatNumber: '',
    email: '',
    phone: '',
    address: ''
  };

  ngOnInit(): void {
    this.loadClients();
  }

  loadClients(): void {
    const company = this.companyService.currentCompany();
    if (!company) {
      this.companyService.getCompanies().subscribe(() => {
        this.fetchClients();
      });
    } else {
      this.fetchClients();
    }
  }

  private fetchClients(): void {
    const company = this.companyService.currentCompany();
    if (company) {
      this.clientService.getClients(company.id, 0, 100, this.searchTerm || undefined).subscribe();
    }
  }

  onSearch(): void {
    this.fetchClients();
  }

  editClient(client: Client): void {
    this.editingClient = client;
    this.formData = {
      name: client.name,
      regCode: client.regCode || '',
      vatNumber: client.vatNumber || '',
      email: client.email || '',
      phone: client.phone || '',
      address: client.address || ''
    };
    this.showForm = true;
  }

  deleteClient(client: Client): void {
    if (confirm(`Kas olete kindel, et soovite kustutada kliendi "${client.name}"?`)) {
      this.clientService.deleteClient(client.id).subscribe(() => {
        this.fetchClients();
      });
    }
  }

  saveClient(): void {
    if (!this.formData.name) return;

    const company = this.companyService.currentCompany();
    if (!company) return;

    const clientData = {
      ...this.formData,
      companyId: company.id
    };

    if (this.editingClient) {
      this.clientService.updateClient(this.editingClient.id, clientData).subscribe(() => {
        this.cancelForm();
        this.fetchClients();
      });
    } else {
      this.clientService.createClient(clientData).subscribe(() => {
        this.cancelForm();
        this.fetchClients();
      });
    }
  }

  cancelForm(): void {
    this.showForm = false;
    this.editingClient = null;
    this.formData = {
      name: '',
      regCode: '',
      vatNumber: '',
      email: '',
      phone: '',
      address: ''
    };
  }
}
