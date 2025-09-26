import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { map, catchError, filter, take, switchMap, tap } from 'rxjs/operators';

import { jwtDecode as jwt_decode } from 'jwt-decode';

import { environment } from '../../../environments/environment.prod';
import { EAuthStatus } from '../interfaces/EAuthStatus';
import { loginResponse } from '../interfaces/loginResponse';
import { RefreshTokenResponse } from '../interfaces/RefreshTokenResponse';
import { CheckTokenResponse } from '../interfaces/CheckTokenResponse';
import { UserRole } from '../interfaces/UserRole';

const roleRouteMap: Record<string, string> = {
  'ROLE_USERS': '/dashboard',
};

@Injectable({
  providedIn: 'root'
})

export class AuthService {

  private readonly BASE_URL:string = environment.BASE_URL+'/auth1';

  private http                     = inject(HttpClient);

  private refreshTokenInProgress   = false;
  private refreshTokenSubject      = new BehaviorSubject<string | null>(null);
  private authChecked$             = new BehaviorSubject<boolean>(false);

  public _currentUser              = signal<string| null>(null);
  public _authStatus               = signal<EAuthStatus>(EAuthStatus.checking);
  
  public currentUser               = computed(()=> this._currentUser());
  public authStatus                = computed(() => this._authStatus());

  constructor() {            
      this.checkOutStatus().subscribe();
  }

  login(username:string, password:string) {
    
    const url = `${this.BASE_URL}/login`;
    const body ={username, password};
    const headers = new HttpHeaders({ 'Skip-Auth':'true' });

    return this.http.post<loginResponse>(url, body,{headers})
           .pipe(
             map(({user, access_token, refresh_token}) => {
               // 🔍 Debug: Verificar tokens recibidos
               console.log('🔍 Login response - username:', user);
               console.log('🔍 Login response - token length:', access_token?.length);
               console.log('🔍 Login response - token parts:', access_token?.split('.').length);
               console.log('🔍 Login response - refreshToken length:', refresh_token?.length);
               console.log('🔍 Login response - refreshToken parts:', refresh_token?.split('.').length);
               
               this.setAuthentication(user, access_token, refresh_token);
               return true;
             }),
              catchError(err => {
                console.error('🚨 Login error:', err);
                const msg = err.error?.message || 'Error al iniciar sesión';
                return throwError(() => ({ message: msg }));
              })
           );
  }

  refreshToken():Observable<RefreshTokenResponse>{
    
    if(this.refreshTokenInProgress){
      return this.refreshTokenSubject.pipe(
        filter(token=> token !== null),
        take(1),
        switchMap(token => {
          return of({
              message: 'Token actualizado desde subject',
              status:'success',
              data:{
                token:token!,
                refreshToken: localStorage.getItem('refreshToken') || ''
              }
          });
        })
      );
    }

    this.refreshTokenInProgress = true;
    this.refreshTokenSubject.next(null);

    if(typeof window !== 'undefined' && window.localStorage){
      const url = `${this.BASE_URL}/refresh-token`;
      const refreshToken = localStorage.getItem('refreshToken');

      if(!refreshToken){
        this.setUnauthenticated();
        return throwError(() => new Error('No existe el RefreshToken'));
      }

      // 🔍 Debug: Verificar refreshToken
      console.log('🔍 RefreshToken from localStorage:', refreshToken);
      console.log('🔍 RefreshToken parts:', refreshToken.split('.').length);

      const headers = new HttpHeaders({
        'Authorization': `Bearer ${refreshToken}`,
        'Skip-Auth': 'true'
      });

      return this.http.post<RefreshTokenResponse>(url, {}, {headers}).pipe(
            tap((resp:RefreshTokenResponse) =>{
                const {token, refreshToken: newRefreshToken} = resp.data;
                
                // 🔍 Debug: Verificar nuevos tokens
                console.log('🔍 New token from refresh - length:', token?.length);
                console.log('🔍 New token from refresh - parts:', token?.split('.').length);
                
                this.setAuthenticationFromToken(token, newRefreshToken);
                this.refreshTokenInProgress=false;
                this.refreshTokenSubject.next(token);
            }),
            catchError((err) => {
                console.error('🚨 Refresh token error:', err);
                this.refreshTokenInProgress=false;
                this.refreshTokenSubject.next(null);
                this.setUnauthenticated();
                return throwError(() => new Error('Error al refrescar el Token: ' + err.message));
            })
      );
    }

    return throwError(() => new Error('Error en el localStorage not found'));
  }

  private setAuthentication (user:string, token:string, refreshToken:string):void{
      // 🔍 Debug: Verificar tokens antes de guardar
      console.log('🔍 Setting authentication - user:', user);
      console.log('🔍 Setting authentication - token valid format:', this.isValidJwtFormat(token));
      console.log('🔍 Setting authentication - refreshToken valid format:', this.isValidJwtFormat(refreshToken));

      this._currentUser.set(user);
      this._authStatus.set(EAuthStatus.Authenticated);

      localStorage.setItem('token', token);
      localStorage.setItem('refreshToken', refreshToken);

      this.authChecked$.next(true);

      console.log('✅ Usuario autenticado:', user);
  }

  /**
   * Versión que decodifica directamente del token y actualiza el usuario
   */
  private setAuthenticationFromToken(token:string, refreshToken:string):void{
      try {
        // 🔍 Debug: Verificar token antes de decodificar
        console.log('🔍 Decoding token - length:', token?.length);
        console.log('🔍 Decoding token - parts:', token?.split('.').length);
        console.log('🔍 Decoding token - first 50 chars:', token?.substring(0, 50));

        if (!this.isValidJwtFormat(token)) {
          throw new Error('Token no tiene formato JWT válido');
        }

        const payload: any = jwt_decode(token);
        const username = payload.sub || payload.username;

        this._currentUser.set(username || null);
        this._authStatus.set(EAuthStatus.Authenticated);

        localStorage.setItem('token', token);
        localStorage.setItem('refreshToken', refreshToken);

        this.authChecked$.next(true);

        console.log('✅ Usuario autenticado desde token:', username, 'Roles:', payload.authorities);
      } catch (e) {
        console.error("🚨 Error al decodificar el token recibido:", e);
        console.error("🚨 Token problemático:", token);
        this.setUnauthenticated();
      }
  }

  checkOutStatus(): Observable<boolean>{
    // 🔧 Usar el método corregido
    if (typeof window === 'undefined' || !window.localStorage) {
      this.setUnauthenticated();
      return of(false);
    }

    const token = localStorage.getItem("token");

    if (!token) {
      console.log('❌ No se encontró token en localStorage');
      this.setUnauthenticated();
      return of(false);
    }

    // 🔍 Debug: Verificar token del localStorage
    console.log('🔍 Token from localStorage - length:', token.length);
    console.log('🔍 Token from localStorage - parts:', token.split('.').length);
    console.log('🔍 Token from localStorage - valid format:', this.isValidJwtFormat(token));

    if (!this.isValidJwtFormat(token)) {
      console.error('🚨 Token en localStorage no tiene formato válido');
      this.setUnauthenticated();
      return of(false);
    }

    const url = `${this.BASE_URL}/check-token`;
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    return this.http.get<CheckTokenResponse>(url, {headers}).pipe(
        map((resp:CheckTokenResponse) =>{
            if(resp.status!=='success'){
              console.log('❌ Check token response not successful:', resp);
              this.setUnauthenticated();
              return false;
            }
            const {token: newToken} = resp.data;
            
            // 🔍 Debug: Verificar nuevo token del servidor
            console.log('🔍 New token from server - length:', newToken?.length);
            console.log('🔍 New token from server - parts:', newToken?.split('.').length);
            
            // aquí refrescamos también los datos en memoria
            this.setAuthenticationFromToken(newToken, localStorage.getItem('refreshToken') || '');
            return true;
        }),
        catchError ((error) =>{
          console.error('🚨 Error al validar el status:', error);
          this.setUnauthenticated();
          return of(false);
        })
    );
 }

 logout(): void {
    if(typeof window!== 'undefined' && window.localStorage){
      console.log("🔄 Cerrando sesión...");

      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
    }

    this.setUnauthenticated();
 }

 // 🆕 Método centralizado para estado no autenticado
 private setUnauthenticated(): void {
    this._currentUser.set(null);
    this._authStatus.set(EAuthStatus.noAuthenticated);
    this.authChecked$.next(false);
    this.refreshTokenSubject.next(null);
    console.log('❌ Usuario no autenticado');
 }

 // 🆕 Método para validar formato JWT
 private isValidJwtFormat(token: string): boolean {
    if (!token || typeof token !== 'string') {
      return false;
    }
    
    const parts = token.split('.');
    return parts.length === 3 && parts.every(part => part.length > 0);
 }

 validRolInUserSession(): string {
    try {
      const roles = this.userRoles();
      const validRole = roles.find(role => roleRouteMap[role.roleName]);
      const route = validRole ? roleRouteMap[validRole?.roleName] : '/login';
      
      console.log('🔍 Valid roles found:', roles);
      console.log('🔍 Redirecting to:', route);
      
      return route;
    } catch (error) {
      console.error('🚨 Error getting user roles:', error);
      return '/login';
    }
 }

 public userRoles(): UserRole[]{
    const token = localStorage.getItem('token');
    console.log("🔍 Getting user roles - token exists:", !!token); 

    if (!token) {
      console.log("❌ No token found for getting roles");
      return [];
    }

    // 🔍 Debug adicional
    console.log("🔍 Token length:", token.length);
    console.log("🔍 Token parts:", token.split('.').length);
    console.log("🔍 Token starts with:", token.substring(0, 20) + "...");

    if (!this.isValidJwtFormat(token)) {
      console.error("🚨 Token no tiene formato JWT válido en userRoles");
      return [];
    }

    try {
      const payload: any = jwt_decode(token);
      console.log('🔍 Decoded payload:', payload);
      console.log('🔍 Payload authorities:', payload.authorities);

      if (!payload.authorities || !Array.isArray(payload.authorities)) {
        console.log("⚠️ No authorities found in token or not an array");
        return [];
      }

      const roles = payload.authorities.map((auth: any) => ({
        roleName: auth.authority || auth,  // Manejar diferentes estructuras
        Permissions: []
      }));

      console.log('✅ User roles extracted:', roles);
      return roles;
      
    } catch(error) {
      console.error('🚨 Error decodificando token en userRoles:', error);
      console.error('🚨 Problematic token:', token);
      return [];
    }
 }
}