import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../../tokens/api.token';
import {
  AuthResponseDto,
  LoginRequestDto,
  RefreshTokenRequestDto,
  RegisterRequestDto,
} from '../models/auth.models';

@Injectable({ providedIn: 'root' })
export class AuthApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  register(dto: RegisterRequestDto): Observable<AuthResponseDto> {
    return this.http.post<AuthResponseDto>(
      `${this.baseUrl}/api/Auth/register`,
      dto,
    );
  }

  login(dto: LoginRequestDto): Observable<AuthResponseDto> {
    return this.http.post<AuthResponseDto>(
      `${this.baseUrl}/api/Auth/login`,
      dto,
    );
  }

  refresh(dto: RefreshTokenRequestDto): Observable<AuthResponseDto> {
    return this.http.post<AuthResponseDto>(
      `${this.baseUrl}/api/Auth/refresh`,
      dto,
    );
  }

  logout(): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/api/Auth/logout`, {});
  }
}
