import { Cpu, RotateCcw, Sparkles, Trophy, X } from 'lucide-react';
import type { GameMode, GameReviewSummary } from '../chess/types';

interface GameOverModalProps {
  open: boolean;
  winner: 'w' | 'b' | 'draw' | '';
  reason: string;
  moveCount: number;
  mode: GameMode;
  whiteName: string;
  blackName: string;
  reviewRunning: boolean;
  reviewSummary: GameReviewSummary | null;
  ratingUpdate?: {
    newRating: number;
    delta: number;
    opponentRating: number;
  } | null;
  onPlayAgain: () => void;
  onReviewGame: () => void;
  onAnalyzeGame: () => void;
  onDismiss: () => void;
}

export function GameOverModal({
  open,
  winner,
  reason,
  moveCount,
  mode,
  whiteName,
  blackName,
  reviewRunning,
  reviewSummary,
  ratingUpdate = null,
  onPlayAgain,
  onReviewGame,
  onAnalyzeGame,
  onDismiss,
}: GameOverModalProps) {
  if (!open) return null;

  const title =
    winner === 'draw'
      ? "It's a Draw!"
      : winner === 'w'
        ? `${whiteName} Wins!`
        : `${blackName} Wins!`;

  const displayReason =
    reason === 'mutual agreement' ? 'Draw by agreement' : reason || 'Game complete';

  return (
    <div
      className="fixed inset-0 z-40 bg-scrim/30 backdrop-blur-md flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gameover-title"
    >
      <div className="w-full max-w-sm glass-solid border rounded-2xl p-6 space-y-5 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/15 border border-primary/40 flex items-center justify-center shrink-0">
              <Trophy className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 id="gameover-title" className="font-display text-xl font-bold text-foreground">
                {title}
              </h2>
              <p className="text-xs text-muted-foreground capitalize">{displayReason}</p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close match summary"
            onClick={onDismiss}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 rounded-xl bg-muted/60 border border-border">
            <div className="text-[11px] text-muted-foreground">Moves Played</div>
            <div className="font-mono text-lg font-bold text-foreground tabular-nums">
              {Math.ceil(moveCount / 2)}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-muted/60 border border-border">
            <div className="text-[11px] text-muted-foreground">Game Mode</div>
            <div className="font-display text-sm font-semibold text-primary mt-1 capitalize">
              {mode === 'coach'
                ? 'Play Coach'
                : mode === 'ai'
                  ? 'Stockfish AI'
                  : mode === 'friend'
                    ? 'Friend Match'
                    : 'Pass & Play'}
            </div>
          </div>
        </div>

        {ratingUpdate && (
          <div
            className="p-3 rounded-xl bg-muted/60 border border-border flex items-center justify-between gap-2"
            data-testid="gameover-elo-summary"
          >
            <div>
              <div className="text-[11px] text-muted-foreground">Updated Rating</div>
              <div className="font-mono text-base font-bold text-foreground tabular-nums">
                {ratingUpdate.newRating} Elo
              </div>
            </div>
            <div className="text-right">
              <div className="text-[11px] text-muted-foreground tabular-nums">
                vs {ratingUpdate.opponentRating}
              </div>
              <div
                className={`font-mono text-sm font-bold tabular-nums ${
                  ratingUpdate.delta > 0
                    ? 'text-primary'
                    : ratingUpdate.delta < 0
                      ? 'text-destructive'
                      : 'text-muted-foreground'
                }`}
              >
                {ratingUpdate.delta > 0 ? `+${ratingUpdate.delta}` : ratingUpdate.delta} Elo
              </div>
            </div>
          </div>
        )}

        {/* Instant Post-Game Accuracy Preview */}
        {reviewSummary && (
          <div className="p-3 rounded-xl bg-muted/60 border border-border grid grid-cols-2 gap-2">
            <div>
              <div className="text-[11px] text-muted-foreground">White Accuracy</div>
              <div className="font-mono text-base font-bold text-foreground tabular-nums">
                {reviewSummary.whiteAccuracy}%
              </div>
            </div>
            <div>
              <div className="text-[11px] text-muted-foreground">Black Accuracy</div>
              <div className="font-mono text-base font-bold text-primary tabular-nums">
                {reviewSummary.blackAccuracy}%
              </div>
            </div>
          </div>
        )}

        <div className="space-y-2">
          <button
            type="button"
            onClick={onReviewGame}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl btn-primary text-sm font-bold cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            {reviewRunning
              ? 'Reviewing the game...'
              : reviewSummary
                ? 'Open Game Review'
                : 'Review Game with Stockfish'}
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              data-start="true"
              onClick={onPlayAgain}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-muted border border-border text-xs font-semibold text-foreground hover:border-primary/60 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Play Again
            </button>
            <button
              type="button"
              onClick={onAnalyzeGame}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-muted border border-border text-xs font-medium text-foreground hover:border-primary/60 transition-colors cursor-pointer"
            >
              <Cpu className="w-3.5 h-3.5 text-primary" />
              Open Analysis Lab
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
