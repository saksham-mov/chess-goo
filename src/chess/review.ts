import type {
  GameReviewCounts,
  GameReviewSummary,
  MoveClassification,
  MoveRecord,
  MoveReviewData,
  PieceColor,
} from './types';

export interface ClassificationMeta {
  id: MoveClassification;
  symbol: string;
  label: string;
  bgHex: string;
  textHex: string;
}

export const CLASSIFICATION_META: Record<MoveClassification, ClassificationMeta> = {
  brilliant: {
    id: 'brilliant',
    symbol: '!!',
    label: 'Brilliant',
    bgHex: '#26C2A3',
    textHex: '#FFFFFF',
  },
  great: {
    id: 'great',
    symbol: '!',
    label: 'Great',
    bgHex: '#4E86C6',
    textHex: '#FFFFFF',
  },
  best: {
    id: 'best',
    symbol: '★',
    label: 'Best',
    bgHex: '#81B64C',
    textHex: '#FFFFFF',
  },
  excellent: {
    id: 'excellent',
    symbol: '✓',
    label: 'Excellent',
    bgHex: '#63A845',
    textHex: '#FFFFFF',
  },
  good: {
    id: 'good',
    symbol: '•',
    label: 'Good',
    bgHex: '#7FA650',
    textHex: '#FFFFFF',
  },
  inaccuracy: {
    id: 'inaccuracy',
    symbol: '?!',
    label: 'Inaccuracy',
    bgHex: '#F0C15C',
    textHex: '#18181B',
  },
  mistake: {
    id: 'mistake',
    symbol: '?',
    label: 'Mistake',
    bgHex: '#E6912C',
    textHex: '#FFFFFF',
  },
  blunder: {
    id: 'blunder',
    symbol: '??',
    label: 'Blunder',
    bgHex: '#CA3431',
    textHex: '#FFFFFF',
  },
};

export function getClassificationMeta(classification: MoveClassification): ClassificationMeta {
  return CLASSIFICATION_META[classification];
}

export function engineScoreToWhiteCp(
  scoreCp: number | null,
  mate: number | null,
  sideToMove: PieceColor,
): number {
  const sign = sideToMove === 'w' ? 1 : -1;
  if (mate !== null) {
    const whiteMate = mate * sign;
    const mag = Math.max(1500, 10000 - Math.abs(whiteMate) * 120);
    return whiteMate > 0 ? mag : -mag;
  }
  return Math.max(-10000, Math.min(10000, (scoreCp ?? 0) * sign));
}

export function computeWinProbability(whiteCp: number, moverColor: PieceColor): number {
  const moverCp = moverColor === 'w' ? whiteCp : -whiteCp;
  const clamped = Math.max(-3000, Math.min(3000, moverCp));
  return 1 / (1 + Math.exp(-0.00368 * clamped));
}

export function computeMoveAccuracy(epLoss: number): number {
  const loss = Math.max(0, epLoss);
  const raw = 103.1668 * Math.exp(-4.354 * loss) - 3.1669;
  return Math.max(0, Math.min(100, Math.round(raw)));
}

export function generateCoachFeedback(params: {
  classification: MoveClassification;
  playedSan: string;
  bestMoveSan: string;
  evalAfterCp: number;
  moverColor: PieceColor;
}): string {
  const { classification, playedSan, bestMoveSan, evalAfterCp, moverColor } = params;
  const moverAhead = (moverColor === 'w' ? evalAfterCp : -evalAfterCp) > 80;
  const hasBetter = Boolean(bestMoveSan && bestMoveSan !== playedSan);
  const isCastle = playedSan.startsWith('O-O');
  const isCheck = playedSan.endsWith('+') || playedSan.endsWith('#');
  const isCapture = playedSan.includes('x');
  const isCenterPush = /^(e4|d4|c4|e5|d5|c5)[+#]?$/.test(playedSan);

  const positiveDetail = isCastle
    ? 'Tucks your king safely away and activates the rook.'
    : isCheck
      ? 'A forcing check that keeps your opponent reacting.'
      : isCenterPush
        ? 'Claims clean central space and opens lines for your pieces.'
        : isCapture
          ? 'Wins useful tension and simplifies on your terms.'
          : 'Keeps maximum control with zero wasted tempo.';

  switch (classification) {
    case 'brilliant':
      return `${playedSan} is brilliant! A bold sacrifice that gives your position serious main-character energy.`;
    case 'great':
      return `${playedSan} is a great move! ${isCheck ? 'That check flips the momentum cleanly.' : 'You spotted an important turning point and seized it.'}`;
    case 'best':
      return `${playedSan} is the best move. ${positiveDetail}`;
    case 'excellent':
      return `${playedSan} is excellent—${isCastle ? 'getting castled keeps your king happy.' : "almost exactly what Stockfish had in mind."}`;
    case 'good':
      return moverAhead
        ? `${playedSan} is a good, solid move that keeps your edge intact.`
        : `${playedSan} is a steady move.${hasBetter ? ` Best was ${bestMoveSan}, though this keeps things very playable.` : ' Keeps things playable.'}`;
    case 'inaccuracy':
      return `${playedSan} is an inaccuracy. A little tension slipped away.${hasBetter ? ` Best was ${bestMoveSan}—worth a look next time.` : ''}`;
    case 'mistake':
      return `${playedSan} is a mistake. ${isCapture ? 'That trade misses a stronger follow-up.' : 'It gives up important ground.'}${hasBetter ? ` Best was ${bestMoveSan}.` : ''} We've all been there.`;
    case 'blunder':
      return `${playedSan} is a blunder. It drops material or opens a sharp tactic against you.${hasBetter ? ` Best was ${bestMoveSan}.` : ''} Take a breath—you can undo or fight on.`;
  }
}

export function classifyChessMove(params: {
  playedUci: string;
  playedSan: string;
  moverColor: PieceColor;
  evalBeforeCp: number;
  evalAfterCp: number;
  bestMoveUci: string;
  bestMoveSan: string;
  isSacrifice?: boolean;
}): MoveReviewData {
  const {
    playedUci,
    playedSan,
    moverColor,
    evalBeforeCp,
    evalAfterCp,
    bestMoveUci,
    bestMoveSan,
    isSacrifice = false,
  } = params;

  const wpBefore = computeWinProbability(evalBeforeCp, moverColor);
  const wpAfter = computeWinProbability(evalAfterCp, moverColor);
  const epLoss = Math.max(0, wpBefore - wpAfter);
  const accuracy = computeMoveAccuracy(epLoss);

  const isTopMove =
    Boolean(bestMoveUci) &&
    playedUci.slice(0, 4).toLowerCase() === bestMoveUci.slice(0, 4).toLowerCase();

  const moverCpAfter = moverColor === 'w' ? evalAfterCp : -evalAfterCp;
  const moverCpBefore = moverColor === 'w' ? evalBeforeCp : -evalBeforeCp;

  let classification: MoveClassification;
  if (isSacrifice && epLoss <= 0.03 && moverCpAfter >= -40) {
    classification = 'brilliant';
  } else if (isTopMove && moverCpBefore <= 40 && moverCpAfter >= 150) {
    classification = 'great';
  } else if (isTopMove || epLoss <= 0.015) {
    classification = 'best';
  } else if (epLoss <= 0.035) {
    classification = 'excellent';
  } else if (epLoss <= 0.075) {
    classification = 'good';
  } else if (epLoss <= 0.14) {
    classification = 'inaccuracy';
  } else if (epLoss <= 0.25) {
    classification = 'mistake';
  } else {
    classification = 'blunder';
  }

  return {
    classification,
    accuracy,
    evalBeforeCp,
    evalAfterCp,
    wpBefore,
    wpAfter,
    bestMoveUci,
    bestMoveSan,
    coachNote: generateCoachFeedback({
      classification,
      playedSan,
      bestMoveSan,
      evalAfterCp,
      moverColor,
    }),
  };
}

function emptyCounts(): GameReviewCounts {
  return {
    brilliant: 0,
    great: 0,
    best: 0,
    excellent: 0,
    good: 0,
    inaccuracy: 0,
    mistake: 0,
    blunder: 0,
  };
}

export function computeReviewSummary(moves: MoveRecord[]): GameReviewSummary {
  const whiteCounts = emptyCounts();
  const blackCounts = emptyCounts();
  let whiteAccSum = 0;
  let whiteAccN = 0;
  let blackAccSum = 0;
  let blackAccN = 0;
  const evalSeriesCp: number[] = [20];

  for (const m of moves) {
    if (!m.review) continue;
    evalSeriesCp.push(m.review.evalAfterCp);
    if (m.color === 'w') {
      whiteCounts[m.review.classification] += 1;
      whiteAccSum += m.review.accuracy;
      whiteAccN += 1;
    } else {
      blackCounts[m.review.classification] += 1;
      blackAccSum += m.review.accuracy;
      blackAccN += 1;
    }
  }

  return {
    whiteAccuracy: whiteAccN > 0 ? Math.round(whiteAccSum / whiteAccN) : 0,
    blackAccuracy: blackAccN > 0 ? Math.round(blackAccSum / blackAccN) : 0,
    whiteCounts,
    blackCounts,
    evalSeriesCp,
  };
}
