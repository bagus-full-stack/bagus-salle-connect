import { CanActivateFn } from '@angular/router';

export const authGuard: CanActivateFn = () => true;
export const adminGuard: CanActivateFn = () => true;
export const superAdminGuard: CanActivateFn = () => true;
