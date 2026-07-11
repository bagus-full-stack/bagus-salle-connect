with open('src/app/app.ts', 'r') as f:
    content = f.read()

content = content.replace("import {ConfirmModalComponent} from './shared/components/confirm-modal/confirm-modal.component';",
"import {ConfirmModalComponent} from './shared/components/confirm-modal/confirm-modal.component';\nimport {SessionExpiredModalComponent} from './features/errors/session-expired/session-expired.component';")

content = content.replace("imports: [RouterOutlet, ToastContainerComponent, ConfirmModalComponent],",
"imports: [RouterOutlet, ToastContainerComponent, ConfirmModalComponent, SessionExpiredModalComponent],")

content = content.replace("<app-confirm-modal></app-confirm-modal>",
"<app-confirm-modal></app-confirm-modal>\n    <app-session-expired-modal></app-session-expired-modal>")

with open('src/app/app.ts', 'w') as f:
    f.write(content)
