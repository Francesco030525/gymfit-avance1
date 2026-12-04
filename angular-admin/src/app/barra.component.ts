import { Component, inject } from '@angular/core';
import { NgIf } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AdminAuthService } from './admin-auth.service';
@Component({
  selector: 'app-barra', standalone: true, imports: [NgIf, RouterLink, RouterLinkActive],
  template: `<nav class="navbar navbar-dark bg-dark"><div class="container"><a class="navbar-brand fw-bold" routerLink="/clases">GymFit Admin</a><div class="d-flex gap-3 align-items-center">
    <a class="text-white" routerLink="/clases" routerLinkActive="fw-bold">Clases</a>
    <a *ngIf="auth.usuario()" class="text-white" routerLink="/matriculas" routerLinkActive="fw-bold">Matrículas</a>
    <button *ngIf="auth.usuario(); else entrar" class="btn btn-sm btn-outline-light" (click)="salir()">Salir: {{auth.usuario()?.nombre}}</button>
    <ng-template #entrar><a class="text-white" routerLink="/login">Iniciar sesión</a></ng-template>
    </div></div></nav>`
})
export class BarraComponent {
  auth = inject(AdminAuthService);
  private router = inject(Router);
  salir() { this.auth.salir(); this.router.navigate(['/clases']); }
}
