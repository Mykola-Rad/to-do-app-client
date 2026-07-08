import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, finalize, shareReplay, tap } from 'rxjs';
import { AuthApiService } from '../api/services/auth-api.service';
import {
  AuthResponseDto,
  LoginRequestDto,
  RegisterRequestDto,
} from '../api/models/auth.models';
import { AuthStorageService } from './auth-storage.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly authApi = inject(AuthApiService);
  private readonly storage = inject(AuthStorageService);
  private readonly router = inject(Router);

  readonly isInitializing = signal<boolean>(true);

  private readonly accessTokenSignal = signal<string | null>(
    this.storage.getAccessToken(),
  );
  private readonly emailSignal = signal<string | null>(this.storage.getEmail());

  readonly isAuthenticated = computed(() => !!this.accessTokenSignal());
  readonly currentUserEmail = computed(() => this.emailSignal());

  private refreshInFlight$: Observable<AuthResponseDto> | null = null;

  getAccessToken(): string | null {
    return this.accessTokenSignal();
  }

  login(dto: LoginRequestDto): Observable<AuthResponseDto> {
    return this.authApi
      .login(dto)
      .pipe(tap((response) => this.applySession(response)));
  }

  register(dto: RegisterRequestDto): Observable<AuthResponseDto> {
    return this.authApi
      .register(dto)
      .pipe(tap((response) => this.applySession(response)));
  }

  refreshSession(): Observable<AuthResponseDto> {
    if (!this.refreshInFlight$) {
      const dto = {
        accessToken: this.getAccessToken() ?? '',
        refreshToken: this.storage.getRefreshToken() ?? '',
      };

      this.refreshInFlight$ = this.authApi.refresh(dto).pipe(
        tap((response) => this.applySession(response)),
        shareReplay(1),
        finalize(() => (this.refreshInFlight$ = null)),
      );
    }

    return this.refreshInFlight$;
  }

  logout(): void {
    this.authApi.logout().subscribe({ error: () => void 0 });
    this.clearSession();
    this.router.navigate(['/auth/login']);
  }

  purgeSessionAndRedirect(): void {
    this.clearSession();
    this.router.navigate(['/auth/login']);
  }

  applySession(response: AuthResponseDto): void {
    this.storage.setSession(
      response.accessToken,
      response.refreshToken,
      response.email,
    );
    this.accessTokenSignal.set(response.accessToken);
    this.emailSignal.set(response.email);
  }

  clearSession(): void {
    this.storage.clear();
    this.accessTokenSignal.set(null);
    this.emailSignal.set(null);
  }
}
