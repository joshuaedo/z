'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useSession } from 'next-auth/react';

const HomeFeedToggle = () => {
  const pathname = usePathname();
  const { data: session } = useSession();
  const isUserLoggedIn = session?.user;
  const isHomePage = pathname === '/' || pathname === '/following';

  if (!isHomePage || !isUserLoggedIn) {
    return null;
  }

  return (
    <nav
      aria-label='Feeds'
      className='mb-4 flex gap-6 border-b border-zinc-200 px-1 dark:border-[#333333]'
    >
      {[
        { path: '/', label: 'For you' },
        { path: '/following', label: 'Following' },
      ].map(({ path, label }) => (
        <Link
          key={path}
          href={path}
          aria-current={pathname === path ? 'page' : undefined}
          className={cn(
            '-mb-px border-b-2 pb-3 pt-1 text-lg font-bold',
            pathname === path
              ? 'border-purple-500'
              : 'border-transparent text-muted-foreground'
          )}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
};

export default HomeFeedToggle;
