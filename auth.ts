import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { authConfig } from './auth.config';
import { getLeaderByEmail } from '@/lib/users-db';

const CredentialsSchema = z.object({
  email: z.email(),
  password: z.string().min(8),
});

export const { auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      // Returns the leader when the email and password match, otherwise null ("Invalid email or password").
      async authorize(credentials) {
        const parsed = CredentialsSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const { email, password } = parsed.data;
        const leader = await getLeaderByEmail(email);
        if (!leader) return null;

        const passwordsMatch = await bcrypt.compare(password, leader.passwordHash);
        if (!passwordsMatch) return null;

        // Only these fields go into the signed session cookie; the hash never leaves the server.
        return { id: String(leader.id), name: leader.name, email: leader.email };
      },
    }),
  ],
});
