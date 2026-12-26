import { INFINITE_SCROLLING_PAGINATION_RESULTS } from '@/config';
import { db } from '@/lib/db';
import { Suspense } from 'react';
import Loader from '@/components/ui/Loader';
import ForYouPosts from './ForYouPosts';
import { getConversations } from '@/lib/home';
import { feedComments, publicUserSelect } from '@/lib/public-user';

// How many conversations open the feed, before the newest posts
const OPENING = 3;

const include = {
  votes: true,
  author: { select: publicUserSelect },
  comments: feedComments,
  community: true,
} as const;

const getOpening = async () => {
  const ids = (await getConversations()).slice(0, OPENING).map(({ id }) => id);
  const posts = await db.post.findMany({ where: { id: { in: ids } }, include });
  return posts.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
};

const ForYouFeed = async () => {
  const [opening, posts] = await Promise.all([
    getOpening(),
    db.post.findMany({
      orderBy: {
        createdAt: 'desc',
      },
      include,
      take: INFINITE_SCROLLING_PAGINATION_RESULTS,
    }),
  ]);

  return (
    <Suspense fallback={<Loader />}>
      <ForYouPosts opening={opening} initialPosts={posts} />
    </Suspense>
  );
};

export default ForYouFeed;
