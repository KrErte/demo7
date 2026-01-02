import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CompanyService } from '@shared/services';
import { Company } from '@shared/models';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-container">
      <h1 class="page-title">Seaded</h1>

      @if (isLoading()) {
        <div class="flex justify-center py-12">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        </div>
      } @else {
        <div class="max-w-2xl">
          <!-- Company Settings -->
          <div class="card mb-6">
            <h2 class="text-lg font-medium text-gray-900 mb-4">Ettevõtte andmed</h2>
            <form (ngSubmit)="saveCompany()" class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Ettevõtte nimi *</label>
                <input type="text"
                       [(ngModel)]="companyData.name"
                       name="name"
                       required
                       class="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm">
              </div>

              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Registrikood *</label>
                  <input type="text"
                         [(ngModel)]="companyData.regCode"
                         name="regCode"
                         required
                         class="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm">
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">KMKR number</label>
                  <input type="text"
                         [(ngModel)]="companyData.vatNumber"
                         name="vatNumber"
                         placeholder="EE123456789"
                         class="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm">
                </div>
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Aadress</label>
                <textarea [(ngModel)]="companyData.address"
                          name="address"
                          rows="2"
                          class="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"></textarea>
              </div>

              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">E-post</label>
                  <input type="email"
                         [(ngModel)]="companyData.email"
                         name="email"
                         class="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm">
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Telefon</label>
                  <input type="text"
                         [(ngModel)]="companyData.phone"
                         name="phone"
                         class="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm">
                </div>
              </div>

              <div class="border-t border-gray-200 pt-4 mt-4">
                <h3 class="text-sm font-medium text-gray-900 mb-3">Pangaandmed</h3>
                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">Pangakonto (IBAN)</label>
                    <input type="text"
                           [(ngModel)]="companyData.bankAccount"
                           name="bankAccount"
                           placeholder="EE123456789012345678"
                           class="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm">
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">Panga nimi</label>
                    <input type="text"
                           [(ngModel)]="companyData.bankName"
                           name="bankName"
                           class="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm">
                  </div>
                </div>
              </div>

              <div class="flex justify-end pt-4">
                <button type="submit"
                        [disabled]="!companyData.name || !companyData.regCode || isSaving()"
                        class="px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 disabled:opacity-50">
                  @if (isSaving()) {
                    Salvestamine...
                  } @else {
                    Salvesta muudatused
                  }
                </button>
              </div>
            </form>
          </div>

          <!-- Success Message -->
          @if (showSuccess()) {
            <div class="rounded-md bg-green-50 p-4 mb-6">
              <div class="flex">
                <svg class="h-5 w-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                </svg>
                <div class="ml-3">
                  <p class="text-sm font-medium text-green-800">Muudatused salvestatud!</p>
                </div>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `
})
export class SettingsComponent implements OnInit {
  private companyService = inject(CompanyService);

  isLoading = signal(true);
  isSaving = signal(false);
  showSuccess = signal(false);

  companyData = {
    name: '',
    regCode: '',
    vatNumber: '',
    address: '',
    email: '',
    phone: '',
    bankAccount: '',
    bankName: ''
  };

  ngOnInit(): void {
    this.loadCompany();
  }

  private loadCompany(): void {
    const company = this.companyService.currentCompany();
    if (!company) {
      this.companyService.getCompanies().subscribe(() => {
        this.initForm();
      });
    } else {
      this.initForm();
    }
  }

  private initForm(): void {
    const company = this.companyService.currentCompany();
    if (company) {
      this.companyData = {
        name: company.name,
        regCode: company.regCode,
        vatNumber: company.vatNumber || '',
        address: company.address || '',
        email: company.email || '',
        phone: company.phone || '',
        bankAccount: company.bankAccount || '',
        bankName: company.bankName || ''
      };
    }
    this.isLoading.set(false);
  }

  saveCompany(): void {
    if (!this.companyData.name || !this.companyData.regCode) return;

    const company = this.companyService.currentCompany();
    this.isSaving.set(true);

    if (company) {
      this.companyService.updateCompany(company.id, this.companyData).subscribe({
        next: (updated) => {
          this.companyService.setCurrentCompany(updated);
          this.isSaving.set(false);
          this.showSuccess.set(true);
          setTimeout(() => this.showSuccess.set(false), 3000);
        },
        error: () => {
          this.isSaving.set(false);
        }
      });
    } else {
      this.companyService.createCompany(this.companyData).subscribe({
        next: (created) => {
          this.companyService.setCurrentCompany(created);
          this.isSaving.set(false);
          this.showSuccess.set(true);
          setTimeout(() => this.showSuccess.set(false), 3000);
        },
        error: () => {
          this.isSaving.set(false);
        }
      });
    }
  }
}
