import { ArrowRight } from 'lucide-react';
import { BOARD_THEMES, type ThemeMode } from '../chess/types';
import { BrandMark } from './BrandMark';
import { ChessBoard } from './ChessBoard';
import { GoogleButton } from './GoogleButton';
import { ThemeToggleButton } from './ThemeToggleButton';

interface OnboardingFlowProps {
  authBusy: boolean;
  authError: string;
  selectedAvatarId: string;
  onSelectAvatar: (avatarId: string) => void;
  themeMode: ThemeMode;
  onToggleTheme: () => void;
  onLogin: () => Promise<void>;
  onSignUp: () => Promise<void>;
  onPlayAsGuest: () => void;
}

const OPENING_FEN = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';

export function OnboardingFlow({
  authBusy,
  authError,
  themeMode,
  onToggleTheme,
  onLogin,
  onPlayAsGuest,
}: OnboardingFlowProps) {
  return (
    <div className="min-h-screen text-foreground flex flex-col px-4 sm:px-8 py-4 sm:py-6">
      <header className="max-w-5xl w-full mx-auto flex items-center justify-between gap-4">
        <BrandMark />
        <ThemeToggleButton themeMode={themeMode} onToggle={onToggleTheme} compact />
      </header>

      <main className="max-w-5xl w-full mx-auto flex-1 grid md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] gap-8 lg:gap-14 items-center py-6 sm:py-10">
        <div className="order-2 md:order-1 w-full max-w-[min(560px,calc(100vh-180px))] mx-auto">
          <div className="glass hud-corners border rounded-2xl p-2 sm:p-2.5 shadow-glow">
            <ChessBoard
              fen={OPENING_FEN}
              flipped={false}
              theme={BOARD_THEMES.obsidian}
              interactive={false}
              lastMove="e2e4"
              onMove={() => {}}
            />
          </div>
        </div>

        <section className="order-1 md:order-2 space-y-6 text-center md:text-left min-w-0">
          <div className="space-y-3">
            <h1 className="font-display text-4xl sm:text-5xl font-bold leading-[1.05] text-balance">
              Your <span className="text-gradient">move.</span>
            </h1>
            <p className="text-base text-muted-foreground leading-relaxed">
              Play a friend, a bot or Coach. Free, and straight to the board.
            </p>
          </div>

          <div className="space-y-3 max-w-sm mx-auto md:mx-0">
            <button
              type="button"
              data-start="true"
              onClick={onPlayAsGuest}
              className="btn-primary w-full h-14 rounded-2xl inline-flex items-center justify-center gap-2 text-base font-bold cursor-pointer"
            >
              Play as a guest
              <ArrowRight className="w-5 h-5" />
            </button>
            <GoogleButton
              onClick={() => void onLogin()}
              disabled={authBusy}
              busy={authBusy}
              className="w-full"
            />
            {authError && (
              <p
                role="alert"
                className="text-xs text-destructive bg-destructive/10 border border-destructive/30 rounded-lg px-3 py-2"
              >
                {authError}
              </p>
            )}
            <p className="text-xs text-muted-foreground">
              Sign in to save your games and play friends online.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
