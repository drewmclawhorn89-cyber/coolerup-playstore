import React, { useState } from 'react';
import { IconMode } from '../types/store';

interface AppIconProps {
  name: string;
  iconMode: IconMode;
  iconEmoji: string;
  iconColor: string;
  iconImage?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AppIconProps['size']>, string> = {
  xs: 'w-11 h-11 text-lg',
  sm: 'w-14 h-14 text-2xl',
  md: 'w-20 h-20 text-3xl',
  lg: 'w-24 h-24 sm:w-28 sm:h-28 text-4xl sm:text-5xl',
  xl: 'w-28 h-28 sm:w-32 sm:h-32 text-5xl',
};

const MONOGRAM_SIZES: Record<NonNullable<AppIconProps['size']>, string> = {
  xs: 'text-sm',
  sm: 'text-lg',
  md: 'text-2xl',
  lg: 'text-3xl sm:text-4xl',
  xl: 'text-4xl',
};

function getMonogram(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'A';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

export const AppIcon: React.FC<AppIconProps> = ({
  name,
  iconMode,
  iconEmoji,
  iconColor,
  iconImage,
  size = 'md',
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = iconMode === 'image' && Boolean(iconImage) && !imgFailed;

  const baseStyle = {
    backgroundColor: iconColor || '#01875F',
  };

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-[22%] select-none flex items-center justify-center ring-1 ring-black/8 dark:ring-white/10 shadow-sm ${SIZE_CLASSES[size]} ${className}`}
      style={showImage ? undefined : baseStyle}
    >
      {showImage ? (
        <img
          src={iconImage}
          alt={`${name} icon`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <>
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-br from-white/25 via-transparent to-black/20 pointer-events-none"
          />
          {iconMode === 'emoji' && iconEmoji ? (
            <span className="relative leading-none drop-shadow-sm">
              {iconEmoji}
            </span>
          ) : (
            <span
              className={`relative font-display font-bold tracking-tight text-white drop-shadow-sm ${MONOGRAM_SIZES[size]}`}
            >
              {getMonogram(name)}
            </span>
          )}
        </>
      )}
    </div>
  );
};
