import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormBuilder, FormArray, ReactiveFormsModule, Validators } from '@angular/forms';
import { InvoiceService, ClientService, CompanyService } from '@shared/services';
import { Client, CreateInvoiceRequest } from '@shared/models';

@Component({
  selector: 'app-invoice-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="page-container">
      <h1 class="page-title">Uus arve</h1>

      <form [formGroup]="invoiceForm" (ngSubmit)="onSubmit()" class="space-y-6">
        <!-- Client Selection -->
        <div class="card">
          <h2 class="text-lg font-medium text-gray-900 mb-4">Klient</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Vali klient</label>
              <select formControlName="clientId"
                      class="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm">
                <option [ngValue]="null">Vali klient...</option>
                @for (client of clients(); track client.id) {
                  <option [ngValue]="client.id">{{ client.name }}</option>
                }
              </select>
            </div>
          </div>
        </div>

        <!-- Invoice Details -->
        <div class="card">
          <h2 class="text-lg font-medium text-gray-900 mb-4">Arve andmed</h2>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Arve number</label>
              <input type="text"
                     formControlName="invoiceNumber"
                     placeholder="Automaatne"
                     class="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Väljastamise kuupäev</label>
              <input type="date"
                     formControlName="issueDate"
                     class="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Maksetähtaeg</label>
              <input type="date"
                     formControlName="dueDate"
                     class="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm">
            </div>
          </div>
        </div>

        <!-- Invoice Lines -->
        <div class="card">
          <div class="flex justify-between items-center mb-4">
            <h2 class="text-lg font-medium text-gray-900">Arve read</h2>
            <button type="button"
                    (click)="addLine()"
                    class="inline-flex items-center px-3 py-1.5 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
              <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
              </svg>
              Lisa rida
            </button>
          </div>

          <div formArrayName="lines" class="space-y-4">
            @for (line of linesFormArray.controls; track $index; let i = $index) {
              <div [formGroupName]="i" class="grid grid-cols-12 gap-2 items-end p-4 bg-gray-50 rounded-lg">
                <div class="col-span-4">
                  <label class="block text-xs font-medium text-gray-500 mb-1">Kirjeldus</label>
                  <input type="text"
                         formControlName="description"
                         class="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm">
                </div>
                <div class="col-span-2">
                  <label class="block text-xs font-medium text-gray-500 mb-1">Kogus</label>
                  <input type="number"
                         formControlName="quantity"
                         step="0.01"
                         class="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm">
                </div>
                <div class="col-span-1">
                  <label class="block text-xs font-medium text-gray-500 mb-1">Ühik</label>
                  <input type="text"
                         formControlName="unit"
                         class="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm">
                </div>
                <div class="col-span-2">
                  <label class="block text-xs font-medium text-gray-500 mb-1">Hind</label>
                  <input type="number"
                         formControlName="unitPrice"
                         step="0.01"
                         class="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm">
                </div>
                <div class="col-span-2">
                  <label class="block text-xs font-medium text-gray-500 mb-1">KM %</label>
                  <input type="number"
                         formControlName="vatRate"
                         class="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm">
                </div>
                <div class="col-span-1">
                  <button type="button"
                          (click)="removeLine(i)"
                          class="p-2 text-red-600 hover:text-red-800">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                    </svg>
                  </button>
                </div>
              </div>
            }
          </div>
        </div>

        <!-- Notes -->
        <div class="card">
          <h2 class="text-lg font-medium text-gray-900 mb-4">Märkused</h2>
          <textarea formControlName="notes"
                    rows="3"
                    class="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
                    placeholder="Lisainfo arvel..."></textarea>
        </div>

        <!-- Actions -->
        <div class="flex justify-end gap-4">
          <button type="button"
                  (click)="cancel()"
                  class="px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
            Tühista
          </button>
          <button type="submit"
                  [disabled]="invoiceForm.invalid || isSubmitting()"
                  class="px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed">
            @if (isSubmitting()) {
              Salvestamine...
            } @else {
              Loo arve
            }
          </button>
        </div>
      </form>
    </div>
  `
})
export class InvoiceFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private invoiceService = inject(InvoiceService);
  private clientService = inject(ClientService);
  private companyService = inject(CompanyService);

  clients = this.clientService.clients;
  isSubmitting = signal(false);

  invoiceForm = this.fb.group({
    clientId: [null as number | null, Validators.required],
    invoiceNumber: [''],
    issueDate: [new Date().toISOString().split('T')[0], Validators.required],
    dueDate: ['', Validators.required],
    notes: [''],
    lines: this.fb.array([])
  });

  get linesFormArray(): FormArray {
    return this.invoiceForm.get('lines') as FormArray;
  }

  ngOnInit(): void {
    this.loadClients();
    this.addLine();
    this.setDefaultDueDate();
  }

  private loadClients(): void {
    const company = this.companyService.currentCompany();
    if (!company) {
      this.companyService.getCompanies().subscribe(() => {
        const c = this.companyService.currentCompany();
        if (c) {
          this.clientService.getClients(c.id).subscribe();
        }
      });
    } else {
      this.clientService.getClients(company.id).subscribe();
    }
  }

  private setDefaultDueDate(): void {
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 14);
    this.invoiceForm.patchValue({
      dueDate: dueDate.toISOString().split('T')[0]
    });
  }

  addLine(): void {
    const lineGroup = this.fb.group({
      description: ['', Validators.required],
      quantity: [1, [Validators.required, Validators.min(0.01)]],
      unit: ['tk'],
      unitPrice: [0, [Validators.required, Validators.min(0)]],
      vatRate: [22, Validators.required]
    });
    this.linesFormArray.push(lineGroup);
  }

  removeLine(index: number): void {
    if (this.linesFormArray.length > 1) {
      this.linesFormArray.removeAt(index);
    }
  }

  onSubmit(): void {
    if (this.invoiceForm.invalid) return;

    const company = this.companyService.currentCompany();
    if (!company) return;

    this.isSubmitting.set(true);

    const formValue = this.invoiceForm.value;
    const request: CreateInvoiceRequest = {
      companyId: company.id,
      clientId: formValue.clientId!,
      invoiceNumber: formValue.invoiceNumber || undefined,
      issueDate: formValue.issueDate!,
      dueDate: formValue.dueDate!,
      notes: formValue.notes || undefined,
      lines: formValue.lines!.map((line: any) => ({
        description: line.description,
        quantity: line.quantity,
        unit: line.unit,
        unitPrice: line.unitPrice,
        vatRate: line.vatRate
      }))
    };

    this.invoiceService.createInvoice(request).subscribe({
      next: (invoice) => {
        this.router.navigate(['/invoices', invoice.id]);
      },
      error: () => {
        this.isSubmitting.set(false);
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/invoices']);
  }
}
