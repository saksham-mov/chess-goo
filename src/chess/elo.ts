import { eloFromSkillLevel } from './engine';
import { BOT_PROFILES, COACH_TIERS, type GameHistoryItem } from './types';

export interface EloUpdateInput {
  playerRating: number;
  opponentRating: number;
  outcome: 'win' | 'loss' | 'draw';
  gamesPlayed: number;
}

export interface EloUpdateResult {
  previousRating: number;
  opponentRating: number;
  newRating: number;
  delta: number;
  kFactor: number;
  expectedScore: number;
  actualScore: number;
}

export interface PlayerRatingSummary {
  rating: number;
  gamesPlayed: number;
  wins: number;
  losses: number;
  draws: number;
}

export function clampRating(rating: number): number {
  if (!Number.isFinite(rating)) return 1200;
  return Math.max(100, Math.min(4000, Math.round(rating)));
}

/**
 * Standard FIDE K-factor schedule:
 * - Provisional (< 30 rated games): K = 40
 * - Established below 2400: K = 20
 * - Top tier (>= 2400): K = 10
 */
export function getKFactor(rating: number, gamesPlayed: number): number {
  const safeGames = Math.max(0, Math.floor(gamesPlayed));
  if (safeGames < 30) return 40;
  if (rating >= 2400) return 10;
  return 20;
}

/**
 * Standard logistic Elo win expectation for player vs opponent.
 */
export function expectedScore(playerRating: number, opponentRating: number): number {
  const diff = opponentRating - playerRating;
  return 1 / (1 + Math.pow(10, diff / 400));
}

export function calculateEloUpdate({
  playerRating,
  opponentRating,
  outcome,
  gamesPlayed,
}: EloUpdateInput): EloUpdateResult {
  const previousRating = clampRating(playerRating);
  const safeOpponentRating = clampRating(opponentRating);
  const actualScore = outcome === 'win' ? 1 : outcome === 'draw' ? 0.5 : 0;
  const kFactor = getKFactor(previousRating, gamesPlayed);
  const expected = expectedScore(previousRating, safeOpponentRating);
  const rawDelta = Math.round(kFactor * (actualScore - expected));
  const newRating = clampRating(previousRating + rawDelta);

  return {
    previousRating,
    opponentRating: safeOpponentRating,
    newRating,
    delta: newRating - previousRating,
    kFactor,
    expectedScore: expected,
    actualScore,
  };
}

/**
 * Resolves the opponent's Elo rating from a saved history item.
 */
export function opponentRatingForHistoryItem(
  item: Pick<GameHistoryItem, 'mode' | 'opponentName' | 'stockfishLevel'>,
): number {
  const name = (item.opponentName || '').trim().toLowerCase();

  const matchedBot = BOT_PROFILES.find((b) => b.name.toLowerCase() === name);
  if (matchedBot) return matchedBot.rating;

  const matchedCoach = COACH_TIERS.find(
    (t) => `coach ${t.name.toLowerCase()}` === name || t.name.toLowerCase() === name,
  );
  if (matchedCoach) return matchedCoach.rating;

  if (item.mode === 'ai' || item.stockfishLevel > 0) {
    return eloFromSkillLevel(item.stockfishLevel);
  }

  return 1200;
}

/**
 * Replays recorded competitive games chronologically (oldest -> newest)
 * from a starting calibration rating to derive accurate cumulative Elo & W/L/D stats.
 */
export function replayRatingFromHistory(
  startingRating: number,
  historyNewestFirst: GameHistoryItem[],
): PlayerRatingSummary {
  const chronological = [...historyNewestFirst].reverse();
  let rating = clampRating(startingRating);
  let gamesPlayed = 0;
  let wins = 0;
  let losses = 0;
  let draws = 0;

  for (const item of chronological) {
    if (item.mode === 'local') continue;
    const oppRating = opponentRatingForHistoryItem(item);
    const update = calculateEloUpdate({
      playerRating: rating,
      opponentRating: oppRating,
      outcome: item.result,
      gamesPlayed,
    });
    rating = update.newRating;
    gamesPlayed += 1;
    if (item.result === 'win') wins += 1;
    else if (item.result === 'loss') losses += 1;
    else draws += 1;
  }

  return {
    rating,
    gamesPlayed,
    wins,
    losses,
    draws,
  };
}
