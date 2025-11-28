import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { BehaviorSubject, Observable, throwError, of } from 'rxjs';
import { tap, catchError, delay, map } from 'rxjs/operators';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { LoginRequest, LoginResponse, Usuario } from '../models/auth.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly API_URL = `${environment.apiUrl}/auth`;
  private readonly TOKEN_KEY = 'access_token';
  private readonly USER_KEY = 'current_user';
  
  private currentUserSubject = new BehaviorSubject<Usuario | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();
  
  private isAuthenticatedSubject = new BehaviorSubject<boolean>(false);
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  constructor(
    private http: HttpClient,
    private router: Router
  ) {
    this.loadStoredUser();
  }

  loginMock(credentials: LoginRequest): Observable<LoginResponse> {
    const usuarios = [
      {
        id: '1',
        email: 'admin@hospital.com',
        password: 'admin123',
        nombre: 'Admin',
        apellido: 'Sistema',
        rol: 'ADMIN' as const,
        activo: true
      },
      {
        id: '2',
        email: 'medico@hospital.com',
        password: 'medico123',
        nombre: 'Dr. Juan',
        apellido: 'Pérez',
        rol: 'MEDICO' as const,
        activo: true
      },
      {
        id: '3',
        email: 'paciente@hospital.com',
        password: 'paciente123',
        nombre: 'María',
        apellido: 'González',
        rol: 'PACIENTE' as const,
        activo: true
      }
    ];

    return of(null).pipe(
      delay(800),
      tap(() => {
        const user = usuarios.find(u => 
          u.email === credentials.email && u.password === credentials.password
        );
        if (!user) {
          throw new Error('Credenciales incorrectas');
        }
      }),
      map(() => {
        const user = usuarios.find(u => 
          u.email === credentials.email && u.password === credentials.password
        );
        const { password, ...userWithoutPassword } = user!;
        const response: LoginResponse = {
          token: this.generateMockJWT(userWithoutPassword),
          user: userWithoutPassword,
          expiresIn: 3600
        };
        this.handleAuthSuccess(response);
        return response;
      }),
      catchError(this.handleAuthError.bind(this))
    );
  }

  logout(): void {
    this.clearAuthData();
    this.router.navigate(['/login']);
  }

  isAuthenticated(): boolean {
    const token = this.getToken();
    const user = this.getCurrentUser();
    const isValid = token !== null && user !== null && !this.isTokenExpired(token);
    this.isAuthenticatedSubject.next(isValid);
    return isValid;
  }

  hasRole(roles: string[]): boolean {
    const user = this.getCurrentUser();
    return user ? roles.includes(user.rol) : false;
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  getCurrentUser(): Usuario | null {
    return this.currentUserSubject.value;
  }

  redirectToDashboard(): void {
    const user = this.getCurrentUser();
    if (!user) {
      this.router.navigate(['/login']);
      return;
    }

    switch (user.rol) {
      case 'ADMIN':
        this.router.navigate(['/dashboard']);
        break;
      case 'MEDICO':
        this.router.navigate(['/medico-dashboard']);
        break;
      case 'PACIENTE':
        this.router.navigate(['/patient-dashboard']);
        break;
    }
  }

  private handleAuthSuccess(response: LoginResponse): void {
    localStorage.setItem(this.TOKEN_KEY, response.token);
    localStorage.setItem(this.USER_KEY, JSON.stringify(response.user));
    this.currentUserSubject.next(response.user);
    this.isAuthenticatedSubject.next(true);
  }

  private clearAuthData(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    this.currentUserSubject.next(null);
    this.isAuthenticatedSubject.next(false);
  }

  private loadStoredUser(): void {
    const token = this.getToken();
    const userData = localStorage.getItem(this.USER_KEY);
    
    if (token && userData && !this.isTokenExpired(token)) {
      try {
        const user = JSON.parse(userData);
        this.currentUserSubject.next(user);
        this.isAuthenticatedSubject.next(true);
      } catch (error) {
        this.clearAuthData();
      }
    }
  }

  private isTokenExpired(token: string): boolean {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const currentTime = Math.floor(Date.now() / 1000);
      return payload.exp < currentTime;
    } catch (error) {
      return true;
    }
  }

  private handleAuthError(error: any): Observable<never> {
    const errorMessage = error instanceof Error ? error.message : 'Error de autenticación';
    return throwError(() => new Error(errorMessage));
  }

  private generateMockJWT(user: any): string {
    const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const payload = btoa(JSON.stringify({
      sub: user.email,
      userId: user.id,
      rol: user.rol,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 3600
    }));
    return `${header}.${payload}.mock-signature`;
  }
}