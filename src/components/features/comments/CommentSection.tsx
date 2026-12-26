import Link from 'next/link';
import { db } from '@/lib/db';
import { publicUserSelect } from '@/lib/public-user';
import { cn, countVotes } from '@/lib/utils';
import { buttonVariants } from '@/components/ui/Button';
import CreateComment from './CreateComment';
import PostComment from './PostComment';

interface CommentSectionProps {
  postId: string;
  userId?: string;
}

const CommentSection = async ({ postId, userId }: CommentSectionProps) => {
  const comments = await db.comment.findMany({
    where: {
      postId,
      replyToId: null,
    },
    orderBy: { createdAt: 'asc' },
    include: {
      author: { select: publicUserSelect },
      votes: true,
      replies: {
        orderBy: { createdAt: 'asc' },
        include: {
          author: { select: publicUserSelect },
          votes: true,
        },
      },
    },
  });

  const show = (comment: (typeof comments)[number]['replies'][number]) => (
    <PostComment
      postId={postId}
      comment={comment}
      votesAmt={countVotes(comment.votes)}
      currentVote={comment.votes.find((vote) => vote.userId === userId)}
    />
  );

  return (
    <div className='px-4 py-4'>
      {userId ? (
        <CreateComment postId={postId} />
      ) : (
        <div className='flex items-center justify-between gap-3'>
          <p className='text-[0.9375rem] text-muted-foreground'>
            Sign in to reply or vote.
          </p>
          <Link
            href='/sign-in'
            className={cn(buttonVariants({ variant: 'outline' }), 'shrink-0')}
          >
            Sign in
          </Link>
        </div>
      )}

      {comments.length > 0 && (
        <ul className='mt-5 space-y-5'>
          {comments.map((comment) => (
            <li key={comment.id}>
              <div className='border-l-2 border-purple-500 pl-3'>
                {show(comment)}
              </div>

              {comment.replies.length > 0 && (
                <ul className='ml-3.5 mt-3 space-y-3'>
                  {comment.replies.map((reply) => (
                    <li
                      key={reply.id}
                      className='border-l-2 border-zinc-200 pl-3 dark:border-[#333333]'
                    >
                      {show(reply)}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default CommentSection;
