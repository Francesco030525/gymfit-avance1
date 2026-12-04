import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { NgClass, NgFor, NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Clase } from './modelos';
import { GymfitService } from './gymfit.service';
import { MantenimientoDirective } from './mantenimiento.directive';
import { AdminAuthService } from './admin-auth.service';
import { mensajeApi } from './errores-api';
@Component({
  standalone: true, imports: [NgFor, NgIf, NgClass, RouterLink, MantenimientoDirective],
  template: `<div class="d-flex justify-content-between align-items-center mb-3"><h1>Clases</h1><a *ngIf="auth.usuario()" class="btn btn-primary" routerLink="/clases/nuevo">Nueva clase</a></div>
    <p *ngIf="error" class="alert alert-danger">{{error}}</p>
    <p *ngIf="cargando">Cargando clases…</p>
    <div class="row g-3"><div class="col-md-6 col-lg-4" *ngFor="let clase of clases">
      <article class="card h-100" [appMantenimiento]="clase.estado === 'mantenimiento'"><div class="card-body">
      <h2 class="h5">{{clase.nombre}}</h2><p>{{clase.sede}} · {{clase.fecha}} {{clase.horaInicio}}</p>
      <p>{{ocupacion(clase.id)}} / {{clase.capacidad}} matrículas activas</p>
      <span class="badge mb-3" [ngClass]="clase.estado === 'disponible' ? 'text-bg-success' : 'text-bg-warning'">{{clase.estado}}</span>
      <div class="d-flex gap-2"><a class="btn btn-sm btn-outline-secondary" [routerLink]="['/clases', clase.id]">Detalle</a>
      <a *ngIf="auth.usuario()" class="btn btn-sm btn-outline-primary" [routerLink]="['/clases', clase.id, 'editar']">Editar</a>
      <button *ngIf="auth.usuario()" class="btn btn-sm btn-outline-danger" (click)="eliminar(clase)">Eliminar</button></div>
      </div></article></div></div>`
})
export class ListaClasesComponent implements OnInit {
  private api = inject(GymfitService);
  auth = inject(AdminAuthService);
  private cdr = inject(ChangeDetectorRef);
  clases: Clase[] = []; error = ''; cargando = true;
  ngOnInit() { this.cargar(); }
  cargar() {
    this.cargando = true;
    this.api.clases().subscribe({
      next: clases => { this.clases = clases; this.cargando = false; this.cdr.markForCheck(); },
      error: fallo => { this.error = mensajeApi(fallo, 'No se pudieron cargar las clases.'); this.cargando = false; this.cdr.markForCheck(); }
    });
  }
  ocupacion(id: string) { return this.clases.find(c => String(c.id) === String(id))?.ocupacion?.activas ?? 0; }
  eliminar(clase: Clase) {
    this.error = '';
    if ((clase.ocupacion?.activas || 0) > 0) {
      this.error = 'Esta clase tiene matrículas y no se puede eliminar.';
      return;
    }
    if (!confirm(`¿Eliminar la clase ${clase.nombre}?`)) return;
    this.api.eliminar(clase.id).subscribe({
      next: () => this.cargar(),
      error: fallo => { this.error = mensajeApi(fallo, 'No se pudo eliminar la clase.'); this.cdr.markForCheck(); }
    });
  }
}
