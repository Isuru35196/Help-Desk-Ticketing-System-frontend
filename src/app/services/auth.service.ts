import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { AuthResponse, LoginRequest, RegisterRequest, User } from '../models/auth.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  private readonly API_URL = 'http://localhost:5055/api/auth';
  private readonly TOKEN_KEY = 'helpdesk_jwt_token';
  private readonly USER_KEY = 'helpdesk_user_info';

  public currentUser = signal<AuthResponse | null>(this.getStoredUser());
  public isAuthenticated = computed(() => !!this.currentUser() && !!this.getToken());
  public userRole = computed(() => this.currentUser()?.role || '');

  private getStoredUser(): AuthResponse | null {
    const raw = localStorage.getItem(this.USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as AuthResponse;
    } catch {
      return null;
    }
  }

  public getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  public login(credentials: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.API_URL}/login`, credentials).pipe(
      tap((res) => {
        localStorage.setItem(this.TOKEN_KEY, res.token);
        localStorage.setItem(this.USER_KEY, JSON.stringify(res));
        this.currentUser.set(res);
      })
    );
  }

  public register(data: RegisterRequest): Observable<string> {
    return this.http.post(`${this.API_URL}/register`, data, { responseType: 'text' });
  }

  public logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    this.currentUser.set(null);
    this.router.navigate(['/login']);
  }

  public hasRole(roles: string[]): boolean {
    const currentRole = this.userRole();
    return roles.includes(currentRole);
  }
}
