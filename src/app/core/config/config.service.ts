import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AppConfigService {
  private http = inject(HttpClient);
  private configData: { apiUrl: string } | null = null;
  private readonly defaultUrl = 'https://localhost:7113';

  async loadConfig(): Promise<void> {
    try {
      this.configData = await firstValueFrom(
        this.http.get<{ apiUrl: string }>('/assets/config.json'),
      );
    } catch (error) {
      console.error('Failed to load runtime config, using fallback:', error);
      this.configData = { apiUrl: this.defaultUrl };
    }
  }

  get apiUrl(): string {
    return this.configData?.apiUrl ?? this.defaultUrl;
  }
}
