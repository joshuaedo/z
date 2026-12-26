import { getAuthSession } from '@/lib/auth';
import { getCommunityById, getCommunityByName } from '@/lib/community';
import { db, restrictedNames } from '@/lib/db';
import { EditCommunityValidator } from '@/validators/community';
import { z } from 'zod';

export async function PATCH(req: Request) {
  try {
    const session = await getAuthSession();

    if (!session?.user) {
      return new Response('Unauthorized', { status: 401 });
    }

    const body = await req.json();
    const { id, name, description, image } = EditCommunityValidator.parse(body);

    // Check if the community name is in the restrictedNames array
    if (restrictedNames.includes(name.toLowerCase())) {
      return new Response('Community name is restricted', { status: 412 });
    }

    const community = await getCommunityById(id);

    if (!community) {
      return new Response('Community not found', { status: 404 });
    }

    if (community.creatorId !== session.user.id) {
      return new Response('Only the creator can edit this community', {
        status: 403,
      });
    }

    const nameOwner = await getCommunityByName(name);

    if (nameOwner && nameOwner.id !== community.id) {
      return new Response('Community already exists', { status: 409 });
    }

    const updatedCommunity = await db.community.update({
      where: {
        id,
      },
      data: {
        name,
        description,
        image,
        updatedAt: new Date(), // Set the update date
      },
    });
    return new Response(updatedCommunity?.name);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return new Response(error.message, { status: 422 });
    }

    return new Response('Could not update community ' + error, { status: 500 });
  }
}
