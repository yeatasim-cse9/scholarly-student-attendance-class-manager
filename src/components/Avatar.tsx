import React from 'react';
import { getInitials } from '../utils/attendanceEngine';

const COLOR_MAP: Record<string, { bg: string; text: string; ring: string }> = {
  rose: { bg: 'bg-[#FDECEF]', text: 'text-[#B42318]', ring: 'ring-[#F9D2D8]' },
  amber: { bg: 'bg-[#FEF6E0]', text: 'text-[#A15C07]', ring: 'ring-[#FBE3A4]' },
  sky: { bg: 'bg-[#EAF4FE]', text: 'text-[#026AA2]', ring: 'ring-[#C7E2FC]' },
  emerald: { bg: 'bg-[#E9F9F0]', text: 'text-[#067647]', ring: 'ring-[#C1EDD5]' },
  violet: { bg: 'bg-[#F3EEFE]', text: 'text-[#5925DC]', ring: 'ring-[#DFD0FC]' },
  slate: { bg: 'bg-[#EEF0F4]', text: 'text-[#344054]', ring: 'ring-[#D8DCE5]' },
  indigo: { bg: 'bg-[#EEF2FF]', text: 'text-[#3538CD]', ring: 'ring-[#D0D9FE]' },
  teal: { bg: 'bg-[#E8FAF8]', text: 'text-[#0E7490]', ring: 'ring-[#BCECE7]' },
};

interface AvatarProps {
  name: string;
  color?: string;
  photoUrl?: string | null;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<'xs' | 'sm' | 'md' | 'lg', string> = {
  xs: 'w-7 h-7 text-[11px]',
  sm: 'w-8 h-8 text-xs',
  md: 'w-9 h-9 text-xs',
  lg: 'w-12 h-12 text-sm',
};

export const Avatar: React.FC<AvatarProps> = ({
  name,
  color = 'slate',
  photoUrl,
  size = 'sm',
  className = '',
}) => {
  const palette = COLOR_MAP[color] || COLOR_MAP.slate;
  const initials = getInitials(name);

  if (photoUrl) {
    return (
      <img
        src={photoUrl}
        alt={name}
        referrerPolicy="no-referrer"
        className={`${SIZE_CLASSES[size]} rounded-full object-cover shrink-0 ring-1 ring-black/5 ${className}`}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`${SIZE_CLASSES[size]} ${palette.bg} ${palette.text} rounded-full inline-flex items-center justify-center font-display font-semibold tracking-tight shrink-0 ring-1 ${palette.ring} ${className}`}
    >
      {initials}
    </span>
  );
};
