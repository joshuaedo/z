import { getAuthSession } from '@/lib/auth';
import { db } from '@/lib/db';
import YourCommunities from '@/components/features/home/YourCommunities';
import FollowingFeed from '@/components/feeds/following/FollowingFeed';
import SignInFireWall from '@/components/features/auth/SignInFireWall';
import { feedComments, publicUserSelect } from '@/lib/public-user';

export const metadata = {
  title: 'Home on Z',
  description:
    'Your personalized home feed on Z. Stay updated with the latest posts from the communities you follow.',
  openGraph: {
    title: 'Home on Z',
    description:
      'Your personalized home feed on Z. Stay updated with the latest posts from the communities you follow.',
  },
  twitter: {
    card: 'summary',
    title: 'Home on Z',
    description:
      'Your personalized home feed on Z. Stay updated with the latest posts from the communities you follow.',
  },
};

export default async function HomePage() {
  const session = await getAuthSession();

  const followedCommunities = await db.subscription.findMany({
    where: {
      userId: session?.user.id,
    },
    include: {
      community: true,
    },
  });

  const posts = await db.post.findMany({
    where: {
      communityId: {
        in: followedCommunities.map(({ communityId }) => communityId),
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
    include: {
      votes: true,
      author: { select: publicUserSelect },
      comments: feedComments,
      community: true,
    },
    take: 15,
  });

  return (
    <div className={`relative`}>
      {session ? (
        <>
          {/* @ts-expect-error Server Component */}
          <YourCommunities userId={session.user.id} />
          <FollowingFeed initialPosts={posts} />
        </>
      ) : (
        <SignInFireWall />
      )}
    </div>
  );
}
