import Conversation from "@/components/features/messages/conversation/Conversation";
import { getAuthSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { getUserByUsername } from "@/lib/user";
import { getParticipantIds } from "@/lib/message";
import { Metadata } from "next";
import { publicUserSelect } from '@/lib/public-user';
import { redirect } from "next/navigation";

export async function generateMetadata(props: ConversationPageProps): Promise<Metadata> {
  const params = await props.params;
  const { username } = params;

  const user = await getUserByUsername(username);

  const displayName = user?.displayName ?? user?.name;

  const userMetaName = user?.username ?? username;

  const title =
    userMetaName !== undefined
      ? `${displayName} (u/${userMetaName}) • Z`
      : "guest / Z";

  const description = "Message " + `${displayName} on Z.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [
        {
          url: user?.image ?? "https://joshuaedo.sirv.com/Z/Z.png",
        },
      ],
    },
    twitter: {
      card: "summary",
      title,
      description,
      images: [user?.image ?? "https://joshuaedo.sirv.com/Z/Z.png"],
    },
  };
}

interface ConversationPageProps {
  params: Promise<{
    username: string;
  }>;
}

const ConversationPage = async (props: ConversationPageProps) => {
  const params = await props.params;
  const { username } = params;

  const session = await getAuthSession();

  if (!session?.user) redirect("/sign-in");

  const user = await getUserByUsername(username);

  const participantIds = await getParticipantIds(session?.user?.id, user?.id);

  const conversation = await db.conversation.findFirst({
    where: {
      participantIds,
    },
    include: {
      messages: {
        include: {
          author: { select: publicUserSelect },
          recipient: { select: publicUserSelect },
        },
        orderBy: {
          createdAt: "desc",
        },
      },
      lastMessage: {
        include: {
          author: { select: publicUserSelect },
          recipient: { select: publicUserSelect },
        },
      },
    },
  });

  return (
    <Conversation conversation={conversation} authorId={session?.user.id} />
  );
};

export default ConversationPage;
