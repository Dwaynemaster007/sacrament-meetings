import 'server-only';
import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL!);

export interface Leader {
  id: number;
  name: string;
  email: string;
  passwordHash: string;
}

/** The bishopric member with this email (case-insensitive), or null. Used only by auth.ts. */
export async function getLeaderByEmail(email: string): Promise<Leader | null> {
  const rows = await sql`
    SELECT id, name, email, password_hash AS "passwordHash"
    FROM users
    WHERE email = ${email.toLowerCase()}
    LIMIT 1`;
  return (rows[0] as Leader | undefined) ?? null;
}
