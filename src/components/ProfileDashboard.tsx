import { useState } from 'react';
import type { User } from 'firebase/auth';
import {
  ArrowLeft,
  Bot,
  ChevronRight,
  Cpu,
  GraduationCap,
  History,
  LogIn,
  LogOut,
  Pencil,
  Sliders,
  Swords,
  User as UserIcon,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { CHESS_AVATARS, PlayerAvatar } from '../chess/avatars';
import { INITIAL_FEN } from '../chess/engine';
import {
  BOARD_THEMES,
  BOT_PROFILES,
  type BoardThemeId,
  type BotProfile,
  type CoachTier,
  type FirestoreChessGame,
  type GameHistoryItem,
  type GameMode,
  type OnboardingAnswers,
  type ThemeMode,
  type UserProfile,
} from '../chess/types';
import { AppRail } from './AppRail';
import { ChessBoard } from './ChessBoard';
import { GoogleButton } from './GoogleButton';
import { ThemeToggleButton } from './ThemeToggleButton';

export type HomeView = 'play' | 'games' | 'profile';

export const HOME_SECTIONS: { id: HomeView; label: string; icon: LucideIcon }[] = [
  { id: 'play', label: 'Play', icon: Swords },
  { id: 'games', label: 'Games', icon: History },
  { id: 'profile', label: 'Profile', icon: UserIcon },
];

const ROW =
  'group w-full grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3.5 px-3.5 py-3 rounded-2xl bg-card/70 border border-border text-left cursor-pointer transition-all hover:border-primary/60 hover:bg-card hover:shadow-glow';
const ROW_ICON =
  'w-11 h-11 rounded-xl bg-primary/10 border border-primary/25 text-primary flex items-center justify-center shrink-0';
const EMPTY = 'rounded-2xl bg-muted/50 border border-border p-4 text-sm text-muted-foreground';

function PlayRow({
  icon: Icon,
  title,
  text,
  badge,
  onClick,
}: {
  icon: LucideIcon;
  title: string;
  text: string;
  badge?: string;
  onClick: () => void;
}) {
  return (
    <button type="button" onClick={onClick} className={ROW}>
      <span className={ROW_ICON}>
        <Icon className="w-5 h-5" />
      </span>
      <span className="min-w-0">
        <span className="block font-display text-base font-bold truncate">{title}</span>
        <span className="block text-xs text-muted-foreground truncate">{text}</span>
      </span>
      {badge ? (
        <span className="font-mono text-xs font-semibold text-primary tabular-nums">{badge}</span>
      ) : (
        <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
      )}
    </button>
  );
}

function SeatBar({
  name,
  detail,
  avatar,
}: {
  name: string;
  detail: string;
  avatar: string | null;
}) {
  return (
    <div className="flex items-center gap-2.5 px-1">
      <PlayerAvatar avatarValue={avatar} displayName={name} size="sm" />
      <span className="text-sm font-semibold truncate">{name}</span>
      <span className="font-mono text-xs text-muted-foreground tabular-nums">{detail}</span>
    </div>
  );
}

interface ProfileDashboardProps {
  user: User | null;
  profile: UserProfile | null;
  onboarding: OnboardingAnswers;
  selectedAvatarId: string;
  onSelectAvatar: (avatarId: string) => void;
  themeMode: ThemeMode;
  onToggleTheme: () => void;
  onGoogleSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onRenamePlayer: (nextName: string) => void;
  onPlayBot: (bot: BotProfile) => void;
  onOpenCoachSetup: () => void;
  onQuickPlayCoach: (tier: CoachTier) => void;
  onStartMode: (mode: GameMode) => void;
  onOpenFriendsModal: () => void;
  onOpenCustomChallenge: () => void;
  userGames: FirestoreChessGame[];
  recentHistory: GameHistoryItem[];
  onOpenFriendMatch: (game: FirestoreChessGame) => void;
  onLoadHistoryGame: (item: GameHistoryItem) => void;
  view: HomeView;
  onViewChange: (view: HomeView) => void;
  boardThemeId: BoardThemeId;
}

export function ProfileDashboard({
  user,
  profile,
  onboarding,
  selectedAvatarId,
  onSelectAvatar,
  themeMode,
  onToggleTheme,
  onGoogleSignIn,
  onSignOut,
  onRenamePlayer,
  onPlayBot,
  onOpenCoachSetup,
  onStartMode,
  onOpenFriendsModal,
  onOpenCustomChallenge,
  userGames,
  recentHistory,
  onOpenFriendMatch,
  onLoadHistoryGame,
  view,
  onViewChange,
  boardThemeId,
}: ProfileDashboardProps) {
  const [pickingBot, setPickingBot] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState('');

  const displayName = profile?.displayName || onboarding.username || 'Player';
  const avatarSource = profile?.photoURL || selectedAvatarId || user?.photoURL || 'preset:crown';
  const rating = profile?.rating ?? 1100;
  const wins = profile?.wins ?? 0;
  const losses = profile?.losses ?? 0;
  const draws = profile?.draws ?? 0;
  const gamesPlayed = profile?.gamesPlayed ?? 0;
  const winRate = gamesPlayed > 0 ? Math.round((wins / gamesPlayed) * 100) : 0;

  const title =
    view === 'games'
      ? 'Your Games'
      : view === 'profile'
        ? 'Profile'
        : pickingBot
          ? 'Play Bots'
          : 'Play Chess';

  return (
    <div className="min-h-screen text-foreground flex flex-col lg:flex-row">
      <AppRail
        onHome={() => {
          setPickingBot(false);
          onViewChange('play');
        }}
        items={HOME_SECTIONS.map((s) => ({
          ...s,
          active: view === s.id,
          onClick: () => {
            setPickingBot(false);
            onViewChange(s.id);
          },
        }))}
        tools={<ThemeToggleButton themeMode={themeMode} onToggle={onToggleTheme} compact />}
        account={
          user ? (
            <button
              type="button"
              onClick={() => void onSignOut()}
              className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-muted/70 border border-border text-xs font-semibold hover:border-primary/60 whitespace-nowrap cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign out
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void onGoogleSignIn()}
              className="btn-primary inline-flex items-center justify-center gap-2 px-3.5 py-2 lg:py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              Sign in
            </button>
          )
        }
      />

      <main className="flex-1 min-w-0 px-3 sm:px-6 lg:px-8 py-4 lg:py-6 flex items-start md:items-center justify-center">
        <div className="w-full max-w-[1120px] grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_320px] lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_400px] gap-4 lg:gap-6 items-center">
          {/* Board */}
          <div className="hidden md:flex justify-center min-w-0">
            <div className="w-full max-w-[min(640px,calc(100vh-130px))] flex flex-col gap-2">
              <SeatBar name="Opponent" detail="waiting" avatar={null} />
              <ChessBoard
                fen={INITIAL_FEN}
                flipped={false}
                theme={BOARD_THEMES[boardThemeId]}
                interactive={false}
                onMove={() => {}}
              />
              <SeatBar name={displayName} detail={`${rating}`} avatar={avatarSource} />
            </div>
          </div>

          {/* Panel */}
          <section
            aria-label={title}
            className="glass hud-corners border rounded-3xl flex flex-col min-w-0 md:max-h-[calc(100vh-3rem)] md:self-stretch"
          >
            <header className="flex items-center gap-3 px-5 py-4 border-b border-border">
              {view === 'play' && pickingBot && (
                <button
                  type="button"
                  aria-label="Back to play options"
                  onClick={() => setPickingBot(false)}
                  className="p-1.5 -ml-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-muted cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
              )}
              <h1 className="font-display text-xl font-bold">{title}</h1>
            </header>

            <div className="flex-1 overflow-y-auto p-3.5 sm:p-4 space-y-2.5">
              {view === 'play' && !pickingBot && (
                <>
                  <PlayRow
                    icon={GraduationCap}
                    title="Play Coach"
                    text="Learn as you play, with live tips"
                    onClick={onOpenCoachSetup}
                  />
                  <PlayRow
                    icon={Bot}
                    title="Play Bots"
                    text="From rookie to grandmaster"
                    onClick={() => setPickingBot(true)}
                  />
                  <PlayRow
                    icon={Users}
                    title="Play a Friend"
                    text="Send a code, settle the score"
                    onClick={onOpenFriendsModal}
                  />
                  <PlayRow
                    icon={Swords}
                    title="Pass & Play"
                    text="Two players, one screen"
                    onClick={() => onStartMode('local')}
                  />
                  <PlayRow
                    icon={Cpu}
                    title="Analysis"
                    text="Explore any position with the engine"
                    onClick={() => onStartMode('analysis')}
                  />
                  <PlayRow
                    icon={Sliders}
                    title="Custom Match"
                    text="Your side, clock and starting position"
                    onClick={onOpenCustomChallenge}
                  />
                </>
              )}

              {view === 'play' && pickingBot && (
                <>
                  {BOT_PROFILES.map((bot) => (
                    <PlayRow
                      key={bot.id}
                      icon={Bot}
                      title={bot.name}
                      text={bot.title}
                      badge={`${bot.rating}`}
                      onClick={() => onPlayBot(bot)}
                    />
                  ))}
                  <PlayRow
                    icon={Sliders}
                    title="Build your own"
                    text="Set the bot's strength yourself"
                    onClick={onOpenCustomChallenge}
                  />
                </>
              )}

              {view === 'games' && (
                <>
                  <h2 className="hud-label px-1 pt-1">Friend matches</h2>
                  {!user ? (
                    <div className={`${EMPTY} space-y-3`}>
                      <p>Sign in to play friends online and keep your games.</p>
                      <GoogleButton onClick={() => void onGoogleSignIn()} className="w-full" />
                    </div>
                  ) : userGames.length === 0 ? (
                    <p className={EMPTY}>No friend matches yet.</p>
                  ) : (
                    userGames.slice(0, 5).map((g) => {
                      const opp =
                        g.whiteId === user.uid
                          ? g.blackName || 'Waiting for your friend'
                          : g.whiteName || 'Waiting for your friend';
                      return (
                        <button
                          key={g.code}
                          type="button"
                          onClick={() => onOpenFriendMatch(g)}
                          className={ROW}
                        >
                          <span className={ROW_ICON}>
                            <Users className="w-5 h-5" />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-sm font-semibold truncate">vs {opp}</span>
                            <span className="block text-[11px] font-mono text-muted-foreground truncate">
                              {g.code} · {g.status} · {g.moveCount} moves
                            </span>
                          </span>
                          <span className="text-xs text-primary font-semibold">Open</span>
                        </button>
                      );
                    })
                  )}

                  <h2 className="hud-label px-1 pt-3">Recent games</h2>
                  {recentHistory.length === 0 ? (
                    <p className={EMPTY}>Finished games show up here, ready to review.</p>
                  ) : (
                    recentHistory.slice(0, 8).map((item, idx) => (
                      <button
                        key={item.id || idx}
                        type="button"
                        onClick={() => onLoadHistoryGame(item)}
                        className={ROW}
                      >
                        <span
                          className={`w-11 text-center font-mono text-[10px] font-semibold uppercase tracking-wider py-1.5 rounded-lg border ${
                            item.result === 'win'
                              ? 'bg-primary/10 border-primary/30 text-primary'
                              : item.result === 'loss'
                                ? 'bg-destructive/10 border-destructive/30 text-destructive'
                                : 'bg-muted border-border text-muted-foreground'
                          }`}
                        >
                          {item.result}
                        </span>
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold truncate">
                            vs {item.opponentName}
                          </span>
                          <span className="block text-[11px] text-muted-foreground truncate">
                            {item.resultReason} · {item.moveCount} plies
                          </span>
                        </span>
                        <span className="text-xs text-primary font-semibold">Review</span>
                      </button>
                    ))
                  )}
                </>
              )}

              {view === 'profile' && (
                <div className="space-y-4 p-1">
                  <div className="flex items-center gap-3.5">
                    <PlayerAvatar avatarValue={avatarSource} displayName={displayName} size="lg" />
                    <div className="min-w-0 flex-1">
                      {editingName ? (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            if (draftName.trim().length >= 2) onRenamePlayer(draftName.trim());
                            setEditingName(false);
                          }}
                          className="flex items-center gap-2"
                        >
                          <input
                            type="text"
                            value={draftName}
                            onChange={(e) => setDraftName(e.target.value)}
                            maxLength={32}
                            autoFocus
                            aria-label="Player name"
                            className="min-w-0 flex-1 px-2.5 py-1.5 rounded-lg bg-card border border-primary text-sm font-semibold text-foreground"
                          />
                          <button
                            type="submit"
                            className="btn-primary px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                          >
                            Save
                          </button>
                        </form>
                      ) : (
                        <div className="flex items-center gap-2">
                          <h2 className="font-display text-xl font-bold truncate">{displayName}</h2>
                          <button
                            type="button"
                            aria-label="Edit name"
                            onClick={() => {
                              setDraftName(displayName);
                              setEditingName(true);
                            }}
                            className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-muted cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                      <p className="font-mono text-sm text-primary tabular-nums mt-0.5">
                        {rating} Elo
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-2">
                    {(
                      [
                        ['Games', gamesPlayed],
                        ['Wins', wins],
                        ['Losses', losses],
                        ['Draws', draws],
                      ] as const
                    ).map(([label, value]) => (
                      <div
                        key={label}
                        className="rounded-xl bg-muted/60 border border-border px-2 py-2.5 text-center"
                      >
                        <div className="font-mono text-lg font-semibold tabular-nums">{value}</div>
                        <div className="hud-label text-[9px]">{label}</div>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="hud-label text-[10px] shrink-0">Win rate</span>
                    <div className="h-1.5 flex-1 rounded-full bg-secondary overflow-hidden">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${winRate}%` }}
                      />
                    </div>
                    <span className="font-mono text-xs font-semibold tabular-nums">{winRate}%</span>
                  </div>

                  <div className="space-y-2">
                    <h3 className="hud-label">Avatar</h3>
                    <div className="grid grid-cols-4 gap-2">
                      {CHESS_AVATARS.map((av) => {
                        const active = av.id === avatarSource;
                        return (
                          <button
                            key={av.id}
                            type="button"
                            title={av.label}
                            aria-label={`Choose ${av.label} avatar`}
                            aria-pressed={active}
                            onClick={() => onSelectAvatar(av.id)}
                            className={`h-11 rounded-xl flex items-center justify-center cursor-pointer transition-all ${av.bgClass} ${
                              active
                                ? 'ring-2 ring-primary ring-offset-2 ring-offset-background'
                                : 'opacity-70 hover:opacity-100'
                            }`}
                          >
                            {av.renderIcon('w-4 h-4')}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {!user && (
                    <div className={`${EMPTY} space-y-3`}>
                      <p>Sign in to save your rating and games.</p>
                      <GoogleButton onClick={() => void onGoogleSignIn()} className="w-full" />
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
