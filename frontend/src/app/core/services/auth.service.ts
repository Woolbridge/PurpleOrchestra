import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';

interface TokenResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  refresh_expires_in: number;
  token_type: string;
}

interface TokenPayload {
  exp: number;
  preferred_username?: string;
  name?: string;
  email?: string;
}

const STORAGE_KEY = 'po_auth';
const TOKEN_URL = `${environment.keycloakUrl}/realms/${environment.keycloakRealm}/protocol/openid-connect/token`;

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly isLoggedIn = signal(false);
  readonly username   = signal<string>('');

  constructor(private http: HttpClient, private router: Router) {
    this._restoreSession();
  }

  async login(user: string, pass: string): Promise<void> {
    const body = new HttpParams()
      .set('grant_type',    'password')
      .set('client_id',     environment.keycloakClientId)
      .set('username',      user)
      .set('password',      pass);

    const headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });
    const resp = await firstValueFrom(
      this.http.post<TokenResponse>(TOKEN_URL, body.toString(), { headers })
    );
    this._storeTokens(resp);
  }

  logout(): void {
    localStorage.removeItem(STORAGE_KEY);
    this.isLoggedIn.set(false);
    this.username.set('');
    this.router.navigate(['/login']);
  }

  getAccessToken(): string | null {
    const data = this._loadStorage();
    return data?.access_token ?? null;
  }

  isAuthenticated(): boolean {
    const data = this._loadStorage();
    if (!data) return false;
    const payload = this._decodePayload(data.access_token);
    if (!payload) return false;
    return payload.exp * 1000 > Date.now();
  }

  async refreshIfNeeded(): Promise<void> {
    const data = this._loadStorage();
    if (!data) return;
    const payload = this._decodePayload(data.access_token);
    if (!payload) return;
    // Refresh if token expires in less than 60 seconds
    if (payload.exp * 1000 - Date.now() > 60_000) return;

    try {
      const body = new HttpParams()
        .set('grant_type',    'refresh_token')
        .set('client_id',     environment.keycloakClientId)
        .set('refresh_token', data.refresh_token);
      const headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });
      const resp = await firstValueFrom(
        this.http.post<TokenResponse>(TOKEN_URL, body.toString(), { headers })
      );
      this._storeTokens(resp);
    } catch {
      this.logout();
    }
  }

  private _storeTokens(resp: TokenResponse): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      access_token:  resp.access_token,
      refresh_token: resp.refresh_token,
    }));
    const payload = this._decodePayload(resp.access_token);
    this.isLoggedIn.set(true);
    this.username.set(payload?.preferred_username ?? payload?.name ?? 'User');
  }

  private _restoreSession(): void {
    if (this.isAuthenticated()) {
      const data = this._loadStorage()!;
      const payload = this._decodePayload(data.access_token);
      this.isLoggedIn.set(true);
      this.username.set(payload?.preferred_username ?? 'User');
    }
  }

  private _loadStorage(): { access_token: string; refresh_token: string } | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  }

  private _decodePayload(token: string): TokenPayload | null {
    try {
      return JSON.parse(atob(token.split('.')[1])) as TokenPayload;
    } catch { return null; }
  }
}
