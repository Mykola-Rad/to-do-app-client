import { Router } from '@angular/router';
import { catchError, finalize, of, firstValueFrom } from 'rxjs';
import { AuthService } from './auth.service';
import { AuthStorageService } from './auth-storage.service';
import { isTokenExpired } from '../utils/jwt.utils';

export function initializeAuth(
  authService: AuthService,
  storage: AuthStorageService,
  router: Router,
): () => Promise<void> {
  return async () => {
    const token = authService.getAccessToken();
    const hasRefreshToken = !!storage.getRefreshToken();

    if (token && !isTokenExpired(token)) {
      authService.isInitializing.set(false);
      return;
    }

    if (hasRefreshToken) {
      try {
        await firstValueFrom(
          authService.refreshSession().pipe(
            catchError((err) => {
              console.warn(
                'Refresh token is expired or invalid during startup.',
              );
              authService.clearSession();
              router.navigate(['/auth/login']);
              return of(null);
            }),
          ),
        );
      } finally {
        authService.isInitializing.set(false);
      }
    } else {
      authService.clearSession();
      authService.isInitializing.set(false);
    }
  };
}
