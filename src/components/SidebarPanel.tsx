import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  BarChart2,
  Check,
  ChevronFirst,
  ChevronLast,
  ChevronLeft,
  ChevronRight,
  Copy,
  Cpu,
  Eye,
  Flag,
  GraduationCap,
  Handshake,
  Lightbulb,
  MessageSquare,
  Mic,
  MicOff,
  RotateCcw,
  RotateCw,
  Send,
  Undo2,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { createCustomBot, normalizeScoreForWhite } from '../chess/engine';
import { CLASSIFICATION_META } from '../chess/review';
import {
  BOT_PROFILES,
  COACH_TIERS,
  TIME_CONTROLS,
  type BotProfile,
  type CoachTier,
  type FirestoreChessGame,
  type FriendChatMessage,
  type GameMode,
  type MoveRecord,
  type PieceColor,
  type StockfishLine,
} from '../chess/types';
import { GameReviewPanel } from './GameReviewPanel';
import { MoveSymbolBadge } from './MoveSymbolBadge';

interface SidebarPanelProps {
  mode: GameMode;
  moves: MoveRecord[];
  viewPly: number;
  onJumpToPly: (ply: number) => void;
  currentFen: string;
  currentPgn: string;
  sideToMove: PieceColor;
  // AI controls
  selectedBot: BotProfile;
  onChangeBot: (bot: BotProfile) => void;
  playerSide: PieceColor;
  onChangePlayerSide: (side: PieceColor) => void;
  selectedTimeControlId: string;
  onChangeTimeControl: (id: string) => void;
  // Coach controls
  selectedCoachTier: CoachTier;
  onChangeCoachTier: (tier: CoachTier) => void;
  coachEvaluating: boolean;
  coachVoiceEnabled: boolean;
  onToggleCoachVoice: () => void;
  coachEvalVisible: boolean;
  onToggleCoachEval: () => void;
  coachHintMessage: string | null;
  onShowBestMoveArrowForCoach: (uci: string) => void;
  onReplayCoachVoice: (text: string) => void;
  onRequestCoachHint: () => void;
  onTakeBackCoachMove: () => void;
  coachVoices: Array<{ id: string; label: string; accent?: string }>;
  selectedCoachVoice: string;
  onChangeCoachVoice: (voiceId: string) => void;
  coachSpeaking: boolean;
  coachVoiceNotice: string | null;
  coachBusyAnswering: boolean;
  onAskCoachText: (text: string) => Promise<void> | void;
  micSupported: boolean;
  micListening: boolean;
  onToggleMic: () => void;
  // Post-game review
  reviewRunning: boolean;
  reviewProgress: { done: number; total: number };
  onStartGameReview: () => void;
  // Engine analysis
  analysisEnabled: boolean;
  onToggleAnalysis: () => void;
  showBestMoveArrow: boolean;
  onToggleBestMoveArrow: () => void;
  engineLines: StockfishLine[];
  engineThinking: boolean;
  onPlaySuggestedUci: (uci: string) => void;
  // Friend match state & live chat
  friendGame: FirestoreChessGame | null;
  myFriendColor: PieceColor | null;
  friendMessages: FriendChatMessage[];
  unreadFriendChatCount: number;
  activeSidebarTab: 'moves' | 'chat';
  onChangeSidebarTab: (tab: 'moves' | 'chat') => void;
  onSendFriendChat: (text: string) => Promise<void> | void;
  onCopyInvite: () => void;
  inviteCopied: boolean;
  onOfferDraw: () => void;
  onAcceptDraw: () => void;
  onDeclineDraw: () => void;
  onResign: () => void;
  onNewGame: () => void;
  onOpenFriendsModal: () => void;
  onSwitchToAnalysis: () => void;
  onImportFenOrPgn: (text: string) => { ok: boolean; error?: string };
  isGameOver: boolean;
}

export function SidebarPanel({
  mode,
  moves,
  viewPly,
  onJumpToPly,
  currentFen,
  currentPgn,
  sideToMove,
  selectedBot,
  onChangeBot,
  playerSide,
  onChangePlayerSide,
  selectedTimeControlId,
  onChangeTimeControl,
  selectedCoachTier,
  onChangeCoachTier,
  coachEvaluating,
  coachVoiceEnabled,
  onToggleCoachVoice,
  coachEvalVisible,
  onToggleCoachEval,
  coachHintMessage,
  onShowBestMoveArrowForCoach,
  onReplayCoachVoice,
  onRequestCoachHint,
  onTakeBackCoachMove,
  coachVoices,
  selectedCoachVoice,
  onChangeCoachVoice,
  coachSpeaking,
  coachVoiceNotice,
  coachBusyAnswering,
  onAskCoachText,
  micSupported,
  micListening,
  onToggleMic,
  reviewRunning,
  reviewProgress,
  onStartGameReview,
  analysisEnabled,
  onToggleAnalysis,
  showBestMoveArrow,
  onToggleBestMoveArrow,
  engineLines,
  engineThinking,
  onPlaySuggestedUci,
  friendGame,
  myFriendColor,
  friendMessages,
  unreadFriendChatCount,
  activeSidebarTab,
  onChangeSidebarTab,
  onSendFriendChat,
  onCopyInvite,
  inviteCopied,
  onOfferDraw,
  onAcceptDraw,
  onDeclineDraw,
  onResign,
  onNewGame,
  onOpenFriendsModal,
  onSwitchToAnalysis,
  onImportFenOrPgn,
  isGameOver,
}: SidebarPanelProps) {
  const [copiedType, setCopiedType] = useState<'pgn' | 'fen' | null>(null);
  const [showImport, setShowImport] = useState(false);
  const [importText, setImportText] = useState('');
  const [importError, setImportError] = useState('');
  const [customSkill, setCustomSkill] = useState(selectedBot.skillLevel);
  const [askInput, setAskInput] = useState('');
  const [chatInput, setChatInput] = useState('');
  const [chatSending, setChatSending] = useState(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (mode === 'friend' && activeSidebarTab === 'chat') {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [mode, activeSidebarTab, friendMessages.length]);

  const handleChatSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed || chatSending) return;
    setChatSending(true);
    setChatInput('');
    try {
      await onSendFriendChat(trimmed);
    } finally {
      setChatSending(false);
    }
  };

  const handleAskSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = askInput.trim();
    if (!trimmed) return;
    setAskInput('');
    await onAskCoachText(trimmed);
  };

  const movePairs: {
    moveNumber: number;
    white?: MoveRecord | undefined;
    black?: MoveRecord | undefined;
  }[] = [];
  for (let i = 0; i < moves.length; i += 2) {
    movePairs.push({
      moveNumber: Math.floor(i / 2) + 1,
      white: moves[i],
      black: moves[i + 1],
    });
  }

  const handleCopy = (type: 'pgn' | 'fen', text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 1600);
  };

  const handleImportSubmit = () => {
    const res = onImportFenOrPgn(importText);
    if (!res.ok) {
      setImportError(res.error || 'Could not parse FEN or PGN.');
    } else {
      setImportError('');
      setShowImport(false);
      setImportText('');
    }
  };

  const topDepth = engineLines[0]?.depth ?? 0;
  const isPreviewingHistory = moves.length > 0 && viewPly < moves.length;

  // Latest human move review for Coach live feedback
  const activeViewedMove = viewPly > 0 ? moves[viewPly - 1] : null;
  const latestHumanMoveWithReview = activeViewedMove?.review
    ? activeViewedMove
    : [...moves].reverse().find((m) => m.color === playerSide && m.review) || null;

  const showGameReviewSection =
    isGameOver || (mode === 'analysis' && moves.some((m) => Boolean(m.review)));

  const showFriendChatTab = mode === 'friend' && activeSidebarTab === 'chat';

  return (
    <aside className="w-full glass border rounded-2xl flex flex-col overflow-hidden h-[560px] lg:h-full min-h-0 shadow-sm">
      {/* Mode Configuration Header */}
      <div className="p-4 border-b border-border space-y-3 shrink-0">
        {mode === 'ai' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-muted-foreground">Bot Opponent</span>
              <span className="text-xs font-mono text-primary tabular-nums">
                {selectedBot.rating} Elo
              </span>
            </div>

            <div className="grid grid-cols-5 gap-1">
              {BOT_PROFILES.map((bot) => {
                const active = bot.id === selectedBot.id;
                const shortLabel = bot.name.split(' ')[0];
                return (
                  <button
                    key={bot.id}
                    type="button"
                    title={`${bot.name} (${bot.rating})`}
                    onClick={() => onChangeBot(bot)}
                    className={`py-1.5 px-1 rounded-md text-[11px] font-medium transition-colors truncate cursor-pointer ${
                      active
                        ? 'bg-primary text-primary-foreground font-semibold'
                        : 'bg-muted text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {shortLabel}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => onChangeBot(createCustomBot(customSkill))}
                className={`py-1.5 px-1 rounded-md text-[11px] font-medium transition-colors truncate cursor-pointer ${
                  selectedBot.isCustom
                    ? 'bg-primary text-primary-foreground font-semibold'
                    : 'bg-muted text-muted-foreground hover:text-foreground'
                }`}
              >
                Custom
              </button>
            </div>

            {selectedBot.isCustom && (
              <div className="flex items-center gap-2.5 pt-0.5">
                <label
                  htmlFor="sidebar-custom-skill"
                  className="text-[11px] text-muted-foreground shrink-0"
                >
                  Skill {customSkill}/20
                </label>
                <input
                  id="sidebar-custom-skill"
                  type="range"
                  min={0}
                  max={20}
                  value={customSkill}
                  onChange={(e) => {
                    const nextSkill = Number(e.target.value);
                    setCustomSkill(nextSkill);
                    onChangeBot(createCustomBot(nextSkill));
                  }}
                  className="flex-1 accent-primary cursor-pointer"
                />
              </div>
            )}

            <p className="text-xs text-muted-foreground leading-snug">
              <strong className="text-foreground font-medium">{selectedBot.name}</strong> ·{' '}
              {selectedBot.styleNote}
            </p>

            <div className="flex items-center justify-between gap-2 pt-0.5">
              <div className="flex items-center gap-1 p-0.5 rounded-lg bg-muted border border-border">
                {(['w', 'b'] as const).map((side) => (
                  <button
                    key={side}
                    type="button"
                    onClick={() => onChangePlayerSide(side)}
                    className={`px-2.5 py-1 text-xs rounded-md font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      playerSide === side
                        ? 'bg-card text-foreground shadow-xs'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {side === 'w' ? 'Play White' : 'Play Black'}
                  </button>
                ))}
              </div>

              <select
                aria-label="Time control"
                value={selectedTimeControlId}
                onChange={(e) => onChangeTimeControl(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg bg-muted border border-border text-xs text-foreground focus:outline-hidden focus:border-primary"
              >
                {TIME_CONTROLS.map((tc) => (
                  <option key={tc.id} value={tc.id}>
                    {tc.label} ({tc.category})
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {mode === 'coach' && (
          <div className="space-y-3" data-testid="coach-sidebar-header">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-full bg-primary/15 border border-primary/40 flex items-center justify-center shrink-0">
                  <GraduationCap className="w-4 h-4 text-primary" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-foreground truncate">
                      Coach {selectedCoachTier.name}
                    </span>
                    <span className="text-[11px] font-mono text-primary tabular-nums shrink-0">
                      {selectedCoachTier.rating}
                    </span>
                  </div>
                  <div className="text-[11px] text-muted-foreground truncate">
                    {selectedCoachTier.subtitle}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  data-testid="coach-mute-btn"
                  onClick={onToggleCoachVoice}
                  aria-pressed={!coachVoiceEnabled}
                  aria-label={coachVoiceEnabled ? 'Mute voice' : 'Unmute voice'}
                  title={coachVoiceEnabled ? 'Mute Coach voice' : 'Unmute Coach voice'}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer ${
                    coachVoiceEnabled
                      ? 'bg-primary/15 border-primary/40 text-primary'
                      : 'bg-muted border-border text-muted-foreground'
                  }`}
                >
                  {coachVoiceEnabled ? (
                    <Volume2 className="w-3.5 h-3.5" />
                  ) : (
                    <VolumeX className="w-3.5 h-3.5" />
                  )}
                  <span>{coachVoiceEnabled ? 'Voice On' : 'Muted'}</span>
                </button>
                <button
                  type="button"
                  onClick={onToggleCoachEval}
                  aria-pressed={coachEvalVisible}
                  aria-label="Toggle evaluation bar"
                  title={coachEvalVisible ? 'Hide evaluation bar' : 'Show evaluation bar'}
                  className={`p-1.5 rounded-lg border text-xs transition-colors cursor-pointer ${
                    coachEvalVisible
                      ? 'bg-primary/15 border-primary/40 text-primary'
                      : 'bg-muted border-border text-muted-foreground'
                  }`}
                >
                  <BarChart2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-1">
              {COACH_TIERS.map((tier) => {
                const active = tier.id === selectedCoachTier.id;
                return (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => onChangeCoachTier(tier)}
                    className={`py-1.5 px-1 rounded-md text-[11px] font-medium transition-colors truncate cursor-pointer ${
                      active
                        ? 'bg-primary text-primary-foreground font-semibold'
                        : 'bg-muted text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {tier.name}
                  </button>
                );
              })}
            </div>

            {/* Single-setting Coach Voice Selector */}
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="coach-voice-select"
                className="text-[11px] font-medium text-muted-foreground shrink-0"
              >
                Coach Voice
              </label>
              <select
                id="coach-voice-select"
                data-testid="coach-voice-select"
                value={selectedCoachVoice}
                onChange={(e) => onChangeCoachVoice(e.target.value)}
                className="flex-1 min-w-0 px-2 py-1 rounded-lg bg-muted border border-border text-[11px] text-foreground focus:outline-hidden focus:border-primary"
              >
                {coachVoices.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Coach Speech Bubble (bounded height so move list below never jumps) */}
            {!showGameReviewSection && (
              <div
                className="relative overflow-y-auto p-3 pl-3.5 rounded-xl bg-muted/60 border border-border space-y-2.5 shadow-xs min-h-[146px] max-h-[205px]"
                data-testid="coach-speech-bubble"
              >
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-2.5 bottom-2.5 w-[3px] rounded-r-full"
                  style={{
                    backgroundColor:
                      !coachEvaluating &&
                      !coachBusyAnswering &&
                      !coachHintMessage &&
                      latestHumanMoveWithReview?.review
                        ? CLASSIFICATION_META[latestHumanMoveWithReview.review.classification].bgHex
                        : 'var(--primary)',
                  }}
                />
                {coachEvaluating || coachBusyAnswering ? (
                  <div className="flex items-center gap-2 py-1">
                    <span className="w-2 h-2 rounded-full bg-primary animate-pulse shrink-0" />
                    <p className="text-xs font-medium text-muted-foreground">
                      {coachBusyAnswering
                        ? 'Coach is replying...'
                        : 'Coach is checking Stockfish...'}
                    </p>
                  </div>
                ) : coachHintMessage ? (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-primary">
                        <Lightbulb className="w-3.5 h-3.5" />
                        Coach {coachSpeaking ? '· Speaking' : ''}
                      </span>
                      <button
                        type="button"
                        data-testid="coach-repeat-btn"
                        onClick={() => onReplayCoachVoice(coachHintMessage)}
                        aria-label="Repeat that"
                        title="Repeat that"
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-card border border-border text-[11px] font-medium text-foreground hover:border-primary cursor-pointer"
                      >
                        <RotateCw className="w-3 h-3" />
                        Repeat that
                      </button>
                    </div>
                    <p className="text-xs text-foreground leading-relaxed">{coachHintMessage}</p>
                  </div>
                ) : latestHumanMoveWithReview?.review ? (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <MoveSymbolBadge
                          classification={latestHumanMoveWithReview.review.classification}
                          size="md"
                        />
                        <span className="text-xs font-bold text-foreground truncate">
                          {latestHumanMoveWithReview.san} ·{' '}
                          {
                            CLASSIFICATION_META[latestHumanMoveWithReview.review.classification]
                              .label
                          }
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="text-[11px] font-mono font-semibold text-muted-foreground tabular-nums">
                          {latestHumanMoveWithReview.review.accuracy}%
                        </span>
                        <button
                          type="button"
                          data-testid="coach-repeat-btn"
                          onClick={() =>
                            onReplayCoachVoice(latestHumanMoveWithReview.review!.coachNote)
                          }
                          aria-label="Repeat that"
                          title="Repeat that"
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-card border border-border text-[11px] font-medium text-foreground hover:border-primary cursor-pointer"
                        >
                          <RotateCw className="w-3 h-3" />
                          Repeat that
                        </button>
                      </div>
                    </div>

                    <p className="text-xs text-foreground leading-relaxed">
                      {latestHumanMoveWithReview.review.coachNote}
                    </p>

                    {latestHumanMoveWithReview.review.bestMoveUci &&
                      latestHumanMoveWithReview.review.bestMoveSan &&
                      latestHumanMoveWithReview.review.bestMoveSan !==
                        latestHumanMoveWithReview.san &&
                      ['good', 'inaccuracy', 'mistake', 'blunder'].includes(
                        latestHumanMoveWithReview.review.classification,
                      ) && (
                        <button
                          type="button"
                          onClick={() =>
                            onShowBestMoveArrowForCoach(
                              latestHumanMoveWithReview.review!.bestMoveUci,
                            )
                          }
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-primary/10 hover:bg-primary/20 text-primary text-[11px] font-semibold transition-colors cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          Show Best ({latestHumanMoveWithReview.review.bestMoveSan})
                        </button>
                      )}
                  </>
                ) : (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-muted-foreground">
                        Coach Ready {coachSpeaking ? '· Speaking' : ''}
                      </span>
                      <button
                        type="button"
                        data-testid="coach-repeat-btn"
                        onClick={() =>
                          onReplayCoachVoice(
                            `${selectedCoachTier.guidanceNote} Make your move or ask me a question.`,
                          )
                        }
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-card border border-border text-[11px] font-medium text-foreground hover:border-primary cursor-pointer"
                      >
                        <RotateCw className="w-3 h-3" />
                        Repeat that
                      </button>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {selectedCoachTier.guidanceNote} Make your move for live badges, tips, and
                      voice commentary.
                    </p>
                  </div>
                )}

                {coachVoiceNotice && (
                  <p className="text-[11px] text-warning">{coachVoiceNotice}</p>
                )}

                {!isGameOver && (
                  <form onSubmit={handleAskSubmit} className="flex items-center gap-1.5 pt-0.5">
                    <input
                      type="text"
                      data-testid="coach-ask-input"
                      value={askInput}
                      onChange={(e) => setAskInput(e.target.value)}
                      placeholder="Say a move or ask Coach..."
                      className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-card border border-border text-xs text-foreground placeholder:text-muted-foreground focus:outline-hidden focus:border-primary"
                    />
                    <button
                      type="submit"
                      aria-label="Send to Coach"
                      disabled={!askInput.trim() || coachBusyAnswering}
                      className="p-1.5 rounded-lg btn-primary disabled:opacity-40 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                    {micSupported && (
                      <button
                        type="button"
                        data-testid="coach-mic-btn"
                        onClick={onToggleMic}
                        aria-pressed={micListening}
                        aria-label={micListening ? 'Stop voice input' : 'Speak move or question'}
                        title={
                          micListening ? 'Listening... click to stop' : 'Speak a move or question'
                        }
                        className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                          micListening
                            ? 'bg-destructive border-destructive text-destructive-foreground'
                            : 'bg-card border-border text-foreground hover:border-primary'
                        }`}
                      >
                        {micListening ? (
                          <MicOff className="w-3.5 h-3.5" />
                        ) : (
                          <Mic className="w-3.5 h-3.5" />
                        )}
                      </button>
                    )}
                  </form>
                )}

                {!isGameOver && (
                  <div className="flex items-center gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={onRequestCoachHint}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-card border border-border text-xs font-medium text-foreground hover:border-primary cursor-pointer"
                    >
                      <Lightbulb className="w-3.5 h-3.5 text-primary" />
                      Give Me a Hint
                    </button>
                    <button
                      type="button"
                      onClick={onTakeBackCoachMove}
                      disabled={moves.length === 0}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-card border border-border text-xs font-medium text-foreground hover:border-primary disabled:opacity-40 cursor-pointer"
                    >
                      <Undo2 className="w-3.5 h-3.5 text-primary" />
                      Undo That Move
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {mode === 'friend' && (
          <div className="space-y-2.5">
            {friendGame ? (
              <>
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs text-muted-foreground">Friend Match Code</div>
                    <div className="font-mono text-base font-bold text-primary tracking-wide">
                      {friendGame.code}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onCopyInvite}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-muted border border-border text-xs font-medium text-foreground hover:border-primary/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {inviteCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-primary" />
                        Link Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-primary" />
                        Copy Invite Link
                      </>
                    )}
                  </button>
                </div>

                {friendGame.status === 'waiting' && (
                  <p className="text-xs text-muted-foreground">
                    Room ready! Share the code{' '}
                    <span className="font-mono text-foreground">{friendGame.code}</span> and your
                    opponent can join the fun.
                  </p>
                )}

                {friendGame.status === 'active' &&
                  friendGame.drawOfferBy &&
                  friendGame.drawOfferBy !== myFriendColor && (
                    <div className="p-2.5 rounded-lg bg-primary/10 border border-primary/50 flex items-center justify-between gap-2">
                      <span className="text-xs text-primary">
                        Your opponent offers a draw. Call it a day?
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={onAcceptDraw}
                          className="px-2.5 py-1 rounded-md bg-primary text-primary-foreground text-xs font-semibold cursor-pointer"
                        >
                          Accept Draw
                        </button>
                        <button
                          type="button"
                          onClick={onDeclineDraw}
                          className="px-2 py-1 rounded-md bg-secondary text-foreground text-xs cursor-pointer"
                        >
                          Decline
                        </button>
                      </div>
                    </div>
                  )}
              </>
            ) : (
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs text-muted-foreground">
                  Create a room or join a friend&apos;s game to get the match started.
                </p>
                <button
                  type="button"
                  onClick={onOpenFriendsModal}
                  className="px-3 py-1.5 rounded-lg btn-primary text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Open Lobby
                </button>
              </div>
            )}
          </div>
        )}

        {mode === 'local' && (
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-sm font-semibold text-foreground">Pass &amp; Play</div>
              <div className="text-xs text-muted-foreground">Local two-player showdown</div>
            </div>
            <select
              aria-label="Time control"
              value={selectedTimeControlId}
              onChange={(e) => onChangeTimeControl(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg bg-muted border border-border text-xs text-foreground focus:outline-hidden focus:border-primary"
            >
              {TIME_CONTROLS.map((tc) => (
                <option key={tc.id} value={tc.id}>
                  {tc.label} ({tc.category})
                </option>
              ))}
            </select>
          </div>
        )}

        {mode === 'analysis' && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-sm font-semibold text-foreground">Analysis Lab</div>
                <div className="text-xs text-muted-foreground">
                  Explore positions. Test ideas. Blame the engine.
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowImport((v) => !v)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-muted border border-border text-xs font-medium text-foreground hover:border-primary/60 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5 text-primary" />
                Load FEN / PGN
              </button>
            </div>

            {showImport && (
              <div className="space-y-2 pt-1">
                <textarea
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                  placeholder="Paste FEN or PGN notation here..."
                  rows={3}
                  className="w-full rounded-lg bg-muted/60 border border-input px-2.5 py-2 text-xs font-mono text-foreground placeholder:text-muted-foreground focus:outline-hidden focus:border-primary"
                />
                {importError && <p className="text-xs text-destructive">{importError}</p>}
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowImport(false)}
                    className="px-2.5 py-1 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleImportSubmit}
                    className="px-3 py-1 rounded-md btn-primary text-xs font-semibold cursor-pointer"
                  >
                    Load Position
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Friend Match Tab Switcher (Moves vs Live Chat) */}
      {mode === 'friend' && friendGame && (
        <div className="px-3 py-2 border-b border-border bg-muted/40 flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            data-testid="friend-tab-moves"
            onClick={() => onChangeSidebarTab('moves')}
            className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              activeSidebarTab === 'moves'
                ? 'bg-card text-foreground border border-border shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Moves ({moves.length})
          </button>
          <button
            type="button"
            data-testid="friend-tab-chat"
            onClick={() => onChangeSidebarTab('chat')}
            className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              activeSidebarTab === 'chat'
                ? 'bg-card text-foreground border border-border shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5 text-primary" />
            <span>Live Chat</span>
            {unreadFriendChatCount > 0 && (
              <span
                className="px-1.5 py-0.5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold leading-none tabular-nums"
                data-testid="friend-chat-unread"
              >
                {unreadFriendChatCount}
              </span>
            )}
          </button>
        </div>
      )}

      {/* Scrollable Middle Panels: Live Friend Chat OR Review + Stockfish Engine + Move History */}
      {showFriendChatTab && friendGame ? (
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden" data-testid="friend-live-chat">
          <div className="flex-1 min-h-0 overflow-y-auto px-3 py-3 space-y-2">
            {friendMessages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center px-4 py-8 space-y-1.5">
                <MessageSquare className="w-5 h-5 text-primary/70" />
                <p className="text-xs font-medium text-foreground">Match chat is live</p>
                <p className="text-[11px] text-muted-foreground">
                  Say hello, talk tactics, or call a rematch in real time.
                </p>
              </div>
            ) : (
              friendMessages.map((msg, idx) => {
                const isMine = myFriendColor !== null && msg.senderColor === myFriendColor;
                return (
                  <div
                    key={msg.id || `${idx}-${msg.senderId}`}
                    className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                  >
                    <div className="flex items-center gap-1.5 px-1 mb-0.5">
                      <span
                        className={`w-2 h-2 rounded-full border ${
                          msg.senderColor === 'w'
                            ? 'bg-eval-white border-border'
                            : 'bg-eval-black border-foreground/40'
                        }`}
                      />
                      <span className="text-[10px] font-semibold text-muted-foreground">
                        {isMine ? 'You' : msg.senderName}
                      </span>
                    </div>
                    <div
                      className={`max-w-[85%] px-3 py-1.5 rounded-xl text-xs leading-relaxed break-words border ${
                        isMine
                          ? 'bg-primary/15 border-primary/40 text-foreground rounded-tr-xs'
                          : 'bg-muted/70 border-border text-foreground rounded-tl-xs'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                );
              })
            )}
            <div ref={chatEndRef} />
          </div>

          {myFriendColor && friendGame.status !== 'aborted' && (
            <div className="px-3 pt-2 pb-2.5 border-t border-border bg-muted/30 space-y-2 shrink-0">
              <div className="flex items-center gap-1.5 overflow-x-auto">
                {['Good luck!', 'Nice move!', 'Good game!'].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    disabled={chatSending}
                    onClick={() => void onSendFriendChat(preset)}
                    className="px-2 py-0.5 rounded-md bg-card border border-border text-[10px] font-medium text-muted-foreground hover:text-foreground hover:border-primary/60 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {preset}
                  </button>
                ))}
              </div>
              <form onSubmit={handleChatSubmit} className="flex items-center gap-1.5">
                <input
                  type="text"
                  data-testid="friend-chat-input"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  maxLength={300}
                  placeholder="Message your opponent..."
                  className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-card border border-border text-xs text-foreground placeholder:text-muted-foreground focus:outline-hidden focus:border-primary"
                />
                <button
                  type="submit"
                  data-testid="friend-chat-send"
                  aria-label="Send message"
                  disabled={!chatInput.trim() || chatSending}
                  className="p-1.5 rounded-lg btn-primary disabled:opacity-40 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          )}
        </div>
      ) : (
        <div className="flex-1 min-h-0 flex flex-col overflow-y-auto">
          {/* Post-Game Review Summary & Move Classifications */}
          {showGameReviewSection && (
            <GameReviewPanel
              moves={moves}
              viewPly={viewPly}
              reviewRunning={reviewRunning}
              reviewProgress={reviewProgress}
              onJumpToPly={onJumpToPly}
              onStartReview={onStartGameReview}
              onPlayBestMove={mode === 'analysis' ? onPlaySuggestedUci : undefined}
            />
          )}

          {/* Stockfish Live Analysis Section (Hidden during active Friend matches for fair play and during active Coach play to keep focus on coaching) */}
          {mode === 'friend' && !isGameOver ? (
            <div className="px-4 py-2.5 border-b border-border bg-muted/60 text-xs text-muted-foreground flex items-center justify-between">
              <span>Engine analysis is off during live friend matches.</span>
              <span className="font-mono text-[11px]">Fair Play First</span>
            </div>
          ) : mode !== 'coach' || isGameOver ? (
            <div className="px-4 py-3 border-b border-border bg-muted/60 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-primary" />
                  <span className="text-xs font-semibold text-foreground">Stockfish Engine</span>
                  {analysisEnabled && topDepth > 0 && (
                    <span className="text-[11px] font-mono text-muted-foreground tabular-nums">
                      d{topDepth}
                    </span>
                  )}
                  {analysisEnabled && engineThinking && topDepth === 0 && (
                    <span className="text-[11px] text-muted-foreground">calculating...</span>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  {analysisEnabled && (
                    <button
                      type="button"
                      onClick={onToggleBestMoveArrow}
                      className={`px-2 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        showBestMoveArrow
                          ? 'bg-primary/15 text-primary'
                          : 'bg-secondary text-muted-foreground'
                      }`}
                    >
                      {showBestMoveArrow ? 'Hide Best-Move Arrow' : 'Show Best-Move Arrow'}
                    </button>
                  )}
                  <button
                    type="button"
                    aria-pressed={analysisEnabled}
                    onClick={onToggleAnalysis}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      analysisEnabled
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-secondary text-foreground hover:bg-secondary/80'
                    }`}
                  >
                    {analysisEnabled ? 'Analysis On' : 'Start Analysis'}
                  </button>
                </div>
              </div>

              {analysisEnabled && (
                <div className="space-y-1.5" data-testid="engine-lines">
                  {engineLines.length === 0 ? (
                    <div className="text-xs text-muted-foreground py-1">
                      Stockfish is crunching the position...
                    </div>
                  ) : (
                    engineLines.slice(0, 3).map((line) => {
                      const score = normalizeScoreForWhite(line.scoreCp, line.mate, sideToMove);
                      return (
                        <button
                          key={line.multipv}
                          type="button"
                          onClick={() => onPlaySuggestedUci(line.bestMoveUci)}
                          className="w-full flex items-baseline gap-2.5 px-2 py-1 rounded-md bg-card hover:bg-muted border border-border text-left transition-colors cursor-pointer"
                        >
                          <span
                            className={`font-mono text-xs font-bold tabular-nums w-12 shrink-0 ${
                              score.advantageSide === 'w'
                                ? 'text-foreground'
                                : score.advantageSide === 'b'
                                  ? 'text-primary'
                                  : 'text-muted-foreground'
                            }`}
                          >
                            {score.display}
                          </span>
                          <span className="font-mono text-xs text-foreground truncate">
                            {line.sanLine.join(' ')}
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          ) : null}

          {/* Move History Table */}
          <div className="flex-1 min-h-[140px] overflow-y-auto px-3 py-2" data-testid="move-list">
            {movePairs.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-muted-foreground py-8">
                The board is yours. Make the first move.
              </div>
            ) : (
              <div className="space-y-0.5">
                {movePairs.map((pair) => (
                  <div
                    key={pair.moveNumber}
                    className="grid grid-cols-[32px_1fr_1fr] items-center text-xs font-mono"
                  >
                    <span className="text-muted-foreground tabular-nums pl-1">
                      {pair.moveNumber}.
                    </span>
                    {pair.white ? (
                      <button
                        type="button"
                        onClick={() => onJumpToPly(pair.white!.ply)}
                        className={`px-2 py-1 rounded text-left transition-colors flex items-center justify-between gap-1 cursor-pointer ${
                          viewPly === pair.white.ply
                            ? 'bg-primary/20 text-primary font-semibold'
                            : 'text-foreground hover:bg-muted'
                        }`}
                      >
                        <span className="truncate">{pair.white.san}</span>
                        {pair.white.review && (
                          <MoveSymbolBadge
                            classification={pair.white.review.classification}
                            size="xs"
                          />
                        )}
                      </button>
                    ) : (
                      <span />
                    )}
                    {pair.black ? (
                      <button
                        type="button"
                        onClick={() => onJumpToPly(pair.black!.ply)}
                        className={`px-2 py-1 rounded text-left transition-colors flex items-center justify-between gap-1 cursor-pointer ${
                          viewPly === pair.black.ply
                            ? 'bg-primary/20 text-primary font-semibold'
                            : 'text-foreground hover:bg-muted'
                        }`}
                      >
                        <span className="truncate">{pair.black.san}</span>
                        {pair.black.review && (
                          <MoveSymbolBadge
                            classification={pair.black.review.classification}
                            size="xs"
                          />
                        )}
                      </button>
                    ) : (
                      <span />
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Live Preview Indicator Banner when inspecting past moves mid-game */}
      {isPreviewingHistory && !isGameOver && mode !== 'analysis' && (
        <div
          className="px-3 py-1.5 border-t border-primary/50 bg-primary/10 flex items-center justify-between gap-2 text-xs"
          data-testid="preview-banner"
        >
          <span className="text-primary font-medium">
            Viewing move {viewPly}/{moves.length} — the live game is unchanged.
          </span>
          <button
            type="button"
            onClick={() => onJumpToPly(moves.length)}
            className="px-2 py-0.5 rounded btn-primary font-bold text-[11px] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Back to Live Game
          </button>
        </div>
      )}

      {/* History Stepping (Preview Undo/Redo) + Copy Controls */}
      <div className="px-3 py-2 border-t border-border bg-muted/60 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="First move"
            title="Back to the starting position"
            onClick={() => onJumpToPly(0)}
            disabled={viewPly === 0}
            className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary disabled:opacity-30 cursor-pointer"
          >
            <ChevronFirst className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="Previous move"
            title="Previous move (ArrowLeft)"
            onClick={() => onJumpToPly(Math.max(0, viewPly - 1))}
            disabled={viewPly === 0}
            className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary disabled:opacity-30 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="Next move"
            title="Next move (ArrowRight)"
            onClick={() => onJumpToPly(Math.min(moves.length, viewPly + 1))}
            disabled={viewPly === moves.length}
            className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary disabled:opacity-30 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="Latest move"
            title="Jump to the latest move"
            onClick={() => onJumpToPly(moves.length)}
            disabled={viewPly === moves.length}
            className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary disabled:opacity-30 cursor-pointer"
          >
            <ChevronLast className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleCopy('pgn', currentPgn || moves.map((m) => m.san).join(' '))}
            className="px-2 py-1 rounded-md bg-card border border-border text-[11px] font-mono text-muted-foreground hover:text-foreground cursor-pointer"
          >
            {copiedType === 'pgn' ? 'Copied!' : 'Copy PGN'}
          </button>
          <button
            type="button"
            onClick={() => handleCopy('fen', currentFen)}
            className="px-2 py-1 rounded-md bg-card border border-border text-[11px] font-mono text-muted-foreground hover:text-foreground cursor-pointer"
          >
            {copiedType === 'fen' ? 'Copied!' : 'Copy FEN'}
          </button>
        </div>
      </div>

      {/* Bottom Match Actions */}
      <div className="p-3 border-t border-border grid grid-cols-2 gap-2 shrink-0 bg-card">
        {mode === 'friend' && friendGame?.status === 'active' && !isGameOver ? (
          <>
            <button
              type="button"
              onClick={onOfferDraw}
              disabled={friendGame.drawOfferBy === myFriendColor}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-muted border border-border text-xs font-medium text-foreground hover:border-primary/60 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Handshake className="w-3.5 h-3.5 text-primary" />
              {friendGame.drawOfferBy === myFriendColor ? 'Draw Offered' : 'Offer Draw'}
            </button>
            <button
              type="button"
              onClick={onResign}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-destructive/10 border border-destructive/30 text-xs font-medium text-destructive hover:bg-destructive/15 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Flag className="w-3.5 h-3.5" />
              Resign
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={onNewGame}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg btn-primary text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              New Game
            </button>
            {mode !== 'analysis' ? (
              <button
                type="button"
                onClick={isGameOver ? onSwitchToAnalysis : onResign}
                disabled={!isGameOver && moves.length === 0}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-muted border border-border text-xs font-medium text-foreground hover:border-primary/60 disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isGameOver ? (
                  <>
                    <Cpu className="w-3.5 h-3.5 text-primary" />
                    Full Analysis
                  </>
                ) : (
                  <>
                    <Flag className="w-3.5 h-3.5 text-primary" />
                    Resign
                  </>
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenFriendsModal}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-muted border border-border text-xs font-medium text-foreground hover:border-primary/60 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Play a Friend
              </button>
            )}
          </>
        )}
      </div>
    </aside>
  );
}
