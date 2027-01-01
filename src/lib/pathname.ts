import { headers } from 'next/headers';

export async function usePathnameOnServer() {
  const headersList = await headers();
  const url = headersList.get('referer');
  const urlParts = url?.split('/');
  const pathname = urlParts && urlParts[urlParts.length - 1];
  return { pathname, url };
}
