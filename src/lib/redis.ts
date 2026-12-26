import 'server-only';
import { Redis } from '@upstash/redis';

// The NEXT_PUBLIC_ names are the old ones. Remove them once REDIS_URL and
// REDIS_SECRET are set in Vercel.
export const redis = new Redis({
  url: (process.env.REDIS_URL ?? process.env.NEXT_PUBLIC_REDIS_URL)!,
  token: (process.env.REDIS_SECRET ?? process.env.NEXT_PUBLIC_REDIS_SECRET)!,
});
