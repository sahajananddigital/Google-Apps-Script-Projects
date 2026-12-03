# Todo Reminder — Marketplace & OAuth Consent Screen

Copy-paste values for the Google Cloud OAuth consent screen and the Workspace Marketplace listing.
The pages these URLs point at are in this folder.

| Field | Value |
| :--- | :--- |
| **App name** | `Todo Reminder` |
| **Home page** | `https://sahajananddigital.github.io/Google-Apps-Script-Projects/todo-reminder/` |
| **Privacy policy** | `https://sahajananddigital.github.io/Google-Apps-Script-Projects/todo-reminder/privacy.html` |
| **Terms of service** | `https://sahajananddigital.github.io/Google-Apps-Script-Projects/todo-reminder/terms.html` |
| **Developer contact** | `support@sahajananddigital.com` |

## Scopes to declare

These match `packages/todo-reminder/appsscript.json`. Do not add scopes the manifest does not use.

- `https://www.googleapis.com/auth/spreadsheets`
- `https://www.googleapis.com/auth/script.send_mail`
- `https://www.googleapis.com/auth/script.scriptapp`
- `https://www.googleapis.com/auth/script.container.ui`
- `https://www.googleapis.com/auth/userinfo.email`

## Before submission

- There is no 120×120 logo or store screenshot for this app yet. Google requires both for a Marketplace listing, so generate them before submitting.
- The web app deployment URL is not filled in here because no deployment ID is recorded for this package. Add the `/exec` URL to the home page once the app is deployed.
- Hosting is the same GitHub Pages setup as the other apps: Pages serves the `/docs` folder on `main`, so these pages go live on the next push.
