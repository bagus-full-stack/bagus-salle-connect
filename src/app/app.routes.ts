import { Routes } from '@angular/router';
import { authGuard, adminGuard, superAdminGuard } from './core/guards/auth.guard';
import { HomePageComponent } from './features/public/home/home-page.component';
import { RoomDetailPageComponent } from './features/public/room-detail/room-detail-page.component';
import { CheckoutFlowPageComponent } from './features/checkout/checkout-flow/checkout-flow-page.component';
import { RegisterPageComponent } from './features/auth/register/register-page.component';
import { LoginPageComponent } from './features/auth/login/login-page.component';
import { VerifyEmailPageComponent } from './features/auth/verify-email/verify-email-page.component';
import { ClientDashboardPageComponent } from './features/client/dashboard/client-dashboard-page.component';
import { ReservationDetailPageComponent } from './features/client/reservation-detail/reservation-detail-page.component';
import { ProfilePageComponent } from './features/client/profile/profile-page.component';
import { AdminDashboardPageComponent } from './features/admin/dashboard/admin-dashboard-page.component';
import { AdminRequestsPageComponent } from './features/admin/requests/admin-requests-page.component';
import { AdminRequestDetailPageComponent } from './features/admin/request-detail/admin-request-detail-page.component';
import { AdminPaymentsPageComponent } from './features/admin/payments/admin-payments-page.component';
import { AdminRoomsPageComponent } from './features/admin/rooms/admin-rooms-page.component';
import { AdminAuditPageComponent } from './features/admin/audit/admin-audit-page.component';
import { AdminUsersPageComponent } from './features/admin/users/admin-users-page.component';
import { AdminRolesPageComponent } from './features/admin/roles/admin-roles-page.component';
import { ForgotPasswordPageComponent } from './features/auth/forgot-password/forgot-password-page.component';
import { ResetPasswordPageComponent } from './features/auth/reset-password/reset-password-page.component';
import { InvoiceDetailPageComponent } from './features/client/invoice-detail/invoice-detail-page.component';
import { CancelReservationPageComponent } from './features/client/cancel-reservation/cancel-reservation-page.component';
import { CheckoutConflictPageComponent } from './features/checkout/conflict/checkout-conflict-page.component';
import { AccountBlockedPageComponent } from './features/client/account-blocked/account-blocked-page.component';
import { ClientInvoicesPageComponent } from './features/client/invoices/client-invoices-page.component';
import { NotificationsPageComponent } from './features/client/notifications/notifications-page.component';
import { AvailabilityPageComponent } from './features/public/availability/availability-page.component';
import { AdminRoomStatsPageComponent } from './features/admin/room-stats/admin-room-stats-page.component';
import { AdminSettingsPageComponent } from './features/admin/settings/admin-settings-page.component';
import { EmailTemplatesPageComponent } from './features/admin/email-templates/email-templates-page.component';
import { HowItWorksPageComponent } from './features/public/how-it-works/how-it-works-page.component';
import { GdprConfirmationPageComponent } from './features/client/gdpr-confirmation/gdpr-confirmation-page.component';
import { AdminAnalyticsPageComponent } from './features/admin/analytics/admin-analytics-page.component';
import { SlotBlockingPageComponent } from './features/admin/slot-blocking/slot-blocking-page.component';
import { SessionExpiredPageComponent } from './features/errors/session-expired/session-expired.component';
import { ForbiddenPageComponent } from './features/errors/forbidden/forbidden-page.component';
import { ServerErrorPageComponent } from './features/errors/server-error/server-error-page.component';
import { NotFoundPageComponent } from './features/errors/not-found/not-found-page.component';


export const routes: Routes = [
  // Public
  { path: '', component: HomePageComponent },
  { path: 'salles/disponibilite', component: AvailabilityPageComponent },
  { path: 'salles/:id', component: RoomDetailPageComponent },
  { path: 'comment-ca-marche', component: HowItWorksPageComponent },
  
  // Auth
  { path: 'auth/login', component: LoginPageComponent },
  { path: 'auth/register', component: RegisterPageComponent },
  { path: 'auth/verify-email', component: VerifyEmailPageComponent },
  { path: 'auth/forgot-password', component: ForgotPasswordPageComponent },
  { path: 'auth/reset-password', component: ResetPasswordPageComponent },
  { path: 'auth/session-expired', component: SessionExpiredPageComponent },
  
  // Checkout
  { path: 'checkout', component: CheckoutFlowPageComponent, canActivate: [authGuard] },
  { path: 'checkout/conflict', component: CheckoutConflictPageComponent },
  
  // Client (protégé)
  { path: 'mon-espace', canActivate: [authGuard], children: [
    { path: '', component: ClientDashboardPageComponent },
    { path: 'reservation/:id', component: ReservationDetailPageComponent },
    { path: 'reservation/:id/cancel', component: CancelReservationPageComponent },
    { path: 'factures', component: ClientInvoicesPageComponent },
    { path: 'facture/:id', component: InvoiceDetailPageComponent },
    { path: 'notifications', component: NotificationsPageComponent },
    { path: 'profil', component: ProfilePageComponent },
    { path: 'rgpd/confirmation', component: GdprConfirmationPageComponent }
  ]},
  
  // Admin (protégé ADMIN+)
  { path: 'admin', canActivate: [authGuard, adminGuard], children: [
    { path: '', component: AdminDashboardPageComponent },
    { path: 'demandes', component: AdminRequestsPageComponent },
    { path: 'demandes/:id', component: AdminRequestDetailPageComponent },
    { path: 'paiements', component: AdminPaymentsPageComponent },
    { path: 'salles', component: AdminRoomsPageComponent },
    { path: 'salles/:id', component: AdminRoomStatsPageComponent },
    { path: 'salles/:id/blocage', component: SlotBlockingPageComponent },
    { path: 'utilisateurs', component: AdminUsersPageComponent },
    { path: 'audit', component: AdminAuditPageComponent },
    { path: 'roles', canActivate: [superAdminGuard], component: AdminRolesPageComponent },
    { path: 'analytics', component: AdminAnalyticsPageComponent },
    { path: 'parametres', canActivate: [superAdminGuard], component: AdminSettingsPageComponent },
    { path: 'email-templates', component: EmailTemplatesPageComponent }
  ]},
  
  // Errors
  { path: '403', component: ForbiddenPageComponent },
  { path: '500', component: ServerErrorPageComponent },
  { path: 'compte-bloque', component: AccountBlockedPageComponent, canActivate: [authGuard] },
  
  // Wildcard 404
  { path: '**', component: NotFoundPageComponent }
];
