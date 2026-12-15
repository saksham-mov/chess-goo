import { normalizeScoreForWhite } from '../chess/engine';
import type { PieceColor } from '../chess/types';

interface EvalBarProps {
  scoreCp: number | null;
  mate: number | null;
  sideToMove: PieceColor;
  flipped: boolean;
  active: boolean;
}

export function EvalBar({ scoreCp, mate, sideToMove, flipped, active }: EvalBarProps) {
  const { display, whiteWinPercent, advantageSide } = active
    ? normalizeScoreForWhite(scoreCp, mate, sideToMove)
    : { display: '0.0', whiteWinPercent: 50, advantageSide: 'equal' as const };

  // When unflipped, White is at bottom so white bar grows upward from bottom.
  // When flipped, Black is at bottom so white bar is at top.
  const whiteHeight = `${whiteWinPercent}%`;
  const showAtTop = flipped
    ? advantageSide === 'w' || advantageSide === 'equal'
    : advantageSide === 'b';
  const labelOnWhite = (flipped && showAtTop) || (!flipped && !showAtTop);

  return (
    <div
      className="relative w-7 sm:w-8 h-full rounded-md overflow-hidden border border-input bg-eval-black flex flex-col justify-between select-none shrink-0"
      aria-label={`Engine evaluation ${display}`}
      data-testid="eval-bar"
    >
      {flipped ? (
        <>
          <div
            className="w-full bg-eval-white transition-[height] duration-300 ease-out"
            style={{ height: whiteHeight }}
          />
          <div className="w-full flex-1 bg-eval-black" />
        </>
      ) : (
        <>
          <div className="w-full flex-1 bg-eval-black" />
          <div
            className="w-full bg-eval-white transition-[height] duration-300 ease-out"
            style={{ height: whiteHeight }}
          />
        </>
      )}

      {/* Advantage Accent Divider */}
      <div
        className="pointer-events-none absolute left-0 right-0 h-[2px] bg-primary transition-all duration-300"
        style={{
          top: flipped ? `${whiteWinPercent}%` : `${100 - whiteWinPercent}%`,
        }}
      />

      <span
        className={`pointer-events-none absolute left-0 right-0 text-center font-mono text-[10px] font-bold leading-none py-1.5 ${
          showAtTop ? 'top-0' : 'bottom-0'
        } ${labelOnWhite ? 'text-eval-black' : 'text-eval-white'}`}
      >
        {active ? display : '—'}
      </span>
    </div>
  );
}
