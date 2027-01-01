import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import CommentSection from '@/components/features/comments/CommentSection';
import CommunityPicture from '@/components/features/home/CommunityPicture';
import DeletePost from '@/components/features/posts/DeletePost';
import VoteClient from '@/components/features/votes/VoteClient';
import EditorOutput from '@/components/ui/EditorOutput';
import Loader from '@/components/ui/Loader';
import { getAuthSession } from '@/lib/auth';
import { db } from '@/lib/db';
import { postParagraphs } from '@/lib/post-text';
import { publicUserSelect } from '@/lib/public-user';
import { countVotes, formatTimeToNow } from '@/lib/utils';

interface PostPageProps {
  params: Promise<{
    postId: string;
  }>;
}

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

export const generateMetadata = async (props: PostPageProps): Promise<Metadata> => {
  const params = await props.params;
  const post = await db.post.findUnique({
    where: { id: params.postId },
    select: { title: true, author: { select: { username: true } } },
  });

  const title = `${post?.author.username} posted on Z`;
  const description = post?.title;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  };
};

const PostPage = async (props: PostPageProps) => {
  const params = await props.params;
  const [session, post] = await Promise.all([
    getAuthSession(),
    db.post.findUnique({
      where: { id: params.postId },
      include: {
        author: { select: publicUserSelect },
        votes: true,
        community: { select: { name: true, image: true } },
        _count: { select: { comments: true } },
      },
    }),
  ]);

  if (!post) return notFound();

  const { community, author } = post;
  const userId = session?.user?.id;
  const title = post.title?.trim();
  // A short post without a title reads as its own headline, as in the feed
  const short = !title && postParagraphs(post.content).join(' ').length <= 200;
  const commentAmt = post._count.comments;

  return (
    <article className='overflow-hidden rounded-md border border-zinc-200 bg-white dark:border-[#333333] dark:bg-[#000000]'>
      <div className='relative flex items-center gap-3 px-4 pr-12 pt-4'>
        <CommunityPicture community={community} size={40} />
        <div className='min-w-0'>
          <Link
            href={`/z/${community.name}`}
            className='block break-words font-bold leading-snug'
          >
            z/{community.name}
          </Link>
          <p className='text-sm text-muted-foreground'>
            {author.username && (
              <>
                <Link href={`/u/${author.username}`}>u/{author.username}</Link>
                ,{' '}
              </>
            )}
            {formatTimeToNow(new Date(post.createdAt))}
          </p>
        </div>
        {!!userId && userId === author.id && (
          <div className='absolute right-4 top-4'>
            <DeletePost post={post} isPage={true} />
          </div>
        )}
      </div>

      <div className='break-words px-4 pb-4 pt-3'>
        {title && (
          <h1 className='mb-2 text-xl font-bold leading-snug'>{title}</h1>
        )}
        <EditorOutput content={post.content} large={short} />
      </div>

      <div className='flex items-center justify-between gap-3 border-y border-zinc-200 bg-gray-50 pl-2 pr-4 text-sm dark:border-[#333333] dark:bg-[#0A0A0A]'>
        <VoteClient
          postId={post.id}
          initialVotesAmt={countVotes(post.votes)}
          initialVote={post.votes.find((vote) => vote.userId === userId)?.type}
        />
        <p className='py-3 font-semibold'>
          {commentAmt === 0
            ? 'No replies yet'
            : `${commentAmt} comment${commentAmt === 1 ? '' : 's'}`}
        </p>
      </div>

      <Suspense fallback={<Loader />}>
        {/* @ts-expect-error Server Component */}
        <CommentSection postId={post.id} userId={userId} />
      </Suspense>
    </article>
  );
};

export default PostPage;
