import { format } from 'date-fns';
import Link from 'next/link';
import { buttonVariants } from '@/components/ui/Button';
import type { HomeThread } from '@/lib/home';
import { postParagraphs } from '@/lib/post-text';
import { cn } from '@/lib/utils';
import CommunityPicture from './CommunityPicture';

const ConversationCard = ({ thread }: { thread: HomeThread }) => {
  const { community, comments } = thread;
  const title = thread.title.trim();
  const paragraphs = postParagraphs(thread.content);
  const threadPath = `/z/${community.name}/post/${thread.id}`;

  // The first comment and the replies under it, up to three in all
  const first = comments.find((comment) => !comment.replyToId);
  const shown = comments
    .filter(({ id, replyToId }) => id === first?.id || replyToId === first?.id)
    .slice(0, 3);
  const hidden = comments.length - shown.length;

  return (
    <section
      id={community.name}
      className='scroll-mt-[8.5rem] overflow-hidden rounded-md border border-zinc-200 bg-white dark:border-[#333333] dark:bg-[#000000] md:scroll-mt-32'
    >
      <div className='flex items-center gap-3 px-4 pt-4'>
        <CommunityPicture community={community} size={44} />
        <div className='min-w-0 flex-1'>
          <h2 className='break-words text-base font-bold leading-snug md:text-lg'>
            <Link href={`/z/${community.name}`}>z/{community.name}</Link>
          </h2>
          {community.description?.trim() && (
            <p className='text-sm text-muted-foreground'>
              {community.description}
            </p>
          )}
        </div>
        <Link
          href='/sign-in'
          aria-label={`Join z/${community.name}`}
          className={cn(
            buttonVariants({ variant: 'outline' }),
            'shrink-0 dark:border-[#333333]'
          )}
        >
          Join
        </Link>
      </div>

      <div className='p-4'>
        <Link href={threadPath} className='block'>
          <p className='text-sm text-muted-foreground'>
            u/{thread.author.username}, {format(thread.createdAt, 'MMM yyyy')}
          </p>
          {title && (
            <h3 className='mb-1 break-words text-[1.0625rem] font-bold leading-snug'>
              {title}
            </h3>
          )}
          <div
            className={cn(
              'line-clamp-5 space-y-1.5 break-words',
              title ? 'text-[0.9375rem]' : 'text-lg font-semibold leading-snug'
            )}
          >
            {paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        </Link>

        <ul className='mt-3 space-y-2.5'>
          {shown.map((comment) => (
            <li
              key={comment.id}
              className={cn(
                'break-words border-l-2 pl-3 text-[0.9375rem]',
                comment.replyToId
                  ? 'ml-3.5 border-zinc-200 dark:border-[#333333]'
                  : 'border-purple-500'
              )}
            >
              <p className='text-[0.8125rem] font-semibold text-muted-foreground'>
                u/{comment.author.username}
              </p>
              <p className='line-clamp-4'>{comment.text}</p>
            </li>
          ))}
        </ul>
      </div>

      <div className='flex justify-between gap-3 border-t border-zinc-200 bg-gray-50 px-4 text-sm dark:border-[#333333] dark:bg-[#0A0A0A]'>
        <Link href={threadPath} className='py-3 font-semibold'>
          {hidden > 0
            ? `${hidden} more comment${hidden === 1 ? '' : 's'}`
            : 'Open this thread'}
        </Link>
        <Link
          href={`/z/${community.name}`}
          className='py-3 text-muted-foreground'
        >
          All of z/{community.name}
        </Link>
      </div>
    </section>
  );
};

export default ConversationCard;
