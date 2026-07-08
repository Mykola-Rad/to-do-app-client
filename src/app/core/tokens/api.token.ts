import { InjectionToken, inject } from '@angular/core';
import { AppConfigService } from '../config/config.service';

export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL', {
  providedIn: 'root',
  factory: () => {
    return inject(AppConfigService).apiUrl;
  },
});
