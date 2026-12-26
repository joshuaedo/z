import { db } from "@/lib/db";
import { ExtendedNotification } from "@/types/db";
import { publicUserSelect } from '@/lib/public-user';

type getNotificationsOptions = {
  recipientId?: string;
  recipientName?: string;
};

const getNotifications = async ({
  recipientId,
  recipientName,
}: getNotificationsOptions) => {
  const whereCondition: any = {};

  if (recipientId) {
    whereCondition.recipientId = recipientId;
  } else if (recipientName) {
    whereCondition.recipientName = recipientName;
  }

  const notifications = await db.notification.findMany({
    where: {
      ...whereCondition,
      // read: false,
    },
    orderBy: {
      createdAt: "desc",
    },
    include: {
      sender: { select: publicUserSelect },
      post: {
        include: {
          community: true,
          votes: true,
          author: { select: publicUserSelect },
          comments: true,
        },
      },
      subscribe: {
        include: {
          community: true,
        },
      },
      comment: true,
    },
  });

  return notifications as ExtendedNotification[];
};

const getNotificationsByName = async (name: string) => {
  return await getNotifications({ recipientName: name });
};

const getNotificationsById = async (id: string) => {
  return await getNotifications({ recipientId: id });
};

export { getNotificationsByName, getNotificationsById, getNotifications };
