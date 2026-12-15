import { Chess, type Move, type PieceSymbol } from 'chess.js';
import { formatSquareForSpeech } from './speechNormalizer';

export type SpokenMoveOutcome =
  | { status: 'legal'; uci: string; san: string; from: string; to: string; promotion?: 'q' | 'r' | 'b' | 'n' }
  | { status: 'ambiguous'; clarification: string }
  | { status: 'illegal'; clarification: string }
  | { status: 'question'; text: string };

const SPOKEN_PIECE_TO_SYMBOL: Record<string, PieceSymbol> = {
  king: 'k',
  queen: 'q',
  rook: 'r',
  castle: 'r',
  bishop: 'b',
  knight: 'n',
  night: 'n',
  horse: 'n',
  pawn: 'p',
};

const WORD_TO_RANK: Record<string, string> = {
  one: '1',
  won: '1',
  two: '2',
  too: '2',
  to: '2',
  three: '3',
  four: '4',
  for: '4',
  five: '5',
  six: '6',
  seven: '7',
  eight: '8',
  ate: '8',
};

const FILE_HOMOPHONES: Record<string, string> = {
  see: 'c',
  sea: 'c',
  be: 'b',
  bee: 'b',
  dee: 'd',
  gee: 'g',
  eh: 'a',
  ay: 'a',
};

export function validateSpokenChessMove(fen: string, rawTranscript: string): SpokenMoveOutcome {
  const cleaned = rawTranscript
    .toLowerCase()
    .replace(/[.,!?'"()]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) {
    return {
      status: 'illegal',
      clarification: "I didn't catch that. Could you repeat your move?",
    };
  }

  let chess: Chess;
  try {
    chess = new Chess(fen);
  } catch {
    return {
      status: 'illegal',
      clarification: "The board position looks invalid. Try clicking your move instead.",
    };
  }

  // Spoken questions (e.g., "why did you say that?", "what's the plan?") shouldn't be treated as moves
  if (
    /^(why|what|how|where|when|who|should|could|would|can|is|are|do|does|did|explain|tell me|coach)\b/.test(
      cleaned,
    )
  ) {
    return { status: 'question', text: rawTranscript.trim() };
  }

  const legalMoves = chess.moves({ verbose: true }) as Move[];

  // Handle spoken castling explicitly
  if (/\bcastles?\b/.test(cleaned)) {
    const wantsQueen = /\b(queenside|queen side|long)\b/.test(cleaned);
    const wantsKing = /\b(kingside|king side|short)\b/.test(cleaned);
    const castles = legalMoves.filter((m) => m.isKingsideCastle() || m.isQueensideCastle());

    let matches = castles;
    if (wantsQueen) matches = castles.filter((m) => m.isQueensideCastle());
    else if (wantsKing) matches = castles.filter((m) => m.isKingsideCastle());
    else if (castles.length > 1) {
      return {
        status: 'ambiguous',
        clarification: 'Did you want to castle kingside or queenside?',
      };
    }

    if (matches.length === 1) {
      const m = matches[0];
      return {
        status: 'legal',
        uci: `${m.from}${m.to}`,
        san: m.san,
        from: m.from,
        to: m.to,
      };
    }
    return {
      status: 'illegal',
      clarification: "Castling isn't legal in this position. Which move did you want instead?",
    };
  }

  // Convert file/rank words ("knight to f three" -> "knight to f3")
  const words = cleaned.split(' ');
  const tokens: string[] = [];
  for (let i = 0; i < words.length; i += 1) {
    const rawW = words[i];
    const mappedFile = FILE_HOMOPHONES[rawW] ?? rawW;
    const nextW = words[i + 1];
    if (
      nextW &&
      /^[a-h]$/.test(mappedFile) &&
      (/^[1-8]$/.test(nextW) || nextW in WORD_TO_RANK)
    ) {
      const rank = /^[1-8]$/.test(nextW) ? nextW : WORD_TO_RANK[nextW];
      tokens.push(`${mappedFile}${rank}`);
      i += 1;
    } else {
      tokens.push(rawW);
    }
  }

  const normalized = tokens.join(' ');
  const squares = Array.from(normalized.matchAll(/\b([a-h][1-8])\b/g), (m) => m[1]);

  if (squares.length === 0) {
    return { status: 'question', text: rawTranscript.trim() };
  }

  const targetSquare = squares[squares.length - 1];
  const fromSquare = squares.length >= 2 ? squares[0] : null;

  let pieceFilter: PieceSymbol | null = null;
  for (const [word, sym] of Object.entries(SPOKEN_PIECE_TO_SYMBOL)) {
    if (new RegExp(`\\b${word}\\b`).test(cleaned)) {
      pieceFilter = sym;
      break;
    }
  }

  let promoFilter: 'q' | 'r' | 'b' | 'n' | null = null;
  const promoMatch = cleaned.match(
    /(?:promote|promotes|promoting|equals|to a|as a)\s+(queen|rook|bishop|knight)/,
  );
  if (promoMatch) {
    promoFilter = SPOKEN_PIECE_TO_SYMBOL[promoMatch[1]] as 'q' | 'r' | 'b' | 'n';
  }

  const candidates = legalMoves.filter((m) => {
    if (m.to !== targetSquare) return false;
    if (fromSquare && m.from !== fromSquare) return false;
    if (pieceFilter && m.piece !== pieceFilter) return false;
    if (m.promotion) {
      const expected = promoFilter ?? 'q';
      if (m.promotion !== expected) return false;
    }
    return true;
  });

  if (candidates.length === 1) {
    const m = candidates[0];
    return {
      status: 'legal',
      uci: `${m.from}${m.to}${m.promotion ?? ''}`,
      san: m.san,
      from: m.from,
      to: m.to,
      promotion: m.promotion as 'q' | 'r' | 'b' | 'n' | undefined,
    };
  }

  if (candidates.length > 1) {
    const firstFrom = formatSquareForSpeech(candidates[0].from);
    const secondFrom = formatSquareForSpeech(candidates[1].from);
    return {
      status: 'ambiguous',
      clarification: `Two pieces can go to ${formatSquareForSpeech(targetSquare)}. Did you mean from ${firstFrom} or ${secondFrom}?`,
    };
  }

  return {
    status: 'illegal',
    clarification: `Moving to ${formatSquareForSpeech(targetSquare)} isn't legal right now. Which piece and square did you mean?`,
  };
}
