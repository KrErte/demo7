import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { ApiService } from './api.service';
import { Company } from '../models';

@Injectable({
  providedIn: 'root'
})
export class CompanyService {
  private api = inject(ApiService);

  companies = signal<Company[]>([]);
  currentCompany = signal<Company | null>(null);
  isLoading = signal(false);

  getCompanies(): Observable<Company[]> {
    this.isLoading.set(true);
    return this.api.get<Company[]>('/companies').pipe(
      tap(companies => {
        this.companies.set(companies);
        if (companies.length > 0 && !this.currentCompany()) {
          this.currentCompany.set(companies[0]);
        }
        this.isLoading.set(false);
      })
    );
  }

  getCompany(id: number): Observable<Company> {
    return this.api.get<Company>(`/companies/${id}`);
  }

  createCompany(company: Partial<Company>): Observable<Company> {
    return this.api.post<Company>('/companies', company);
  }

  updateCompany(id: number, company: Partial<Company>): Observable<Company> {
    return this.api.put<Company>(`/companies/${id}`, company);
  }

  deleteCompany(id: number): Observable<void> {
    return this.api.delete<void>(`/companies/${id}`);
  }

  setCurrentCompany(company: Company): void {
    this.currentCompany.set(company);
  }
}
