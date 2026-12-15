import { Bot, GraduationCap } from 'lucide-react';
import { PlayerAvatar } from '../chess/avatars';
import { formatClockMs } from '../chess/engine';
import { ChessPieceSvg } from '../chess/pieces';
import type { PieceColor, PieceType } from '../chess/types';

interface PlayerBarProps {
  name: string;
  subtitle?: string | undefined;
  color: PieceColor;
  isActiveTurn: boolean;
  isBot?: boolean;
  isCoach?: boolean;
  isThinking?: boolean;
  timeMs: number | null;
  isUntimed: boolean;
  capturedPieces: PieceType[];
  materialAdvantage: number;
  photoURL?: string | undefined;
}

export function PlayerBar({
  name,
  subtitle,
  color,
  isActiveTurn,
  isBot = false,
  isCoach = false,
  isThinking = false,
  timeMs,
  isUntimed,
  capturedPieces,
  materialAdvantage,
  photoURL,
}: PlayerBarProps) {
  const isLowTime = timeMs !== null && !isUntimed && timeMs <= 20000;
  const capturedPieceColor: PieceColor = color === 'w' ? 'b' : 'w';

  return (
    <div
      className={`flex items-center justify-between gap-3 px-3 py-2 rounded-lg border ${
        isActiveTurn ? 'bg-primary/10 border-primary/60 shadow-glow' : 'bg-card border-border'
      }`}
    >
      <div className="flex items-center gap-2.5 min-w-0 flex-1">
        {isCoach ? (
          <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 bg-primary/15 border border-primary/40 text-primary">
            <GraduationCap className="w-4 h-4" />
          </div>
        ) : isBot ? (
          <div
            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border ${
              color === 'w'
                ? 'bg-eval-white text-eval-black border-border'
                : 'bg-foreground text-primary-foreground border-foreground'
            }`}
          >
            <Bot className="w-4 h-4" />
          </div>
        ) : (
          <PlayerAvatar avatarValue={photoURL ?? null} displayName={name} size="sm" />
        )}

        <div className="min-w-0 flex-1 space-y-0.5">
          <div className="h-5 flex items-center gap-2 leading-none overflow-hidden">
            <span className="text-sm font-semibold text-foreground truncate leading-none">{name}</span>
            {subtitle && (
              <span className="text-xs text-muted-foreground truncate hidden sm:inline leading-none">
                · {subtitle}
              </span>
            )}
            {isActiveTurn && (
              <span className="text-[11px] font-medium text-primary whitespace-nowrap shrink-0 leading-none">
                {isThinking ? 'Thinking...' : 'Your move'}
              </span>
            )}
          </div>

          <div className="h-4 flex items-center gap-1 leading-none overflow-hidden">
            {capturedPieces.slice(0, 12).map((piece, idx) => (
              <div key={`${piece}-${idx}`} className="w-3.5 h-3.5 -ml-0.5 first:ml-0 shrink-0">
                <ChessPieceSvg type={piece} color={capturedPieceColor} />
              </div>
            ))}
            {materialAdvantage > 0 && (
              <span className="text-[11px] font-mono font-semibold text-muted-foreground ml-1 tabular-nums leading-none shrink-0">
                +{materialAdvantage}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="h-8 flex items-center shrink-0">
        {!isUntimed && timeMs !== null ? (
          <div
            className={`h-8 px-2.5 rounded-md font-mono text-base font-bold tabular-nums flex items-center border ${
              isActiveTurn
                ? isLowTime
                  ? 'bg-destructive/15 text-destructive border-destructive/50'
                  : 'bg-primary/15 text-primary border-primary/50'
                : 'bg-muted text-muted-foreground border-border'
            }`}
          >
            {formatClockMs(timeMs)}
          </div>
        ) : (
          <span className="text-xs font-mono text-muted-foreground shrink-0 leading-none">
            {color === 'w' ? 'White' : 'Black'}
          </span>
        )}
      </div>
    </div>
  );
}
