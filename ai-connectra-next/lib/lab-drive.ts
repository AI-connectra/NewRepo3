import { transfer } from './drive-transfer';
// Only app-created files. The OAuth access token lives in this call, never in workspace state.
export const clientId = process.env.NEXT_PUBLIC_LAB_GOOGLE_CLIENT_ID;
export async function drive(raw: string, id?: string) {
  const win = window as any;
  if (!win.google?.accounts?.oauth2)
    throw Error(
      'Google sign-in has not loaded. Retry after allowing the Google Identity script.',
    );
  const token = await new Promise<string>((resolve, reject) => {
    win.google.accounts.oauth2
      .initTokenClient({
        client_id: clientId,
        scope: 'https://www.googleapis.com/auth/drive.file',
        callback: (r: any) =>
          r.access_token
            ? resolve(r.access_token)
            : reject(Error('Drive access declined')),
        error_callback: () => reject(Error('Google sign-in closed')),
      })
      .requestAccessToken();
  });
  return transfer(token, raw, id);
}
