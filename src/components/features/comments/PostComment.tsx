'use client';
import React, { FC, startTransition, useState } from 'react';
import UserAvatar from '../user/UserAvatar';
import { Comment, CommentVote } from '@prisma/client';
import type { PublicUser } from '@/lib/public-user';
import { formatTimeToNow } from '@/lib/utils';
import CommentVotes from './CommentVotes';
import { Button } from '../../ui/Button';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Textarea } from '../../ui/TextArea';
import { useMutation } from '@tanstack/react-query';
import { CommentRequest } from '@/validators/comment';
import axios, { AxiosError } from 'axios';
import { toast } from '@/hooks/use-toast';
import { useCustomToast } from '@/hooks/use-custom-toast';
import Link from 'next/link';

type ExtendedComment = Comment & {
  votes: CommentVote[];
  author: PublicUser;
};
interface PostCommentProps {
  comment: ExtendedComment;
  postId: string;
  currentVote: CommentVote | undefined;
  votesAmt: number;
}

const PostComment: FC<PostCommentProps> = ({
  comment,
  votesAmt,
  currentVote,
  postId,
}) => {
  const router = useRouter();
  const { loginToast } = useCustomToast();
  const { data: session } = useSession();
  const [isReplying, setIsReplying] = useState<boolean>(false);
  const [input, setInput] = useState<string>('');

  const { mutate: postComment, isLoading } = useMutation({
    mutationFn: async ({ postId, text, replyToId }: CommentRequest) => {
      const payload: CommentRequest = {
        postId,
        text,
        replyToId,
      };

      const { data } = await axios.patch(
        `/api/community/post/comment`,
        payload
      );
      return data;
    },
    onError: (err) => {
      if (err instanceof AxiosError) {
        if (err.response?.status === 401) {
          return loginToast();
        }
      }
      return toast({
        title: 'Action failed',
        description: 'Something went wrong, please try again later',
        variant: 'destructive',
      });
    },
    onSuccess: () => {
      startTransition(() => {
        router.refresh();
        setIsReplying(false);
        setInput('');
      });
    },
  });

  return (
    <div>
      <div className='flex items-center gap-2 text-[0.8125rem] text-muted-foreground'>
        <Link
          href={`/u/${comment.author.username}`}
          className='flex min-w-0 items-center gap-2 font-semibold'
        >
          <UserAvatar
            user={{
              name: comment.author.name || null,
              image: comment.author.image || null,
            }}
            className='h-6 w-6'
          />
          <span className='truncate'>u/{comment.author.username}</span>
        </Link>
        <span className='shrink-0'>
          {formatTimeToNow(new Date(comment.createdAt))}
        </span>
      </div>

      <p className='mt-1.5 whitespace-pre-line break-words text-[0.9375rem]'>
        {comment.text}
      </p>

      <div className='-ml-2.5 flex items-center text-sm text-muted-foreground'>
        <CommentVotes
          commentId={comment.id}
          initialVote={currentVote}
          initialVotesAmt={votesAmt}
        />
        <button
          className='h-10 px-3 font-semibold'
          onClick={() => {
            if (!session) return router.push('/sign-in');
            setIsReplying(true);
          }}
        >
          Reply
        </button>
      </div>

      {isReplying && (
        <div className='mt-1'>
          <Textarea
            autoFocus
            aria-label={`Reply to u/${comment.author.username}`}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={1}
            placeholder={`Reply to u/${comment.author.username}`}
            className='min-h-[44px] py-2.5 text-base md:text-[0.9375rem]'
          />
          <div className='mt-2 flex justify-end gap-2'>
            <Button variant='outline' onClick={() => setIsReplying(false)}>
              Cancel
            </Button>
            <Button
              isLoading={isLoading}
              disabled={input.trim().length === 0}
              onClick={() =>
                postComment({
                  postId,
                  text: input,
                  replyToId: comment.replyToId ?? comment.id,
                })
              }
            >
              Post
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PostComment;
