import type { PublicUser } from '@/lib/public-user';

export type SearchResults = {
  communities: {
    id: string;
    name: string;
    createdAt: string;
    updatedAt: string;
    description: string | null;
    image: string | null;
    creatorId: string;
    _count: {
      posts: number;
      subscribers: number;
    };
  }[];
  users: PublicUser[];
};
