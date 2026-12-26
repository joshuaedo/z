'use client';

import React, { FC } from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../../ui/DropDownMenu';
import UserAvatar from './UserAvatar';
import { signOut } from 'next-auth/react';
import { MoreVertical } from 'lucide-react';
import type { PublicUser } from '@/lib/public-user';

interface UserAccountNavProps {
  user: PublicUser | null;
}

const UserAccountNav: FC<UserAccountNavProps> = ({ user }) => {
  const zUser = user;
  const displayName = user?.displayName ?? user?.name;

  return (
    <div className='space-y-2'>
      <div className='flex items-center justify-between'>
        <UserAvatar
          className='h-11 w-11'
          user={{
            name: zUser?.name || null,
            image: zUser?.image || null,
          }}
        />

        <DropdownMenu>
          <DropdownMenuTrigger aria-label='Account options'>
            <MoreVertical className='h-4 w-4' />
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem
              onSelect={(e) => {
                e.preventDefault();
                signOut({
                  callbackUrl: `${window.location.origin}/sign-in`,
                });
              }}
              className='cursor-pointer'
            >
              Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className='flex flex-col space-y-1 leading-none'>
        {displayName && <p className='font-medium'>{displayName}</p>}
        {zUser?.username && (
          <p className='w-[200px] truncate text-sm text-muted-foreground'>
            {`u/${zUser.username}`}
          </p>
        )}
      </div>
    </div>
  );
};

export default UserAccountNav;
