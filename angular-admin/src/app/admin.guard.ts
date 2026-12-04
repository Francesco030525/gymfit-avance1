import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AdminAuthService } from './admin-auth.service';

export const adminGuard: CanActivateFn = () => inject(AdminAuthService).estaAutenticado()
  ? true : inject(Router).createUrlTree(['/login']);
