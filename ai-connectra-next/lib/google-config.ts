import 'server-only';
export const driveScope = 'https://www.googleapis.com/auth/drive.file';
const clientId =
  process.env.GOOGLE_CLIENT_ID || process.env.NEXT_PUBLIC_LAB_GOOGLE_CLIENT_ID;
const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
export const googleConfig =
  clientId && clientSecret
    ? {
        clientId,
        clientSecret,
        scope: [driveScope],
        accessType: 'offline' as const,
        includeGrantedScopes: false,
      }
    : undefined;
