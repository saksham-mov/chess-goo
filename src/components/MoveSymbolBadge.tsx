import { Check, Star, ThumbsUp } from 'lucide-react';
import { CLASSIFICATION_META } from '../chess/review';
import type { MoveClassification } from '../chess/types';

interface MoveSymbolBadgeProps {
  classification: MoveClassification;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

export function MoveSymbolBadge({
  classification,
  size = 'sm',
  className = '',
}: MoveSymbolBadgeProps) {
  const meta = CLASSIFICATION_META[classification];

  const sizeClass =
    size === 'xs'
      ? 'w-4 h-4 text-[9px]'
      : size === 'sm'
        ? 'w-5 h-5 text-[10px]'
        : size === 'md'
          ? 'w-6 h-6 text-[11px]'
          : 'w-7 h-7 text-xs';

  const iconSize =
    size === 'xs'
      ? 'w-2.5 h-2.5'
      : size === 'sm'
        ? 'w-3 h-3'
        : size === 'md'
          ? 'w-3.5 h-3.5'
          : 'w-4 h-4';

  const renderGlyph = () => {
    switch (classification) {
      case 'best':
        return <Star className={`${iconSize} fill-current`} aria-hidden="true" />;
      case 'excellent':
        return <Check className={`${iconSize} stroke-[3]`} aria-hidden="true" />;
      case 'good':
        return <ThumbsUp className={`${iconSize} stroke-[2.5]`} aria-hidden="true" />;
      default:
        return <span className="leading-none tracking-tighter">{meta.symbol}</span>;
    }
  };

  return (
    <span
      title={meta.label}
      aria-label={`Move rated ${meta.label}`}
      className={`rounded-full inline-flex items-center justify-center font-extrabold shrink-0 shadow-sm border border-foreground/20 ${sizeClass} ${className}`}
      style={{
        backgroundColor: meta.bgHex,
        color: meta.textHex,
      }}
    >
      {renderGlyph()}
    </span>
  );
}
