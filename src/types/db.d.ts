import {
  Comment,
  Community,
  Message,
  Notification,
  Post,
  Vote,
} from "@prisma/client";
import type { PublicUser } from "@/lib/public-user";

export type ExtendedPost = Post & {
  community: Community;
  votes: Vote[];
  author: PublicUser;
  comments: (Comment & { author?: { username: string | null } })[];
};

export type ExtendedMessage = Message & {
  author: PublicUser | null;
  recipient: PublicUser | null;
};

export type ExtendedSubscription = Subscription & {
  community: Community | null;
};

export type ExtendedNotification = Notification & {
  sender: PublicUser | null;
  post: ExtendedPost | null;
  subscribe: ExtendedSubscription | null;
  comment: Comment | null;
};

export type NotificationClientProps = {
  id: string;
  children: React.ReactNode;
  href: string;
  icon: React.ReactNode;
  sender?: PublicUser | null;
  text?: string | null;
  createdAt?: Date | null;
  isRead?: boolean | null;
};

export type UnreadNotifications = {
  isNewHomeFeed: boolean;
  isNewExploreFeed: boolean;
  isJoinedNewCommunity: boolean;
  unreadNotificationsCount: number;
  unreadMessagesCount: number;
};
