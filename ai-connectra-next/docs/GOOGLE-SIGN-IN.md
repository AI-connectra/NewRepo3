# Google sign-in, Drive and Colab

## One-time website setup

1. In Google Cloud, enable Google Drive API. Configure Google Auth Platform branding, audience, support contact and consent for basic profile, email, OpenID and https://www.googleapis.com/auth/drive.file. Add test users if your client is still in testing.
2. Create a Web application OAuth client. Register the exact callback for each deployment. If your canonical site is https://www.aiconnectra.com.bd use https://www.aiconnectra.com.bd/api/auth/callback/google. For local development use http://localhost:3000/api/auth/callback/google. Use the same scheme, hostname and port in BETTER_AUTH_URL and APP_URL, without a trailing slash.
3. Store GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in the hosting platform's server environment. Preserve the existing BETTER_AUTH_SECRET across deploys. It protects stored access and refresh tokens. Never put a client secret in NEXT_PUBLIC variables. Leave NEXT_PUBLIC_LAB_GOOGLE_CLIENT_ID empty for the new flow. The old browser-only connection remains a fallback for installations with only that legacy variable.
4. Redeploy the app. No extra database migration is required beyond the previous Research Lab release. Verify the site with a test student before releasing to your class. If the button is missing, check that both server variables are set and the deployment has restarted.

## Student experience

- New students select Continue with Google on the login screen and approve Drive access. Existing password users sign in normally, then select Connect Google Drive & Colab on their dashboard. They must link the same email address. Existing accounts are never silently merged by email.
- Later visits reuse the linked Drive authorization even after a password login. The app checks connection status automatically and requests a fresh access token when required and a refresh grant is available. A revoked grant, missing scope or expired refresh token may require Refresh Google access or Connect Google Drive & Colab.
- In a lab, open Notebook, create the private notebook, wait for it to save and select Create Google Drive copy once. Use Open copy in Colab on subsequent visits. Save in Colab and select Sync saved outputs to bring the saved file back. The app never uploads student notebooks simply because the student signed in.
- Colab runs on Google's domain and uses Google's browser session. If signed out or using several Google accounts, select the same account used to create the file. Mounting all of Drive in a Colab runtime is a separate permission. Signing out of AI Connectra leaves the browser's Google session unchanged. On shared devices sign out of both services. To withdraw permission, revoke the app in Google Account settings.

## Staging checks

Use two different Google accounts. Check the first consent screen and requested scopes, create a lab notebook, open it in Colab, save a new output, and sync. Repeat after signing out and back into AI Connectra. Confirm the second user cannot see the first user's notebook. Revoke the first grant and confirm the reconnect option works. Confirm school Workspace policies permit Colab.

[Google authorization guide](https://developers.google.com/identity/protocols/oauth2/web-server) · [Colab FAQ](https://research.google.com/colaboratory/faq.html)
