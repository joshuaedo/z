import { db } from '@/lib/db';
import { z } from 'zod';
import { getAuthSession } from '@/lib/auth';
import { PostDeletionValidator } from '@/validators/post';

export async function POST(req: Request) {
  try {
    const session = await getAuthSession();

    if (!session?.user) {
      return new Response('Sign in', { status: 401 });
    }

    const body = await req.json();

    const { postId } = PostDeletionValidator.parse(body);

    const existingPost = await db.post.findUnique({
      where: {
        id: postId,
      },
      select: { authorId: true },
    });

    if (!existingPost) {
      return new Response('Post not found', { status: 404 });
    }

    // Check the saved author, not the one named in the request
    if (existingPost.authorId !== session.user.id) {
      return new Response('You are not authorized to delete this post', {
        status: 403,
      });
    }

    // All of it goes, or none of it: a failure must not leave a post without
    // its comments. Replies go before the comments they answer.
    await db.$transaction([
      db.commentVote.deleteMany({ where: { comment: { postId } } }),
      db.comment.deleteMany({ where: { postId, replyToId: { not: null } } }),
      db.comment.deleteMany({ where: { postId } }),
      db.vote.deleteMany({ where: { postId } }),
      db.post.delete({ where: { id: postId } }),
    ]);

    return new Response(
      JSON.stringify({ message: 'Post deleted successfully' }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return new Response(
        JSON.stringify({ error: 'Invalid request data ' + error.message }),
        {
          status: 422,
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
    }

    return new Response(
      JSON.stringify({
        error: 'Could not delete post, please try again later ' + error.message,
      }),
      {
        status: 500,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }
}
