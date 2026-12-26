import { db } from '@/lib/db';
import { profileSelect } from '@/lib/public-user';

type getUserOptions = {
  username?: string | undefined;
  id?: string | undefined;
  email?: string | undefined | null;
};

const getUser = async ({ username, id, email }: getUserOptions) => {
  const where = username
    ? { username }
    : id
    ? { id }
    : email
    ? { email }
    : null;

  // Without this, an empty lookup would return the first user in the table
  if (!where) return null;

  return await db.user.findUnique({ where, select: profileSelect });
};

const getUserByUsername = async (username: string | undefined) => {
  return await getUser({ username });
};

const getUserById = async (id: string | undefined) => {
  return await getUser({ id });
};

const getUserByEmail = async (email: string | undefined | null) => {
  return await getUser({ email });
};

export { getUserByUsername, getUserById, getUserByEmail, getUser };
