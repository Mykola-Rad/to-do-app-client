import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideZoneChangeDetection,
} from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { Router, provideRouter } from '@angular/router';
import { authInterceptor } from './core/auth/auth.interceptor';
import { AppConfigService } from './core/config/config.service';
import { routes } from './app.routes';
import { AuthService } from './core/auth/auth.service';
import { AuthStorageService } from './core/auth/auth-storage.service';
import { initializeAuth } from './core/auth/auth.initializer';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(withInterceptors([authInterceptor])),

    provideAppInitializer(async () => {
      const configService = inject(AppConfigService);
      const authService = inject(AuthService);
      const storageService = inject(AuthStorageService);
      const router = inject(Router);

      await configService.loadConfig();

      const authInitFn = initializeAuth(authService, storageService, router);
      await authInitFn();
    }),
  ],
};
