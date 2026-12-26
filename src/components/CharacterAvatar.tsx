import { useState } from 'react';
import type { AICharacter } from '../types';

interface CharacterAvatarProps {
  character: AICharacter;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
}

export function CharacterAvatar({
  character,
  className = '',
  imgClassName = '',
  priority = false,
}: CharacterAvatarProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center text-white select-none ${className}`}
        style={{
          background: `linear-gradient(145deg, ${character.theme.callBgFrom}, ${character.theme.accent})`,
        }}
        role="img"
        aria-label={character.name}
      >
        <span className="font-display text-2xl font-bold tracking-tight">{character.initials}</span>
        <span className="mt-1 text-xs text-white/80 font-medium">{character.shortName}</span>
      </div>
    );
  }

  return (
    <img
      src={character.portrait}
      alt={`Potret ${character.name}, ${character.role}`}
      referrerPolicy="no-referrer"
      loading={priority ? 'eager' : 'lazy'}
      onError={() => setFailed(true)}
      className={`object-cover object-top ${className} ${imgClassName}`}
    />
  );
}
