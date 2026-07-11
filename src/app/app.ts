import {ChangeDetectionStrategy, Component} from '@angular/core';
import {RouterOutlet} from '@angular/router';
import {ToastContainerComponent} from './shared/components/toast/toast.component';
import {ConfirmModalComponent} from './shared/components/confirm-modal/confirm-modal.component';
import {SessionExpiredModalComponent} from './features/errors/session-expired/session-expired.component';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-root',
  imports: [RouterOutlet, ToastContainerComponent, ConfirmModalComponent, SessionExpiredModalComponent],
  template: `
    <main>
      <router-outlet></router-outlet>
    </main>
    <app-toast-container></app-toast-container>
    <app-confirm-modal></app-confirm-modal>
    <app-session-expired-modal></app-session-expired-modal>
  `,
})
export class App {}
