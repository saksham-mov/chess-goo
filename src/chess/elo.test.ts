import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  calculateEloUpdate,
  expectedScore,
  getKFactor,
  opponentRatingForHistoryItem,
  replayRatingFromHistory,
} from './elo';
import type { GameHistoryItem } from './types';

describe('Real FIDE Elo calculation', () => {
  it('computes symmetric expected score when ratings match', () => {
    assert.equal(expectedScore(1200, 1200), 0.5);
    const strongVsWeak = expectedScore(1600, 1200);
    const weakVsStrong = expectedScore(1200, 1600);
    assert.ok(strongVsWeak > 0.9 && strongVsWeak < 0.92);
    assert.ok(Math.abs(strongVsWeak + weakVsStrong - 1) < 1e-9);
  });

  it('uses FIDE K-factor schedule (40 provisional, 20 standard, 10 master)', () => {
    assert.equal(getKFactor(1100, 0), 40);
    assert.equal(getKFactor(1500, 29), 40);
    assert.equal(getKFactor(1500, 30), 20);
    assert.equal(getKFactor(2399, 100), 20);
    assert.equal(getKFactor(2400, 100), 10);
  });

  it('awards +20 on equal-rating win and -20 on equal-rating loss when provisional', () => {
    const win = calculateEloUpdate({
      playerRating: 1200,
      opponentRating: 1200,
      outcome: 'win',
      gamesPlayed: 5,
    });
    assert.equal(win.delta, 20);
    assert.equal(win.newRating, 1220);

    const loss = calculateEloUpdate({
      playerRating: 1200,
      opponentRating: 1200,
      outcome: 'loss',
      gamesPlayed: 5,
    });
    assert.equal(loss.delta, -20);
    assert.equal(loss.newRating, 1180);

    const draw = calculateEloUpdate({
      playerRating: 1200,
      opponentRating: 1200,
      outcome: 'draw',
      gamesPlayed: 5,
    });
    assert.equal(draw.delta, 0);
    assert.equal(draw.newRating, 1200);
  });

  it('scales delta accurately by opponent rating difference', () => {
    // 1100 upsetting Magnus (2820) gains almost the full K-factor
    const upsetWin = calculateEloUpdate({
      playerRating: 1100,
      opponentRating: 2820,
      outcome: 'win',
      gamesPlayed: 3,
    });
    assert.equal(upsetWin.delta, 40);
    assert.equal(upsetWin.newRating, 1140);

    // 1100 losing to Magnus (2820) loses 0 points (expected score ~0.00005)
    const expectedLoss = calculateEloUpdate({
      playerRating: 1100,
      opponentRating: 2820,
      outcome: 'loss',
      gamesPlayed: 3,
    });
    assert.equal(expectedLoss.delta, 0);
    assert.equal(expectedLoss.newRating, 1100);

    // 1100 losing to Jimmy (700) drops sharply (-36)
    const blunderLoss = calculateEloUpdate({
      playerRating: 1100,
      opponentRating: 700,
      outcome: 'loss',
      gamesPlayed: 3,
    });
    assert.equal(blunderLoss.delta, -36);
    assert.equal(blunderLoss.newRating, 1064);

    // Drawing a much stronger opponent grants positive Elo
    const underdogDraw = calculateEloUpdate({
      playerRating: 1100,
      opponentRating: 1500,
      outcome: 'draw',
      gamesPlayed: 10,
    });
    assert.equal(underdogDraw.delta, 16);
    assert.equal(underdogDraw.newRating, 1116);
  });

  it('clamps rating cleanly inside [100, 4000]', () => {
    const floor = calculateEloUpdate({
      playerRating: 105,
      opponentRating: 100,
      outcome: 'loss',
      gamesPlayed: 1,
    });
    assert.equal(floor.newRating, 100);

    const ceiling = calculateEloUpdate({
      playerRating: 3995,
      opponentRating: 4000,
      outcome: 'win',
      gamesPlayed: 100,
    });
    assert.equal(ceiling.newRating, 4000);
  });

  it('resolves opponent ratings for bots, coaches, custom Stockfish, and replays history', () => {
    assert.equal(
      opponentRatingForHistoryItem({ mode: 'ai', opponentName: 'Elena', stockfishLevel: 6 }),
      1250,
    );
    assert.equal(
      opponentRatingForHistoryItem({ mode: 'ai', opponentName: 'Coach Master', stockfishLevel: 15 }),
      2150,
    );
    assert.equal(
      opponentRatingForHistoryItem({ mode: 'ai', opponentName: 'Stockfish (1950)', stockfishLevel: 12 }),
      1950,
    );

    const historyNewestFirst: GameHistoryItem[] = [
      {
        ownerId: 'guest',
        mode: 'local',
        opponentName: 'Local Opponent',
        playerColor: 'w',
        result: 'win',
        resultReason: 'checkmate',
        pgn: '',
        finalFen: '',
        moveCount: 20,
        stockfishLevel: 0,
      },
      {
        ownerId: 'guest',
        mode: 'ai',
        opponentName: 'Elena',
        playerColor: 'w',
        result: 'win',
        resultReason: 'checkmate',
        pgn: '',
        finalFen: '',
        moveCount: 34,
        stockfishLevel: 6,
      },
    ];

    const summary = replayRatingFromHistory(1100, historyNewestFirst);
    assert.equal(summary.gamesPlayed, 1);
    assert.equal(summary.wins, 1);
    assert.equal(summary.losses, 0);
    // 1100 beating 1250 at K=40 -> expected ~0.2966 -> round(40 * 0.7034) = +28 -> 1128
    assert.equal(summary.rating, 1128);
  });
});
