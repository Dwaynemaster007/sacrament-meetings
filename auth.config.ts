import type { NextAuthConfig } from 'next-auth';

/** Pages only a signed-in bishopric member may open: planning and editing meetings. */
export function isLeaderRoute(pathname: string): boolean {
  return pathname === '/meetings/new' || /^\/meetings\/[^/]+\/edit\/?$/.test(pathname);
}

// Settings shared by proxy.ts and auth.ts. No bcrypt or database code here,
// so the proxy that runs before each request stays small.
export const authConfig = {
  pages: {
    signIn: '/login',
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = Boolean(auth?.user);

      // Returning false sends the visitor to /login?callbackUrl=..., so they come back after signing in.
      if (isLeaderRoute(nextUrl.pathname)) return isLoggedIn;

      // Already signed in: skip the login page.
      if (isLoggedIn && nextUrl.pathname === '/login') {
        return Response.redirect(new URL('/meetings', nextUrl));
      }

      // Everyone can view, search and print meeting programs.
      return true;
    },
  },
  providers: [], // Added in auth.ts
} satisfies NextAuthConfig;
