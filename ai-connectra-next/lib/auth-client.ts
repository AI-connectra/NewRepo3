'use client';
import {createAuthClient} from 'better-auth/react';

// Same-origin requests use the HttpOnly session cookie set by Better Auth.
export const authClient=createAuthClient();
