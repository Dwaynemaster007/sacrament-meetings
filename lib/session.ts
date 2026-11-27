import 'server-only';
import { connection } from 'next/server';
import { auth } from '@/auth';

/**
 * The signed-in bishopric member's session, or null.
 * connection() marks the render as per-request first: a session (and the random tokens Auth.js
 * creates while reading it) must never be baked into a prerendered page shared by everyone.
 */
export async function getSession() {
  await connection();
  return auth();
}
