	import { Component, inject, signal, computed, OnInit, effect } from '@angular/core';
	import { CommonModule } from '@angular/common';
	import { RouterModule } from '@angular/router';
	import { FormBuilder, ReactiveFormsModule, Validators, FormsModule } from '@angular/forms';
	import { AdminSidebarComponent } from '../../../shared/components/admin-sidebar/admin-sidebar.component';
	import { RoleService, AdminUser, AdminRole } from '../../../core/services/role.service';
	import { ToastService } from '../../../core/services/toast.service';
	import { Subject, timer, Subscription } from 'rxjs';
	import { debounceTime, distinctUntilChanged, switchMap, take, map } from 'rxjs/operators';
	
	interface PermissionRow {
	  feature: string;
	  user: boolean;
	  admin: boolean;
	  superAdmin: boolean;
	}
	
	@Component({
	  selector: 'app-admin-roles-page',
	  standalone: true,
	  imports: [CommonModule, RouterModule, ReactiveFormsModule, FormsModule, AdminSidebarComponent],
	  template: `
	    <div class="min-h-screen bg-gray-50 flex">
	      <!-- Sidebar -->
	      <app-admin-sidebar></app-admin-sidebar>
	
	      <!-- Main Content -->
	      <main class="flex-1 ml-64 p-8 overflow-auto">
	        
	        <!-- Access Banner -->
	        <div class="bg-[#1E2A3A] text-white p-3.5 rounded-xl mb-6 shadow-sm flex items-center gap-3">
	          <span class="material-icons text-amber-400">lock</span>
	          <span class="font-medium text-sm">Page accessible aux Super-Administrateurs uniquement. Toute modification des rôles est strictement tracée.</span>
	        </div>
	
	        <!-- Header -->
	        <div class="mb-6 flex items-center justify-between">
	          <div>
	            <h2 class="text-3xl font-bold font-display text-gray-900 tracking-tight">Gestion des rôles et accès</h2>
	            <p class="text-gray-500 mt-1">Gérez les permissions et les administrateurs du système</p>
	          </div>
	          <button 
	            (click)="openGrantModal()"
	            class="px-4 py-2 bg-amber-500 text-white font-bold rounded-lg hover:bg-amber-600 transition-colors shadow-sm flex items-center gap-2">
	            <span class="material-icons text-[20px]">person_add</span>
	            Attribuer un rôle admin
	          </button>
	        </div>
	
	        @if (isLoading()) {
	          <div class="flex justify-center p-12">
	            <span class="material-icons animate-spin text-amber-500 text-4xl">refresh</span>
	          </div>
	        } @else {
	          <!-- MATRICE DES PERMISSIONS -->
	          <div class="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden mb-8">
	            <div class="p-5 border-b border-gray-100 bg-gray-50/50">
	              <h3 class="font-bold text-gray-900 flex items-center gap-2">
	                <span class="material-icons text-gray-400 text-[20px]">verified_user</span>
	                Matrice des permissions
	              </h3>
	            </div>
	            <div class="overflow-x-auto max-h-[400px]">
	              <table class="w-full text-sm text-left">
	                <thead class="bg-white text-gray-500 font-medium sticky top-0 shadow-sm z-10">
	                  <tr>
	                    <th class="px-5 py-3 border-b border-gray-100">Fonctionnalité</th>
	                    <th class="px-5 py-3 border-b border-gray-100 text-center w-32 bg-gray-50 text-gray-600">Utilisateur</th>
	                    <th class="px-5 py-3 border-b border-gray-100 text-center w-32 bg-blue-50 text-blue-800">Admin</th>
	                    <th class="px-5 py-3 border-b border-gray-100 text-center w-32 bg-[#1E2A3A] text-white">Super-Admin</th>
	                  </tr>
	                </thead>
	                <tbody class="divide-y divide-gray-100">
	                  @for (row of permissionsMatrix; track row.feature) {
	                    <tr class="hover:bg-gray-50 transition-colors">
	                      <td class="px-5 py-3 font-medium text-gray-700">{{ row.feature }}</td>
	                      <td class="px-5 py-3 text-center bg-gray-50/50">
	                        @if (row.user) { <span class="material-icons text-emerald-500 text-[20px]">check_circle</span> }
	                        @else { <span class="material-icons text-red-400 text-[20px]">cancel</span> }
	                      </td>
	                      <td class="px-5 py-3 text-center bg-blue-50/30">
	                        @if (row.admin) { <span class="material-icons text-emerald-500 text-[20px]">check_circle</span> }
	                        @else { <span class="material-icons text-red-400 text-[20px]">cancel</span> }
	                      </td>
	                      <td class="px-5 py-3 text-center bg-gray-50/50">
	                        @if (row.superAdmin) { <span class="material-icons text-emerald-500 text-[20px]">check_circle</span> }
	                        @else { <span class="material-icons text-red-400 text-[20px]">cancel</span> }
	                      </td>
	                    </tr>
	                  }
	                </tbody>
	              </table>
	            </div>
	          </div>
	
	          <!-- LISTE ADMINS -->
	          <div class="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
	            <div class="p-5 border-b border-gray-100 flex items-center justify-between">
	              <h3 class="font-bold text-gray-900 flex items-center gap-2">
	                <span class="material-icons text-gray-400 text-[20px]">admin_panel_settings</span>
	                Comptes administrateurs ({{ adminUsers().length }})
	              </h3>
	            </div>
	            <div class="overflow-x-auto">
	              <table class="w-full text-sm text-left">
	                <thead class="bg-gray-50 text-gray-500 font-medium border-b border-gray-200">
	                  <tr>
	                    <th class="px-5 py-3">Nom</th>
	                    <th class="px-5 py-3">Email</th>
	                    <th class="px-5 py-3">Rôle</th>
	                    <th class="px-5 py-3">Attribué le</th>
	                    <th class="px-5 py-3">Attribué par</th>
	                    <th class="px-5 py-3 text-right">Actions</th>
	                  </tr>
	                </thead>
	                <tbody class="divide-y divide-gray-100">
	                  @for (admin of adminUsers(); track admin.id) {
	                    <tr class="hover:bg-gray-50 transition-colors">
	                      <td class="px-5 py-4 font-bold text-gray-900">{{ admin.name }}</td>
	                      <td class="px-5 py-4 text-gray-600">{{ admin.email }}</td>
	                      <td class="px-5 py-4">
	                        @if (admin.role === 'SUPER_ADMIN') {
	                          <span class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-[#1E2A3A] text-white shadow-sm">
	                            SUPER ADMIN
	                          </span>
	                        } @else {
	                          <span class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border border-[#1E2A3A] text-[#1E2A3A]">
	                            ADMIN
	                          </span>
	                        }
	                      </td>
	                      <td class="px-5 py-4 text-gray-500 text-xs font-mono">
	                        {{ admin.assignedAt | date:'dd/MM/yyyy HH:mm' }}
	                      </td>
	                      <td class="px-5 py-4 text-gray-600">
	                        {{ admin.assignedBy }}
	                      </td>
	                      <td class="px-5 py-4 text-right">
	                        <div class="flex items-center justify-end gap-3">
	                          <select 
	                            [ngModel]="admin.role" 
	                            (ngModelChange)="changeRole(admin, $event)"
	                            class="px-2 py-1 text-xs border border-gray-300 rounded focus:ring-1 focus:ring-amber-500 focus:border-amber-500 bg-white cursor-pointer font-medium text-gray-700">
	                            <option value="ADMIN">Rôle ADMIN</option>
	                            <option value="SUPER_ADMIN">Rôle SUPER_ADMIN</option>
	                          </select>
	                          
	                          <button 
	                            (click)="openRevokeModal(admin)"
	                            class="text-sm font-bold text-red-500 hover:text-red-700 transition-colors">
	                            Révoquer
	                          </button>
	                        </div>
	                      </td>
	                    </tr>
	                  }
	                </tbody>
	              </table>
	            </div>
	          </div>
	        }
	      </main>
	
	      <!-- MODAL ATTRIBUTION -->
	      @if (showGrantModal()) {
	        <div class="fixed inset-0 z-50 flex items-center justify-center p-4">
	          <div class="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" (click)="closeGrantModal()"></div>
	          
	          <div class="relative bg-white rounded-2xl shadow-xl w-full max-w-lg flex flex-col animate-in fade-in zoom-in-95 duration-200">
	            <div class="p-5 border-b border-gray-100 flex items-center justify-between shrink-0">
	              <h3 class="text-xl font-bold text-gray-900 flex items-center gap-2">
	                <span class="material-icons text-amber-500">person_add</span>
	                Attribuer un rôle administrateur
	              </h3>
	              <button (click)="closeGrantModal()" class="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
	                <span class="material-icons">close</span>
	              </button>
	            </div>
	            
	            <div class="p-6">
	              <form [formGroup]="grantForm" (ngSubmit)="grantRole()">
	                
	                <div class="mb-5">
	                  <label class="block text-sm font-bold text-gray-700 mb-1">Email de l'utilisateur</label>
	                  <input 
	                    type="email" 
	                    formControlName="userEmail" 
	                    placeholder="ex: jean.dupont@entreprise.com"
	                    class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-sm">
	                  @if (grantForm.get('userEmail')?.invalid && grantForm.get('userEmail')?.touched) {
	                    <p class="text-xs text-red-500 mt-1">Veuillez saisir une adresse email valide.</p>
	                  }
	                </div>
	
	                <div class="mb-6">
	                  <label class="block text-sm font-bold text-gray-700 mb-3">Niveau d'accès</label>
	                  
	                  <div class="space-y-3">
	                    <label class="flex items-start gap-3 p-3 border border-gray-200 rounded-xl cursor-pointer hover:bg-gray-50 transition-colors"
	                           [class.border-blue-500]="grantForm.get('role')?.value === 'ADMIN'"
	                           [class.bg-blue-50]="grantForm.get('role')?.value === 'ADMIN'">
	                      <input type="radio" formControlName="role" value="ADMIN" class="mt-1 text-blue-600 focus:ring-blue-500 border-gray-300">
	                      <div>
	                        <strong class="block text-gray-900">Admin</strong>
	                        <p class="text-xs text-gray-500 mt-0.5">Accès à la gestion des salles, réservations, factures, statistiques et audit.</p>
	                      </div>
	                    </label>
	
	                    <label class="flex items-start gap-3 p-3 border border-gray-200 rounded-xl cursor-pointer hover:bg-gray-50 transition-colors"
	                           [class.border-[#1E2A3A]]="grantForm.get('role')?.value === 'SUPER_ADMIN'"
	                           [class.bg-gray-100]="grantForm.get('role')?.value === 'SUPER_ADMIN'">
	                      <input type="radio" formControlName="role" value="SUPER_ADMIN" class="mt-1 text-[#1E2A3A] focus:ring-[#1E2A3A] border-gray-300">
	                      <div>
	                        <strong class="block text-gray-900">Super-Admin</strong>
	                        <p class="text-xs text-gray-500 mt-0.5">Accès complet. Inclut la gestion des rôles, la configuration globale du système et les paramètres avancés.</p>
	                      </div>
	                    </label>
	                  </div>
	                </div>
	
	                @if (grantForm.get('role')?.value === 'SUPER_ADMIN') {
	                  <div class="bg-red-50 border border-red-200 p-3 rounded-lg mb-6 text-sm text-red-800 flex gap-2 items-start">
	                    <span class="material-icons text-red-500 text-[20px]">warning</span>
	                    <div>
	                      <strong class="block mb-0.5">Privilèges étendus</strong>
	                      Le rôle Super-Admin donne un accès complet et irrévocable par les autres admins. Cette attribution sera tracée dans le journal d'audit.
	                    </div>
	                  </div>
	                }
	
	                <div class="flex items-center justify-between pt-4 border-t border-gray-100 mt-2">
	                  <span class="text-xs text-gray-400 italic">Action journalisée dans les logs d'audit.</span>
	                  <div class="flex gap-3">
	                    <button type="button" (click)="closeGrantModal()" class="px-4 py-2 text-sm font-bold text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
	                      Annuler
	                    </button>
	                    <button 
	                      type="submit" 
	                      [disabled]="grantForm.invalid || isSubmitting()"
	                      class="px-4 py-2 text-sm font-bold bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-colors disabled:opacity-50 shadow-sm flex items-center gap-2">
	                      @if (isSubmitting()) { <span class="material-icons animate-spin text-[18px]">refresh</span> }
	                      Confirmer l'attribution
	                    </button>
	                  </div>
	                </div>
	
	              </form>
	            </div>
	          </div>
	        </div>
	      }
	
	      <!-- MODAL RÉVOCATION -->
	      @if (showRevokeModal()) {
	        <div class="fixed inset-0 z-50 flex items-center justify-center p-4">
	          <div class="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" (click)="closeRevokeModal()"></div>
	          
	          <div class="relative bg-white rounded-2xl shadow-xl w-full max-w-md flex flex-col animate-in fade-in zoom-in-95 duration-200 p-6 text-center">
	            
	            <div class="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
	              <span class="material-icons text-red-600">person_remove</span>
	            </div>
	            
	            <h3 class="text-lg font-bold text-gray-900 mb-2">
	              Révoquer le rôle {{ showRevokeModal()?.role }} de {{ showRevokeModal()?.name }} ?
	            </h3>
	            
	            <p class="text-sm text-gray-500 mb-6">
	              Cette action entraînera une perte d'accès immédiate au back-office pour cet utilisateur. Son compte redeviendra un compte client standard.
	            </p>
	            
	            <div class="flex gap-3 w-full">
	              <button 
	                (click)="closeRevokeModal()" 
	                class="flex-1 px-4 py-2 bg-gray-100 text-gray-800 font-bold rounded-lg hover:bg-gray-200 transition-colors">
	                Annuler
	              </button>
	              <button 
	                (click)="revokeRole()"
	                [disabled]="revokeCountdown() > 0 || isSubmitting()"
	                class="flex-1 px-4 py-2 bg-red-600 text-white font-bold rounded-lg hover:bg-red-700 transition-colors disabled:bg-red-400 flex items-center justify-center gap-2">
	                @if (isSubmitting()) { 
	                  <span class="material-icons animate-spin text-[18px]">refresh</span>
	                } @else if (revokeCountdown() > 0) {
	                  Patientez ({{ revokeCountdown() }}s)
	                } @else {
	                  Confirmer la révocation
	                }
	              </button>
	            </div>
	          </div>
	        </div>
	      }
	
	    </div>
	  `
	})
	export class AdminRolesPageComponent implements OnInit {
	  roleService = inject(RoleService);
	  toastService = inject(ToastService);
	  fb = inject(FormBuilder);
	
	  isLoading = signal(true);
	  adminUsers = signal<AdminUser[]>([]);
	  isSubmitting = signal(false);
	
	  // Modals
	  showGrantModal = signal(false);
	  showRevokeModal = signal<AdminUser | null>(null);
	  revokeCountdown = signal(0);
	  private countdownSub?: Subscription;
	
	  grantForm = this.fb.group({
	    userEmail: ['', [Validators.required, Validators.email]],
	    role: ['ADMIN' as AdminRole, Validators.required]
	  });
	
	  permissionsMatrix: PermissionRow[] = [
	    { feature: 'Consulter les salles', user: true, admin: true, superAdmin: true },
	    { feature: 'Faire une réservation', user: true, admin: true, superAdmin: true },
	    { feature: 'Consulter ses factures', user: true, admin: true, superAdmin: true },
	    { feature: 'Gérer les salles et équipements', user: false, admin: true, superAdmin: true },
	    { feature: 'Gérer les demandes de réservation', user: false, admin: true, superAdmin: true },
	    { feature: 'Accéder aux statistiques globales', user: false, admin: true, superAdmin: true },
	    { feature: 'Valider les paiements manuels', user: false, admin: true, superAdmin: true },
	    { feature: "Consulter les logs d'audit", user: false, admin: true, superAdmin: true },
	    { feature: 'Bloquer un compte client', user: false, admin: true, superAdmin: true },
	    { feature: 'Gérer les rôles administrateurs', user: false, admin: false, superAdmin: true },
	    { feature: 'Modifier les configurations du système', user: false, admin: false, superAdmin: true },
	    { feature: 'Accéder aux documents sensibles (RGPD)', user: false, admin: false, superAdmin: true }
	  ];
	
	  ngOnInit() {
	    this.loadAdmins();
	  }
	
	  loadAdmins() {
	    this.isLoading.set(true);
	    this.roleService.getAdminUsers().subscribe({
	      next: (users) => {
	        this.adminUsers.set(users);
	        this.isLoading.set(false);
	      },
	      error: () => {
	        this.toastService.error('Erreur', 'Impossible de charger les administrateurs');
	        this.isLoading.set(false);
	      }
	    });
	  }
	
	  changeRole(admin: AdminUser, newRole: string) {
	    if (admin.role === newRole) return;
	    const roleStr = newRole as AdminRole;
	    
	    if (roleStr === 'SUPER_ADMIN') {
	      if (!confirm('Attention : Le rôle SUPER_ADMIN donne un accès complet et irrévocable. Confirmer ?')) {
	        // revert local change visually
	        this.loadAdmins();
	        return;
	      }
	    }
	    
	    this.roleService.changeRole(admin.id, roleStr).subscribe({
	      next: () => {
	        this.toastService.success('Succès', `Le rôle de ${admin.name} a été modifié en ${roleStr}`);
	        this.loadAdmins();
	      },
	      error: () => {
	        this.toastService.error('Erreur', 'Impossible de modifier le rôle');
	        this.loadAdmins();
	      }
	    });
	  }
	
	  // Grant
	  openGrantModal() {
	    this.grantForm.reset({ role: 'ADMIN' });
	    this.showGrantModal.set(true);
	  }
	
	  closeGrantModal() {
	    this.showGrantModal.set(false);
	  }
	
	  grantRole() {
	    if (this.grantForm.invalid) return;
	    
	    this.isSubmitting.set(true);
	    const formVal = this.grantForm.value;
	    
	    this.roleService.grantRole(formVal.userEmail!, formVal.role as AdminRole).subscribe({
	      next: (newUser) => {
	        this.toastService.success('Succès', 'Rôle attribué avec succès');
	        this.adminUsers.update(list => [...list, newUser]);
	        this.closeGrantModal();
	        this.isSubmitting.set(false);
	      },
	      error: () => {
	        this.toastService.error('Erreur', "Impossible d'attribuer le rôle");
	        this.isSubmitting.set(false);
	      }
	    });
	  }
	
	  // Revoke
	  openRevokeModal(admin: AdminUser) {
	    this.showRevokeModal.set(admin);
	    this.revokeCountdown.set(3);
	    
	    if (this.countdownSub) this.countdownSub.unsubscribe();
	    this.countdownSub = timer(1000, 1000).pipe(
	      take(3)
	    ).subscribe({
	      next: () => this.revokeCountdown.update(v => v - 1),
	      complete: () => this.revokeCountdown.set(0)
	    });
	  }
	
	  closeRevokeModal() {
	    this.showRevokeModal.set(null);
	    if (this.countdownSub) this.countdownSub.unsubscribe();
	  }
	
	  revokeRole() {
	    const admin = this.showRevokeModal();
	    if (!admin || this.revokeCountdown() > 0) return;
	    
	    this.isSubmitting.set(true);
	    this.roleService.revokeRole(admin.id).subscribe({
	      next: () => {
	        this.toastService.success('Succès', 'Rôle révoqué avec succès');
	        this.adminUsers.update(list => list.filter(u => u.id !== admin.id));
	        this.closeRevokeModal();
	        this.isSubmitting.set(false);
	      },
	      error: () => {
	        this.toastService.error('Erreur', 'Impossible de révoquer le rôle');
	        this.isSubmitting.set(false);
	      }
	    });
	  }
	}
