'use client';

import { useRouter } from 'next/navigation';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/DropDownMenu';
import { useMutation } from '@tanstack/react-query';
import axios from 'axios';
import { MoreVertical } from 'lucide-react';
import { PostDeletionRequest } from '@/validators/post';
import { toast } from '@/hooks/use-toast';
import { FC, startTransition } from 'react';
import { Post, Vote } from '@prisma/client';
import type { PublicUser } from '@/lib/public-user';

interface DeletePostProps {
  post:
    | (Post & {
        votes: Vote[];
        author: PublicUser;
      })
    | null;
  isPage: boolean;
}

const DeletePost: FC<DeletePostProps> = ({ post, isPage }) => {
  const router = useRouter();
  const { mutate: deletePost } = useMutation({
    mutationFn: async ({ postId, postAuthorId }: PostDeletionRequest) => {
      const payload: PostDeletionRequest = {
        postId,
        postAuthorId,
      };
      const { data } = await axios.post('/api/posts/delete', payload);
      //   console.log(data);
      return data;
    },
    onError: () => {
      //   console.log(err);
      toast({
        title: 'Action Failed',
        description: 'Your post was not deleted, please try again later',
        variant: 'destructive',
      });
    },
    onSuccess: () => {
      startTransition(() => {
        isPage ? router.back() : router.refresh();
      });

      return toast({
        description: 'Your post has been deleted.',
        variant: 'default',
      });
    },
  });

  async function onClickDelete() {
    if (post?.id) {
      const payload: PostDeletionRequest = {
        postId: post.id,
        postAuthorId: post.author.id,
      };

      deletePost(payload);
    }
  }

  return (
    <>
      <div className='absolute top-1.5 right-0'>
        <DropdownMenu>
          <DropdownMenuTrigger aria-label='Post options'>
            <MoreVertical className='h-4 w-4' />
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem
              onSelect={(e) => {
                e.preventDefault();
                onClickDelete(); // Trigger the delete operation
              }}
              className='cursor-pointer'
            >
              Delete Post
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </>
  );
};

export default DeletePost;
