import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="min-h-screen bg-gray-50">
      <!-- Navigation -->
      <nav class="bg-white shadow-sm border-b border-gray-200">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex justify-between h-16">
            <div class="flex">
              <!-- Logo -->
              <div class="flex-shrink-0 flex items-center">
                <span class="text-xl font-bold text-primary-600">ArveAI</span>
              </div>

              <!-- Navigation Links -->
              <div class="hidden sm:ml-8 sm:flex sm:space-x-6">
                <a routerLink="/dashboard"
                   routerLinkActive="border-primary-500 text-gray-900"
                   [routerLinkActiveOptions]="{exact: true}"
                   class="inline-flex items-center px-1 pt-1 border-b-2 border-transparent text-sm font-medium text-gray-500 hover:text-gray-700 hover:border-gray-300">
                  Ülevaade
                </a>
                <a routerLink="/invoices"
                   routerLinkActive="border-primary-500 text-gray-900"
                   class="inline-flex items-center px-1 pt-1 border-b-2 border-transparent text-sm font-medium text-gray-500 hover:text-gray-700 hover:border-gray-300">
                  Arved
                </a>
                <a routerLink="/clients"
                   routerLinkActive="border-primary-500 text-gray-900"
                   class="inline-flex items-center px-1 pt-1 border-b-2 border-transparent text-sm font-medium text-gray-500 hover:text-gray-700 hover:border-gray-300">
                  Kliendid
                </a>
                <a routerLink="/settings"
                   routerLinkActive="border-primary-500 text-gray-900"
                   class="inline-flex items-center px-1 pt-1 border-b-2 border-transparent text-sm font-medium text-gray-500 hover:text-gray-700 hover:border-gray-300">
                  Seaded
                </a>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <!-- Main Content -->
      <main>
        <router-outlet></router-outlet>
      </main>
    </div>
  `
})
export class AppComponent {
  title = 'ArveAI';
}
