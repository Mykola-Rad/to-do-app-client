import {
  HttpErrorResponse,
  HttpInterceptorFn,
  HttpRequest,
  HttpHandlerFn,
} from '@angular/common/http';
import { inject } from '@angular/core';
import {
  BehaviorSubject,
  catchError,
  filter,
  switchMap,
  take,
  throwError,
  Observable,
} from 'rxjs';
import { AuthService } from './auth.service';

const PUBLIC_AUTH_PATHS = [
  '/api/Auth/login',
  '/api/Auth/register',
  '/api/Auth/refresh',
  '/api/Auth/logout',
];

function isPublicAuthRequest(url: string): boolean {
  return PUBLIC_AUTH_PATHS.some((path) => url.includes(path));
}

let isRefreshing = false;
const refreshTokenSubject$ = new BehaviorSubject<string | null>(null);

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const token = authService.getAccessToken();

  const authorizedRequest =
    token && !isPublicAuthRequest(req.url) ? injectToken(req, token) : req;

  return next(authorizedRequest).pipe(
    catchError((error: HttpErrorResponse) => {
      const shouldRefresh =
        error.status === 401 && !isPublicAuthRequest(req.url);

      if (!shouldRefresh) {
        return throwError(() => error);
      }

      return handle401Error(req, next, authService);
    }),
  );
};

function injectToken(
  req: HttpRequest<unknown>,
  token: string,
): HttpRequest<unknown> {
  return req.clone({
    setHeaders: { Authorization: `Bearer ${token}` },
  });
}

function handle401Error(
  req: HttpRequest<unknown>,
  next: HttpHandlerFn,
  authService: AuthService,
): Observable<any> {
  if (!isRefreshing) {
    isRefreshing = true;
    refreshTokenSubject$.next(null);

    return authService.refreshSession().pipe(
      switchMap((session) => {
        isRefreshing = false;
        refreshTokenSubject$.next(session.accessToken);
        return next(injectToken(req, session.accessToken));
      }),
      catchError((refreshError) => {
        isRefreshing = false;
        authService.purgeSessionAndRedirect();
        return throwError(() => refreshError);
      }),
    );
  } else {
    return refreshTokenSubject$.pipe(
      filter((token) => token !== null),
      take(1),
      switchMap((token) => next(injectToken(req, token!))),
    );
  }
}
