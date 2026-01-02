import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full'
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./features/dashboard/dashboard.component')
      .then(m => m.DashboardComponent)
  },
  {
    path: 'invoices',
    loadComponent: () => import('./features/invoices/invoice-list.component')
      .then(m => m.InvoiceListComponent)
  },
  {
    path: 'invoices/new',
    loadComponent: () => import('./features/invoices/invoice-form.component')
      .then(m => m.InvoiceFormComponent)
  },
  {
    path: 'invoices/:id',
    loadComponent: () => import('./features/invoices/invoice-detail.component')
      .then(m => m.InvoiceDetailComponent)
  },
  {
    path: 'clients',
    loadComponent: () => import('./features/clients/client-list.component')
      .then(m => m.ClientListComponent)
  },
  {
    path: 'settings',
    loadComponent: () => import('./features/settings/settings.component')
      .then(m => m.SettingsComponent)
  }
];
