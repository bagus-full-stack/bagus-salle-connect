import re

with open('src/app/app.routes.ts', 'r') as f:
    content = f.read()

# Update imports
new_imports = """
import { SessionExpiredPageComponent } from './features/errors/session-expired/session-expired.component';
import { ForbiddenPageComponent } from './features/errors/forbidden/forbidden-page.component';
import { ServerErrorPageComponent } from './features/errors/server-error/server-error-page.component';
import { NotFoundPageComponent } from './features/errors/not-found/not-found-page.component';
"""

# Replace in placeholders import
content = re.sub(
    r'import \{\s*HowItWorksPageComponent,\s*SessionExpiredPageComponent,\s*GdprConfirmationPageComponent,\s*AdminRoomStatsPageComponent,\s*SlotBlockingPageComponent,\s*AdminAnalyticsPageComponent,\s*AdminSettingsPageComponent,\s*EmailTemplatesPageComponent,\s*ForbiddenPageComponent,\s*ServerErrorPageComponent,\s*NotFoundPageComponent\s*\}\s*from\s*\'./pages/placeholders\';',
    """import {
  HowItWorksPageComponent,
  GdprConfirmationPageComponent,
  AdminRoomStatsPageComponent, SlotBlockingPageComponent, AdminAnalyticsPageComponent, AdminSettingsPageComponent, EmailTemplatesPageComponent,
} from './pages/placeholders';""" + new_imports,
    content,
    flags=re.MULTILINE
)

with open('src/app/app.routes.ts', 'w') as f:
    f.write(content)
