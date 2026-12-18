import React, { useState } from 'react';
import { User } from '../types/index.ts';

interface UserAvatarProps {
  user: Pick<User, 'name' | 'avatarUrl'>;
  size?: 'sm' | 'md' | 'lg';
}

export function UserAvatar({ user, size = 'md' }: UserAvatarProps) {
  const [imgError, setImgError] = useState(false);

  const initials = user.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'U';

  const sizeClass =
    size === 'sm'
      ? 'w-8 h-8 text-xs'
      : size === 'lg'
      ? 'w-20 h-20 text-xl'
      : 'w-10 h-10 text-sm';

  if (user.avatarUrl && !imgError) {
    return (
      <img
        src={user.avatarUrl}
        alt={`${user.name} profile`}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`${sizeClass} rounded-full object-cover border border-[#806B58]/25 shrink-0 bg-[#FFF5EA]`}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} rounded-full bg-[#30351F] text-[#FFF5EA] font-semibold flex items-center justify-center shrink-0 border border-[#806B58]/20`}
      aria-label={user.name}
    >
      {initials}
    </div>
  );
}
