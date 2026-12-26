import Image from 'next/image';
import { cn } from '@/lib/utils';

interface CommunityPictureProps {
  community: { name: string; image: string | null };
  size: number;
  className?: string;
}

// Community pictures can be large files, so this asks for a small copy.
const CommunityPicture = ({
  community,
  size,
  className,
}: CommunityPictureProps) =>
  community.image ? (
    <Image
      src={community.image}
      alt=''
      // One size for every use, so the page fetches each picture once
      width={44}
      height={44}
      className={cn('shrink-0 rounded-full bg-zinc-200 object-cover dark:bg-zinc-300', className)}
      style={{ width: size, height: size }}
    />
  ) : (
    <span
      aria-hidden
      className={cn(
        'grid shrink-0 place-items-center rounded-full bg-zinc-200 font-semibold dark:bg-[#333333]',
        className
      )}
      style={{ width: size, height: size, fontSize: size * 0.42 }}
    >
      {community.name[0].toUpperCase()}
    </span>
  );

export default CommunityPicture;
