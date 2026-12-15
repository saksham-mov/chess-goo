import { useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import { ArrowRight, Bot, Check, Copy, History, Plus, Users, X } from 'lucide-react';
import { isValidRoomCode, normalizeRoomCode } from '../chess/engine';
import {
  TIME_CONTROLS,
  type FirestoreChessGame,
  type GameHistoryItem,
  type UserProfile,
} from '../chess/types';
import { GoogleButton } from './GoogleButton';

interface FriendLobbyModalProps {
  open: boolean;
  onClose: () => void;
  user: User | null;
  profile: UserProfile | null;
  onSignIn: () => Promise<void>;
  authBusy: boolean;
  authError: string;
  userGames: FirestoreChessGame[];
  recentHistory: GameHistoryItem[];
  onCreateMatch: (
    side: 'w' | 'b' | 'random',
    seconds: number,
    increment: number,
  ) => Promise<FirestoreChessGame | null>;
  onJoinByCode: (code: string) => Promise<{ ok: boolean; error?: string }>;
  onOpenMatch: (game: FirestoreChessGame) => void;
  onLoadHistoryGame: (item: GameHistoryItem) => void;
  onFallbackPlayAi: () => void;
  onFallbackPassAndPlay: () => void;
}

export function FriendLobbyModal({
  open,
  onClose,
  user,
  profile,
  onSignIn,
  authBusy,
  authError,
  userGames,
  recentHistory,
  onCreateMatch,
  onJoinByCode,
  onOpenMatch,
  onLoadHistoryGame,
  onFallbackPlayAi,
  onFallbackPassAndPlay,
}: FriendLobbyModalProps) {
  const [tab, setTab] = useState<'play' | 'matches' | 'history'>('play');
  const [preferredSide, setPreferredSide] = useState<'w' | 'b' | 'random'>('random');
  const [timeControlId, setTimeControlId] = useState('blitz-5-0');
  const [joinCode, setJoinCode] = useState('');
  const [joinError, setJoinError] = useState('');
  const [busy, setBusy] = useState(false);
  const [createdMatch, setCreatedMatch] = useState<FirestoreChessGame | null>(null);
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const selectedTc = TIME_CONTROLS.find((t) => t.id === timeControlId) || TIME_CONTROLS[3]!;

  const handleCreate = async () => {
    setBusy(true);
    setJoinError('');
    try {
      const game = await onCreateMatch(preferredSide, selectedTc.seconds, selectedTc.increment);
      if (game) {
        setCreatedMatch(game);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleJoinSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const normalized = normalizeRoomCode(joinCode);
    if (!isValidRoomCode(normalized)) {
      setJoinError('Enter a valid invite code, for example PAWN-7K2M.');
      return;
    }
    setBusy(true);
    setJoinError('');
    try {
      const res = await onJoinByCode(normalized);
      if (!res.ok) {
        setJoinError(res.error || "We couldn't join that room. Check the code and try again.");
      } else {
        setJoinCode('');
        onClose();
      }
    } finally {
      setBusy(false);
    }
  };

  const copyShareUrl = (code: string) => {
    const url = `${window.location.origin}${window.location.pathname}?room=${code}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-scrim/30 backdrop-blur-md flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="friend-lobby-title"
    >
      <div className="w-full max-w-xl glass-solid border rounded-2xl overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-5 py-4 border-b border-border flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Users className="w-5 h-5 text-primary" />
            <h2 id="friend-lobby-title" className="font-display text-lg font-bold text-foreground">
              The Friend Zone
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close Friend Lobby"
            onClick={onClose}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Auth Gate or Tabs */}
        {!user ? (
          <div className="p-6 space-y-5">
            <div className="space-y-2">
              <h3 className="text-base font-semibold text-foreground">
                Sign in to play friends online
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Connect your Google account to keep your rating, live match rooms, and game archive
                in sync across devices.
              </p>
            </div>

            {authError && (
              <p className="text-xs text-destructive bg-destructive/10 border border-destructive/30 rounded-lg px-3 py-2">
                {authError}
              </p>
            )}

            <GoogleButton
              onClick={() => void onSignIn()}
              disabled={authBusy}
              busy={authBusy}
              className="w-full"
            />

            <div className="pt-3 border-t border-border space-y-2.5">
              <p className="text-xs text-muted-foreground">
                Not ready to sign in? No drama. You can still get a game going:
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onFallbackPlayAi();
                  }}
                  className="inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg bg-muted border border-border text-xs font-medium text-foreground hover:border-primary/60 cursor-pointer"
                >
                  <Bot className="w-4 h-4 text-primary" />
                  Play Stockfish AI
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onFallbackPassAndPlay();
                  }}
                  className="inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg bg-muted border border-border text-xs font-medium text-foreground hover:border-primary/60 cursor-pointer"
                >
                  Pass &amp; Play Locally
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div>
            {/* Profile strip + Tabs */}
            <div className="px-5 py-3 bg-muted/60 border-b border-border flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-muted-foreground">
                <span className="text-foreground font-semibold">
                  {profile?.displayName || user.displayName || 'Player'}
                </span>{' '}
                ·{' '}
                <span className="font-mono text-primary tabular-nums">
                  {profile?.rating ?? 1200} Elo
                </span>{' '}
                ·{' '}
                <span className="tabular-nums">
                  {profile?.wins ?? 0}W / {profile?.losses ?? 0}L / {profile?.draws ?? 0}D
                </span>
              </div>

              <div className="flex items-center gap-1 p-1 rounded-lg bg-card">
                <button
                  type="button"
                  onClick={() => setTab('play')}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                    tab === 'play'
                      ? 'bg-secondary text-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Create / Join
                </button>
                <button
                  type="button"
                  onClick={() => setTab('matches')}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                    tab === 'matches'
                      ? 'bg-secondary text-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Rooms ({userGames.length})
                </button>
                <button
                  type="button"
                  onClick={() => setTab('history')}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                    tab === 'history'
                      ? 'bg-secondary text-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Game Archive
                </button>
              </div>
            </div>

            {tab === 'play' && (
              <div className="p-5 space-y-5">
                {/* Create Match */}
                <div className="space-y-3">
                  <div className="text-xs font-semibold text-muted-foreground">
                    Create an Invite Room
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="flex items-center gap-1 p-1 rounded-lg bg-card border border-border">
                      {(
                        [
                          { id: 'w', label: 'White' },
                          { id: 'random', label: 'Random' },
                          { id: 'b', label: 'Black' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setPreferredSide(opt.id)}
                          className={`flex-1 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                            preferredSide === opt.id
                              ? 'bg-secondary text-foreground'
                              : 'text-muted-foreground hover:text-foreground'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>

                    <select
                      aria-label="Friend match time control"
                      value={timeControlId}
                      onChange={(e) => setTimeControlId(e.target.value)}
                      className="px-3 py-2 rounded-lg bg-card border border-border text-xs text-foreground focus:outline-hidden focus:border-primary"
                    >
                      {TIME_CONTROLS.map((tc) => (
                        <option key={tc.id} value={tc.id}>
                          {tc.label} ({tc.category})
                        </option>
                      ))}
                    </select>
                  </div>

                  {!createdMatch ? (
                    <button
                      type="button"
                      onClick={handleCreate}
                      disabled={busy}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl btn-primary text-sm font-semibold disabled:opacity-60 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      {busy ? 'Setting up the room...' : 'Create Friend Room'}
                    </button>
                  ) : (
                    <div className="p-3.5 rounded-xl bg-card border border-primary/60 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="text-xs text-muted-foreground">
                            Send this code to your opponent
                          </div>
                          <div className="font-mono text-lg font-bold text-primary">
                            {createdMatch.code}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyShareUrl(createdMatch.code)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-secondary text-xs font-medium text-foreground hover:bg-secondary cursor-pointer"
                        >
                          {copied ? (
                            <Check className="w-3.5 h-3.5 text-primary" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          {copied ? 'Link Copied!' : 'Copy Invite Link'}
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onOpenMatch(createdMatch);
                          onClose();
                        }}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg btn-primary text-xs font-semibold cursor-pointer"
                      >
                        Enter Match
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Join by Code */}
                <form
                  onSubmit={handleJoinSubmit}
                  className="pt-4 border-t border-border space-y-2.5"
                >
                  <label
                    htmlFor="join-room-code"
                    className="block text-xs font-semibold text-muted-foreground"
                  >
                    Join with Invite Code
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="join-room-code"
                      type="text"
                      value={joinCode}
                      onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                      placeholder="PAWN-7K2M"
                      maxLength={16}
                      className="flex-1 px-3 py-2.5 rounded-lg bg-muted/60 border border-border text-sm font-mono text-foreground placeholder:text-muted-foreground focus:outline-hidden focus:border-primary"
                    />
                    <button
                      type="submit"
                      disabled={busy}
                      className="px-4 py-2.5 rounded-lg bg-secondary border border-border text-sm font-semibold text-foreground hover:border-primary/70 disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Join Room
                    </button>
                  </div>
                  {joinError && <p className="text-xs text-destructive">{joinError}</p>}
                </form>
              </div>
            )}

            {tab === 'matches' && (
              <div className="p-4 max-h-[340px] overflow-y-auto space-y-2">
                {userGames.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    No active or recent rooms. It&apos;s almost suspiciously quiet in here.
                  </p>
                ) : (
                  userGames.map((g) => {
                    const opponent =
                      g.whiteId === user.uid
                        ? g.blackName || 'Waiting for your friend'
                        : g.whiteName || 'Waiting for your friend';
                    return (
                      <button
                        key={g.code}
                        type="button"
                        onClick={() => {
                          onOpenMatch(g);
                          onClose();
                        }}
                        className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-card border border-border hover:border-primary/60 text-left cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-foreground truncate">
                            vs {opponent}
                          </div>
                          <div className="text-xs text-muted-foreground font-mono">
                            {g.code} · {g.status} · {g.moveCount} moves
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-primary shrink-0" />
                      </button>
                    );
                  })
                )}
              </div>
            )}

            {tab === 'history' && (
              <div className="p-4 max-h-[340px] overflow-y-auto space-y-2">
                {recentHistory.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    Your game archive is waiting for its first classic. Games you finish while
                    signed in will appear here.
                  </p>
                ) : (
                  recentHistory.map((item, idx) => (
                    <button
                      key={item.id || idx}
                      type="button"
                      onClick={() => {
                        onLoadHistoryGame(item);
                        onClose();
                      }}
                      className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-card border border-border hover:border-primary/60 text-left cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-foreground truncate">
                          {item.result.toUpperCase()} vs {item.opponentName}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {item.resultReason} · {item.moveCount} plies
                        </div>
                      </div>
                      <History className="w-4 h-4 text-primary shrink-0" />
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
