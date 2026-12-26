import Link from 'next/link';
import { buttonVariants } from '@/components/ui/Button';
import { getHome } from '@/lib/home';
import { postParagraphs } from '@/lib/post-text';
import { cn } from '@/lib/utils';
import CommunityPicture from './CommunityPicture';
import ConversationCard from './ConversationCard';

// How many conversations come before the list of threads without a reply
const BEFORE_UNANSWERED = 3;

const CommunitiesHome = async () => {
  const { conversations, unanswered, others } = await getHome();

  return (
    <div className='space-y-5'>
      <div className='px-1'>
        <h1 className='text-[1.375rem] font-bold leading-tight tracking-tight md:text-3xl'>
          Communities on Z
        </h1>
        <p className='mt-1.5 text-[0.9375rem] text-muted-foreground'>
          Read any of them without an account. Sign in to post, reply or start
          your own.
        </p>
      </div>

      <nav
        aria-label='Communities on this page'
        className='sticky top-16 z-40 -mx-3 flex gap-2 overflow-x-auto bg-slate-50 px-3 py-2.5 [scrollbar-width:none] dark:bg-[#000000] md:top-0 md:mx-0 md:flex-wrap md:px-0 [&::-webkit-scrollbar]:hidden'
      >
        {conversations.map(({ community }) => (
          <a
            key={community.id}
            href={`#${community.name}`}
            className='flex min-h-[2.5rem] shrink-0 items-center gap-2 rounded-full border border-zinc-200 py-1.5 pl-1.5 pr-3.5 text-sm font-medium dark:border-[#333333]'
          >
            <CommunityPicture community={community} size={26} />
            {community.name}
          </a>
        ))}
      </nav>

      {conversations.slice(0, BEFORE_UNANSWERED).map((thread) => (
        <ConversationCard key={thread.id} thread={thread} />
      ))}

      {unanswered.length > 0 && (
        <section className='px-1 py-2'>
          <h2 className='text-lg font-bold'>Waiting for a first reply</h2>
          <ul>
            {unanswered.map((post) => (
              <li
                key={post.id}
                className='border-b border-zinc-200 dark:border-[#333333]'
              >
                <Link
                  href={`/z/${post.community.name}/post/${post.id}`}
                  className='block py-3'
                >
                  <span className='block text-sm text-muted-foreground'>
                    z/{post.community.name}
                  </span>
                  <span className='line-clamp-2 break-words font-medium'>
                    {post.title.trim() ||
                      postParagraphs(post.content)[0] ||
                      'A picture'}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {conversations.slice(BEFORE_UNANSWERED).map((thread) => (
        <ConversationCard key={thread.id} thread={thread} />
      ))}

      {others.length > 0 && (
        <section className='px-1 py-2'>
          <h2 className='text-lg font-bold'>More communities</h2>
          <ul>
            {others.map((community) => (
              <li
                key={community.id}
                className='border-b border-zinc-200 dark:border-[#333333]'
              >
                <Link
                  href={`/z/${community.name}`}
                  className='flex items-center gap-3 py-2.5 font-semibold'
                >
                  <CommunityPicture community={community} size={40} />
                  z/{community.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className='rounded-md border border-zinc-200 p-4 dark:border-[#333333]'>
        <p className='mb-3 text-[0.9375rem]'>
          Can&apos;t find your topic? Anyone with an account can start a
          community.
        </p>
        <Link href='/sign-in' className={cn(buttonVariants())}>
          Sign in with Google
        </Link>
      </section>
    </div>
  );
};

export default CommunitiesHome;
