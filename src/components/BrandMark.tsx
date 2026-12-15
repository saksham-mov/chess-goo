import type { ExperienceLevel } from '../chess/types';

interface BrandMarkProps {
  compact?: boolean;
  showByline?: boolean;
}

/** Reactor ring with a pawn at its core. */
export function BrandGlyph({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <circle
        cx="32"
        cy="32"
        r="27"
        fill="none"
        stroke="var(--primary)"
        strokeWidth="3.5"
        strokeDasharray="34 8.4"
        strokeLinecap="round"
      />
      <circle cx="32" cy="32" r="20" fill="var(--primary-glow)" opacity="0.28" />
      <path
        fill="var(--primary)"
        d="M32 17a6 6 0 0 0-4.3 10.200c-1.800 1.100-3 3-3 5.100 0 1.700.8 3.300 2.100 4.400-2.700 1.500-5 5-5 10.300h20.400c0-5.300-2.300-8.800-5-10.300 1.300-1.100 2.100-2.700 2.100-4.400 0-2.100-1.200-4-3-5.100A6 6 0 0 0 32 17z"
      />
    </svg>
  );
}

export function BrandMark({ compact = false, showByline = false }: BrandMarkProps) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0">
      <BrandGlyph className={compact ? 'w-7 h-7' : 'w-8 h-8 sm:w-9 sm:h-9'} />
      <div className="flex flex-col leading-none">
        <span
          className={`font-display font-bold tracking-tight text-foreground ${
            compact ? 'text-lg' : 'text-xl sm:text-2xl'
          }`}
        >
          pawns<span className="text-gradient">chess</span>
        </span>
        {showByline && (
          <span className="hidden sm:inline hud-label mt-1 text-[9px]">by ThePawnStars</span>
        )}
      </div>
    </div>
  );
}

export function experienceLabel(level: ExperienceLevel): string {
  switch (level) {
    case 'beginner':
      return 'Fresh off the Opening';
    case 'casual':
      return 'Weekend Blitzer';
    case 'tactician':
      return 'Club-Level Schemer';
    case 'master':
      return 'Endgame Enthusiast';
  }
}
