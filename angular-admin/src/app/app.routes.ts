import { Routes } from '@angular/router';
import { ListaClasesComponent } from './lista-clases.component';
import { DetalleClaseComponent } from './detalle-clase.component';
import { FormularioClaseComponent } from './formulario-clase.component';
import { ListaMatriculasComponent } from './lista-matriculas.component';
import { LoginAdminComponent } from './login-admin.component';
import { adminGuard } from './admin.guard';
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'clases' },
  { path: 'clases', component: ListaClasesComponent },
  { path: 'login', component: LoginAdminComponent },
  { path: 'clases/nuevo', component: FormularioClaseComponent, canActivate: [adminGuard] },
  { path: 'clases/:id/editar', component: FormularioClaseComponent, canActivate: [adminGuard] },
  { path: 'clases/:id', component: DetalleClaseComponent },
  { path: 'matriculas', component: ListaMatriculasComponent, canActivate: [adminGuard] },
  { path: '**', redirectTo: 'clases' }
];
