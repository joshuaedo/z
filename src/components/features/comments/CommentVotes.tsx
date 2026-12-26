'use client';

import { useCustomToast } from '@/hooks/use-custom-toast';
import { usePrevious } from '@mantine/hooks';
import { CommentVote, VoteType } from '@prisma/client';
import { FC, useState } from 'react';
import { ArrowBigDown, ArrowBigUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useMutation } from '@tanstack/react-query';
import { CommentVoteRequest } from '@/validators/vote';
import axios, { AxiosError } from 'axios';
import { toast } from '@/hooks/use-toast';

interface CommentVotesProps {
  commentId: string;
  initialVotesAmt: number;
  initialVote?: Pick<CommentVote, 'type'>;
}

const CommentVotes: FC<CommentVotesProps> = ({
  commentId,
  initialVote,
  initialVotesAmt,
}) => {
  const { loginToast } = useCustomToast();
  const [votesAmt, setVotesAmt] = useState<number>(initialVotesAmt);
  const [currentVote, setCurrentVote] = useState(initialVote);
  const prevVote = usePrevious(currentVote);

  const { mutate: vote } = useMutation({
    mutationFn: async (voteType: VoteType) => {
      const payload: CommentVoteRequest = {
        commentId,
        voteType,
      };

      await axios.patch('/api/community/post/comment/vote', payload);
    },
    onError: (err, voteType) => {
      if (voteType === 'UP') setVotesAmt((prev) => prev - 1);
      else setVotesAmt((prev) => prev + 1);

      // reset current vote
      setCurrentVote(prevVote);

      if (err instanceof AxiosError) {
        if (err.response?.status === 401) {
          return loginToast();
        }
      }

      return toast({
        title: 'Action failed',
        description: 'Your vote was not registered, please try again.',
        variant: 'destructive',
      });
    },
    onMutate: (type) => {
      if (currentVote?.type === type) {
        setCurrentVote(undefined);
        if (type === 'UP') setVotesAmt((prev) => prev - 1);
        else if (type === 'DOWN') setVotesAmt((prev) => prev + 1);
      } else {
        setCurrentVote({ type });
        if (type === 'UP') setVotesAmt((prev) => prev + (currentVote ? 2 : 1));
        else if (type === 'DOWN')
          setVotesAmt((prev) => prev - (currentVote ? 2 : 1));
      }
    },
  });

  return (
    <div className='flex items-center'>
      <button
        onClick={() => vote('UP')}
        aria-label='upvote'
        aria-pressed={currentVote?.type === 'UP'}
        className='grid h-10 w-9 place-items-center'
      >
        <ArrowBigUp
          className={cn('h-[1.125rem] w-[1.125rem]', {
            'text-purple-500 fill-purple-500': currentVote?.type === 'UP',
          })}
        />
      </button>
      <span className='min-w-[1rem] text-center font-semibold tabular-nums'>
        {votesAmt}
      </span>
      <button
        onClick={() => vote('DOWN')}
        aria-label='downvote'
        aria-pressed={currentVote?.type === 'DOWN'}
        className='grid h-10 w-9 place-items-center'
      >
        <ArrowBigDown
          className={cn('h-[1.125rem] w-[1.125rem]', {
            'text-red-500 fill-red-500': currentVote?.type === 'DOWN',
          })}
        />
      </button>
    </div>
  );
};

export default CommentVotes;
