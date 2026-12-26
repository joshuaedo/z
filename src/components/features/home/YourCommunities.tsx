import { Plus } from 'lucide-react';
import Link from 'next/link';
import { db } from '@/lib/db';
import CommunityPicture from './CommunityPicture';

const chip =
  'flex min-h-[2.5rem] shrink-0 items-center gap-2 rounded-full border border-zinc-200 py-1.5 pl-1.5 pr-3.5 text-sm font-medium dark:border-[#333333]';

// The communities somebody has joined, as a row to swipe through
const YourCommunities = async ({ userId }: { userId: string }) => {
  const joined = await db.subscription.findMany({
    where: { userId },
    select: { community: { select: { id: true, name: true, image: true } } },
  });

  return (
    <nav
      aria-label='Your communities'
      className='-mx-3 mb-5 flex gap-2 overflow-x-auto px-3 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0 [&::-webkit-scrollbar]:hidden'
    >
      {joined.map(({ community }) => (
        <Link key={community.id} href={`/z/${community.name}`} className={chip}>
          <CommunityPicture community={community} size={26} />
          {community.name}
        </Link>
      ))}
      <Link href='/communities' className={`${chip} pl-3.5`}>
        Find more
      </Link>
      <Link href='/z/create' className={`${chip} pl-2.5`}>
        <Plus className='h-4 w-4' />
        New community
      </Link>
    </nav>
  );
};

export default YourCommunities;
