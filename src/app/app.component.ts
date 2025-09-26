import { Component, computed, effect, inject, OnInit } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { AuthService } from './auth/service/auth.service';
import { EAuthStatus } from './auth/interfaces/EAuthStatus';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet,CommonModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})

export class AppComponent {

  private authservice = inject(AuthService);
  private routers = inject(Router);

  // Esta lógica está bien, se encarga de que el router-outlet se muestre solo
  // cuando el chequeo inicial ha terminado.
  public finishAuthCheck = computed<boolean>(() => {
    return this.authservice.authStatus() !== EAuthStatus.checking;
  });

  // 👇 Lógica de redirección corregida
  public authStatusChangedEffects = effect(() => {
    
    const status = this.authservice.authStatus();
    const currentUrl = this.routers.url;

    console.log('AuthStatusChanged:', { status, currentUrl });

    switch (status) {
      case EAuthStatus.Authenticated:
        // Si el usuario está autenticado y la URL actual es /login, redirigir al dashboard
        /*if (currentUrl === '/login') {
          const redirectUrl = this.authservice.validRolInUserSession();
          console.log('Redirigiendo a:', redirectUrl);
          this.routers.navigateByUrl(redirectUrl);
        }*/
        this.routers.navigateByUrl("/dashboard");
        break;
      case EAuthStatus.noAuthenticated:
        // Si el usuario NO está autenticado y la URL actual no es /login, redirigir al login
        if (currentUrl !== '/login') {
          this.routers.navigateByUrl('/login');
        }
        break;
      default: // EAuthStatus.checking
        // No hacer nada mientras el chequeo está en curso
        break;
    }
  });
}
