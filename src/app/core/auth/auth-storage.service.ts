import { Injectable } from '@angular/core';

const ACCESS_TOKEN_KEY = 'todo_app.access_token';
const REFRESH_TOKEN_KEY = 'todo_app.refresh_token';
const EMAIL_KEY = 'todo_app.email';

@Injectable({ providedIn: 'root' })
export class AuthStorageService {
  getAccessToken(): string | null {
    return localStorage.getItem(ACCESS_TOKEN_KEY);
  }

  getRefreshToken(): string | null {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  }

  getEmail(): string | null {
    return localStorage.getItem(EMAIL_KEY);
  }

  setSession(accessToken: string, refreshToken: string, email: string): void {
    localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    localStorage.setItem(EMAIL_KEY, email);
  }

  clear(): void {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(EMAIL_KEY);
  }
}
