import { Injectable, inject, signal } from '@angular/core';
import { HttpParams } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { ApiService, Page } from './api.service';
import { Client } from '../models';

@Injectable({
  providedIn: 'root'
})
export class ClientService {
  private api = inject(ApiService);

  clients = signal<Client[]>([]);
  selectedClient = signal<Client | null>(null);
  isLoading = signal(false);

  getClients(companyId: number, page = 0, size = 20, search?: string): Observable<Page<Client>> {
    let params = new HttpParams()
      .set('companyId', companyId)
      .set('page', page)
      .set('size', size);

    if (search) {
      params = params.set('search', search);
    }

    this.isLoading.set(true);
    return this.api.get<Page<Client>>('/clients', params).pipe(
      tap(response => {
        this.clients.set(response.content);
        this.isLoading.set(false);
      })
    );
  }

  getClient(id: number): Observable<Client> {
    this.isLoading.set(true);
    return this.api.get<Client>(`/clients/${id}`).pipe(
      tap(client => {
        this.selectedClient.set(client);
        this.isLoading.set(false);
      })
    );
  }

  createClient(client: Partial<Client>): Observable<Client> {
    return this.api.post<Client>('/clients', client);
  }

  updateClient(id: number, client: Partial<Client>): Observable<Client> {
    return this.api.put<Client>(`/clients/${id}`, client);
  }

  deleteClient(id: number): Observable<void> {
    return this.api.delete<void>(`/clients/${id}`);
  }
}
