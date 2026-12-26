import CommunitiesHome from '@/components/features/home/CommunitiesHome';
import ForYouFeed from '@/components/feeds/for-you/ForYouFeed';
import { getAuthSession } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

export default async function HomePage() {
  const session = await getAuthSession();

  return (
    <div className={`relative`}>
      {session?.user ? (
        /* @ts-expect-error Server Component */
        <ForYouFeed />
      ) : (
        /* @ts-expect-error Server Component */
        <CommunitiesHome />
      )}
    </div>
  );
}
