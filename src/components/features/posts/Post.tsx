"use client";

import { formatTimeToNow } from "@/lib/utils";
import { Post as PostType, Vote } from "@prisma/client";
import type { PublicUser } from "@/lib/public-user";
import { postParagraphs, postPicture } from "@/lib/post-text";
import { cn } from "@/lib/utils";
import { FC } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSession } from "next-auth/react";
import CommunityPicture from "../home/CommunityPicture";
import DeletePost from "./DeletePost";
import VoteClient from "../votes/VoteClient";

type PartialVote = Pick<Vote, "type">;

interface PostProps {
  communityName: string;
  post: PostType & {
    author: PublicUser;
    votes: Vote[];
    community?: { image: string | null };
    comments?: {
      id: string;
      text: string;
      replyToId: string | null;
      author?: { username: string | null };
    }[];
  };
  commentAmt: number;
  votesAmt: number;
  currentVote?: PartialVote;
}

const Post: FC<PostProps> = ({
  communityName,
  post,
  commentAmt,
  votesAmt,
  currentVote,
}) => {
  const { data: session } = useSession();
  const isAuthor = session?.user.id === post.author.id;
  const title = post.title?.trim();
  const paragraphs = postParagraphs(post.content);
  const picture = postPicture(post.content);
  const threadPath = `/z/${communityName}/post/${post.id}`;
  const firstComment = post.comments?.find(
    (comment) => !comment.replyToId && comment.author?.username,
  );
  // That comment and the replies under it, up to three in all
  const shown = (post.comments ?? [])
    .filter(
      ({ id, replyToId }) =>
        firstComment && (id === firstComment.id || replyToId === firstComment.id),
    )
    .slice(0, 3);

  return (
    <article className="overflow-hidden rounded-md border border-zinc-200 bg-white dark:border-[#333333] dark:bg-[#000000]">
      <div className="relative flex items-center gap-3 px-4 pr-12 pt-4">
        <CommunityPicture
          community={{
            name: communityName,
            image: post.community?.image ?? null,
          }}
          size={40}
        />
        <div className="min-w-0">
          <Link
            href={`/z/${communityName}`}
            className="block break-words font-bold leading-snug"
          >
            z/{communityName}
          </Link>
          <p className="text-sm text-muted-foreground">
            {post.author.username && (
              <>
                <Link href={`/u/${post.author.username}`}>
                  u/{post.author.username}
                </Link>
                ,{" "}
              </>
            )}
            {formatTimeToNow(new Date(post.createdAt))}
          </p>
        </div>
        {isAuthor && (
          <div className="absolute right-4 top-4">
            <DeletePost post={post} isPage={false} />
          </div>
        )}
      </div>

      <div className="px-4 pb-4 pt-3">
        <Link
          href={threadPath}
          className="block"
          aria-label={title ? undefined : "Read this post"}
        >
          {title && (
            <h2 className="mb-1 break-words text-[1.0625rem] font-bold leading-snug">
              {title}
            </h2>
          )}
          {paragraphs.length > 0 && (
            <div
              className={cn(
                "line-clamp-5 space-y-1.5 break-words",
                title
                  ? "text-[0.9375rem]"
                  : "text-lg font-semibold leading-snug",
              )}
            >
              {paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          )}
          {picture && (
            <div className="relative mt-3 h-64 overflow-hidden rounded-md bg-zinc-100 dark:bg-[#0A0A0A] md:h-80">
              <Image
                src={picture}
                alt=""
                fill
                sizes="(min-width: 768px) 640px, 100vw"
                className="object-contain"
              />
            </div>
          )}
        </Link>

        {shown.length > 0 && (
          <ul className="mt-3 space-y-2.5">
            {shown.map((comment) => (
              <li
                key={comment.id}
                className={cn(
                  "break-words border-l-2 pl-3 text-[0.9375rem]",
                  comment.replyToId
                    ? "ml-3.5 border-zinc-200 dark:border-[#333333]"
                    : "border-purple-500",
                )}
              >
                <p className="text-[0.8125rem] font-semibold text-muted-foreground">
                  u/{comment.author?.username}
                </p>
                <p className="line-clamp-3">{comment.text}</p>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-zinc-200 bg-gray-50 pl-2 pr-4 text-sm dark:border-[#333333] dark:bg-[#0A0A0A]">
        <VoteClient
          inline
          postId={post.id}
          initialVotesAmt={votesAmt}
          initialVote={currentVote?.type}
        />
        <Link href={threadPath} className="py-3 font-semibold">
          {commentAmt === 0
            ? "Be the first to reply"
            : `${commentAmt} comment${commentAmt === 1 ? "" : "s"}`}
        </Link>
      </div>
    </article>
  );
};

export default Post;
