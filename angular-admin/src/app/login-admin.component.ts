import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { NgIf } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AdminAuthService } from './admin-auth.service';
import { mensajeApi } from './errores-api';

@Component({
  standalone: true, imports: [NgIf, ReactiveFormsModule],
  template: `<h1>Inicio de sesión administrativo</h1>
    <p>Cuenta ficticia: demo+gymfit-a90000001@gymfit.pe / solo-demo-2026</p>
    <p *ngIf="error" role="alert" class="alert alert-danger">{{error}}</p>
    <form [formGroup]="form" (ngSubmit)="entrar()" class="card card-body col-md-6">
      <label for="correo">Correo</label><input id="correo" class="form-control mb-3" formControlName="correo">
      <label for="password">Contraseña</label><input id="password" type="password" class="form-control mb-3" formControlName="password">
      <button class="btn btn-primary" [disabled]="cargando">{{cargando ? 'Entrando...' : 'Entrar'}}</button>
    </form>`
})
export class LoginAdminComponent {
  private fb = inject(FormBuilder); private auth = inject(AdminAuthService);
  private router = inject(Router); private cdr = inject(ChangeDetectorRef);
  cargando = false; error = '';
  form = this.fb.nonNullable.group({ correo: ['', [Validators.required, Validators.email]], password: ['', Validators.required] });
  entrar() {
    this.error = '';
    if (this.form.invalid) { this.form.markAllAsTouched(); this.error = 'Escribe un correo y una contraseña válidos.'; return; }
    this.cargando = true;
    const { correo, password } = this.form.getRawValue();
    this.auth.login(correo.trim().toLowerCase(), password).subscribe({
      next: () => this.router.navigate(['/matriculas']),
      error: fallo => { this.error = mensajeApi(fallo, 'No se pudo iniciar sesión.'); this.cargando = false; this.cdr.markForCheck(); }
    });
  }
}
