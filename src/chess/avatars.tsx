import type { ReactNode } from 'react';
import { Crown, Flame, Shield, Sparkles, Swords, Target, Trophy, Zap } from 'lucide-react';

export interface ChessAvatarOption {
  id: string;
  label: string;
  bgClass: string;
  iconColorClass: string;
  renderIcon: (cls: string) => ReactNode;
}

export const CHESS_AVATARS: ChessAvatarOption[] = [
  {
    id: 'preset:crown',
    label: 'Crown Enthusiast',
    bgClass: 'avatar-arc',
    iconColorClass: '',
    renderIcon: (cls) => <Crown className={cls} />,
  },
  {
    id: 'preset:swords',
    label: 'Fork Artist',
    bgClass: 'avatar-graphite',
    iconColorClass: '',
    renderIcon: (cls) => <Swords className={cls} />,
  },
  {
    id: 'preset:bolt',
    label: 'Blitz Gremlin',
    bgClass: 'avatar-ion',
    iconColorClass: '',
    renderIcon: (cls) => <Zap className={cls} />,
  },
  {
    id: 'preset:shield',
    label: 'Castle Keeper',
    bgClass: 'avatar-titanium',
    iconColorClass: '',
    renderIcon: (cls) => <Shield className={cls} />,
  },
  {
    id: 'preset:flame',
    label: 'Gambit Goblin',
    bgClass: 'avatar-plasma',
    iconColorClass: '',
    renderIcon: (cls) => <Flame className={cls} />,
  },
  {
    id: 'preset:target',
    label: 'Endgame Eagle Eye',
    bgClass: 'avatar-deep',
    iconColorClass: '',
    renderIcon: (cls) => <Target className={cls} />,
  },
  {
    id: 'preset:trophy',
    label: 'Clubhouse Legend',
    bgClass: 'avatar-frost',
    iconColorClass: '',
    renderIcon: (cls) => <Trophy className={cls} />,
  },
  {
    id: 'preset:sparkles',
    label: 'Big Brain Energy',
    bgClass: 'avatar-signal',
    iconColorClass: '',
    renderIcon: (cls) => <Sparkles className={cls} />,
  },
];

export function isPresetAvatar(value?: string | null): boolean {
  return Boolean(value && value.startsWith('preset:'));
}

export function PlayerAvatar({
  avatarValue,
  displayName,
  size = 'md',
}: {
  avatarValue?: string | null;
  displayName: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const sizeCls =
    size === 'sm'
      ? 'w-8 h-8 rounded-lg text-xs'
      : size === 'lg'
        ? 'w-16 h-16 rounded-2xl text-2xl'
        : 'w-10 h-10 rounded-xl text-sm';

  const iconSizeCls = size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-7 h-7' : 'w-5 h-5';

  const preset = CHESS_AVATARS.find((a) => a.id === avatarValue);
  if (preset) {
    return (
      <div
        className={`${sizeCls} ${preset.bgClass} ${preset.iconColorClass} shrink-0 flex items-center justify-center shadow-sm`}
      >
        {preset.renderIcon(iconSizeCls)}
      </div>
    );
  }

  if (avatarValue && !isPresetAvatar(avatarValue)) {
    return (
      <div className={`${sizeCls} overflow-hidden bg-secondary border border-input shrink-0`}>
        <img
          src={avatarValue}
          alt={displayName}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  const initial = displayName.trim().charAt(0).toUpperCase() || 'P';
  return (
    <div
      className={`${sizeCls} bg-primary/15 border border-primary/40 shrink-0 flex items-center justify-center font-display font-bold text-primary`}
    >
      {initial}
    </div>
  );
}
