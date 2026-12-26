import { PICKED_ON, PICKED_THREADS } from '@/config/home';
import { db } from '@/lib/db';

const authorName = { select: { username: true } } as const;

const communityFields = {
  select: { id: true, name: true, description: true, image: true },
} as const;

const getThreads = (ids: string[]) =>
  db.post.findMany({
    where: { id: { in: ids } },
    select: {
      id: true,
      title: true,
      content: true,
      createdAt: true,
      author: authorName,
      community: communityFields,
      comments: {
        select: { id: true, text: true, replyToId: true, author: authorName },
        orderBy: { createdAt: 'asc' },
      },
    },
  });

export type HomeThread = Awaited<ReturnType<typeof getThreads>>[number];

// One thread per community: the one somebody other than its author replied to
// most recently, then the picked ones.
export const getConversations = async () => {
  const replies = await db.comment.findMany({
    where: { createdAt: { gt: PICKED_ON } },
    orderBy: { createdAt: 'desc' },
    take: 200,
    select: {
      authorId: true,
      post: { select: { id: true, authorId: true } },
    },
  });

  const newest = replies
    .filter(({ authorId, post }) => authorId !== post.authorId)
    .map(({ post }) => post.id);

  const ids = Array.from(new Set([...newest, ...PICKED_THREADS]));
  const threads = await getThreads(ids);
  const seen = new Set<string>();

  return ids
    .map((id) => threads.find((thread) => thread.id === id))
    .filter((thread): thread is HomeThread => {
      if (!thread || !thread.comments.length) return false;
      if (seen.has(thread.community.id)) return false;
      seen.add(thread.community.id);
      return true;
    });
};

// The latest threads nobody has replied to, one per community
const getUnanswered = () =>
  db.post.findMany({
    where: { comments: { none: {} }, createdAt: { gt: PICKED_ON } },
    orderBy: { createdAt: 'desc' },
    distinct: ['communityId'],
    take: 5,
    select: {
      id: true,
      title: true,
      content: true,
      community: { select: { name: true } },
    },
  });

export const getHome = async () => {
  const [conversations, unanswered] = await Promise.all([
    getConversations(),
    getUnanswered(),
  ]);

  const others = await db.community.findMany({
    where: {
      id: { notIn: conversations.map(({ community }) => community.id) },
      posts: { some: {} },
    },
    orderBy: { posts: { _count: 'desc' } },
    take: 5,
    ...communityFields,
  });

  return { conversations, unanswered, others };
};
