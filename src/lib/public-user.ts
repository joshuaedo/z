import type { Prisma } from '@prisma/client';

// The only user fields that may leave the server. Never use `author: true`,
// `sender: true` and so on: that sends the whole record, email included.
export const publicUserSelect = {
  id: true,
  username: true,
  displayName: true,
  name: true,
  image: true,
} satisfies Prisma.UserSelect;

// What a person chooses to show on their own profile page.
export const profileSelect = {
  ...publicUserSelect,
  bio: true,
  link: true,
  birthday: true,
  profileTheme: true,
} satisfies Prisma.UserSelect;

export type PublicUser = Prisma.UserGetPayload<{
  select: typeof publicUserSelect;
}>;

export type ProfileUser = Prisma.UserGetPayload<{
  select: typeof profileSelect;
}>;

// Comments for a feed: the oldest first, with only the name of who wrote them
export const feedComments = {
  orderBy: { createdAt: 'asc' },
  include: { author: { select: { username: true } } },
} as const;
