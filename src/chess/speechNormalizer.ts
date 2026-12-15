const PIECE_NAMES: Record<string, string> = {
  K: 'king',
  Q: 'queen',
  R: 'rook',
  B: 'bishop',
  N: 'knight',
};

const RANK_WORDS: Record<string, string> = {
  '1': 'one',
  '2': 'two',
  '3': 'three',
  '4': 'four',
  '5': 'five',
  '6': 'six',
  '7': 'seven',
  '8': 'eight',
};

const NUMBER_WORDS: Record<number, string> = {
  0: 'zero',
  1: 'one',
  2: 'two',
  3: 'three',
  4: 'four',
  5: 'five',
  6: 'six',
  7: 'seven',
  8: 'eight',
  9: 'nine',
  10: 'ten',
};

function intToWords(n: number): string {
  return NUMBER_WORDS[n] ?? String(n);
}

export function formatSquareForSpeech(square: string): string {
  if (square.length !== 2) return square;
  const file = square[0].toLowerCase();
  const rank = square[1];
  const spokenFile = file === 'a' ? 'A' : file;
  return `${spokenFile} ${RANK_WORDS[rank] ?? rank}`;
}

function evalNumberToSpeech(sign: string, numStr: string): string {
  const val = parseFloat(numStr);
  const side = sign === '+' ? 'White' : 'Black';
  if (Math.abs(val) < 0.15) return 'about equal';
  if (Math.abs(val) < 0.45) return `slightly better for ${side}`;
  if (Math.abs(val) < 0.9) return `a little better for ${side}`;

  const whole = Math.floor(val);
  const frac = val - whole;
  let qty: string;
  if (Math.abs(frac - 0.5) <= 0.15) {
    if (whole === 0) qty = 'half a pawn';
    else if (whole === 1) qty = 'one and a half pawns';
    else qty = `${intToWords(whole)} and a half pawns`;
  } else if (frac <= 0.15) {
    qty = whole === 1 ? 'one pawn' : `${intToWords(whole)} pawns`;
  } else if (frac >= 0.85) {
    const nxt = whole + 1;
    qty = nxt === 1 ? 'one pawn' : `${intToWords(nxt)} pawns`;
  } else {
    qty = `${val.toFixed(1)} pawns`;
  }
  return `about ${qty} better for ${side}`;
}

function mateToSpeech(numStr: string, sign = ''): string {
  const n = Math.abs(parseInt(numStr, 10));
  const words = intToWords(n);
  if (sign === '+') return `mate in ${words} for White`;
  if (sign === '-') return `mate in ${words} for Black`;
  return `mate in ${words}`;
}

function normalizeToken(raw: string): string {
  let token = raw;
  let leading = '';
  let trailing = '';
  while (token && token[0] === '(') {
    leading += '(';
    token = token.slice(1);
  }
  while (token && '.,;:!?)'.includes(token[token.length - 1])) {
    trailing = token[token.length - 1] + trailing;
    token = token.slice(0, -1);
  }
  if (!token) return leading + trailing;

  const mateMatch = token.match(/^([+-])?M(\d+)$/);
  if (mateMatch) {
    return `${leading}${mateToSpeech(mateMatch[2], mateMatch[1] || '')}${trailing}`;
  }

  const evalMatch = token.match(/^([+-])(\d+(?:\.\d+)?)$/);
  if (evalMatch) {
    return `${leading}${evalNumberToSpeech(evalMatch[1], evalMatch[2])}${trailing}`;
  }

  const castleMatch = token.match(/^(O-O-O|0-0-0|O-O|0-0)([+#])?$/);
  if (castleMatch) {
    let base = castleMatch[1].length === 5 ? 'castles queenside' : 'castles kingside';
    if (castleMatch[2] === '+') base += ', check';
    else if (castleMatch[2] === '#') base += ', checkmate';
    return `${leading}${base}${trailing}`;
  }

  const sanMatch = token.match(
    /^([KQRBN])?([a-h]?[1-8]?)(x)?([a-h][1-8])(?:=([QRBN]))?([+#])?$/,
  );
  if (!sanMatch) {
    return `${leading}${token}${trailing}`;
  }

  const [, piece, disambig = '', capture, target, promo, check] = sanMatch;
  const targetSpoken = formatSquareForSpeech(target);
  const parts: string[] = [];

  if (piece) {
    const pieceWord = PIECE_NAMES[piece];
    if (disambig) {
      const disSpoken = disambig
        .split('')
        .map((c) => (/[a-h]/.test(c) ? (c === 'a' ? 'A' : c) : (RANK_WORDS[c] ?? c)))
        .join(' ');
      parts.push(`${pieceWord} on ${disSpoken}`);
    } else {
      parts.push(pieceWord);
    }
    parts.push(capture ? 'takes' : 'to');
    parts.push(targetSpoken);
  } else if (disambig && capture) {
    const fileSpoken = disambig.toLowerCase() === 'a' ? 'A' : disambig.toLowerCase();
    parts.push(`${fileSpoken} takes ${targetSpoken}`);
  } else {
    parts.push(targetSpoken);
  }

  let phrase = parts.join(' ');
  if (promo) phrase += `, promoting to ${PIECE_NAMES[promo]}`;
  if (check === '+') phrase += ', check';
  else if (check === '#') phrase += ', checkmate';
  return `${leading}${phrase}${trailing}`;
}

export function chessToSpeech(text: string): string {
  if (!text) return '';

  let cleaned = text.replace(/https?:\/\/\S+|www\.\S+/g, '');
  cleaned = cleaned.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');

  const lines = cleaned
    .split(/\r?\n/)
    .map((raw) => raw.trim())
    .filter(Boolean)
    .map((line) => {
      let s = line.replace(/^#{1,6}\s+/, '');
      const isBullet = /^(?:[-*+•]|\d+[.)])\s+/.test(s);
      s = s.replace(/^(?:[-*+•]|\d+[.)])\s+/, '').trim();
      if (isBullet && s && !/[.!?]$/.test(s)) s += '.';
      return s;
    })
    .filter(Boolean);

  cleaned = lines.join(' ');
  cleaned = cleaned.replace(/\p{Extended_Pictographic}/gu, '');
  cleaned = cleaned.replace(/[`*_~•▪◦]/g, '');
  cleaned = cleaned.replace(/(!!|\?\?|\?!|!\?)/g, '');
  cleaned = cleaned.replace(/[—–]/g, ', ');
  cleaned = cleaned.replace(/(?:^|(?<=\s))\d+\.(?:\.\.)?\s+(?=[A-Za-z0O])/g, '');
  cleaned = cleaned.replace(/(?<!\S)#(\d+)\b/g, (_m, n: string) => mateToSpeech(n));

  const spokenTokens = cleaned.split(/\s+/).filter(Boolean).map(normalizeToken);
  return spokenTokens
    .join(' ')
    .replace(/\s+([,.;:!?])/g, '$1')
    .replace(/,\s*,+/g, ',')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export function splitSpeechChunks(text: string, maxWords = 25): string[] {
  const normalized = chessToSpeech(text);
  if (!normalized) return [];

  const sentences = normalized
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  for (const sentence of sentences) {
    const words = sentence.split(/\s+/);
    if (words.length <= maxWords) {
      chunks.push(sentence);
      continue;
    }
    const clauses = sentence
      .split(/(?<=[,;:])\s+/)
      .map((c) => c.trim())
      .filter(Boolean);
    let current: string[] = [];
    for (const clause of clauses) {
      const clauseWords = clause.split(/\s+/);
      if (clauseWords.length > maxWords) {
        if (current.length) {
          chunks.push(current.join(' '));
          current = [];
        }
        for (let i = 0; i < clauseWords.length; i += maxWords) {
          chunks.push(clauseWords.slice(i, i + maxWords).join(' '));
        }
      } else if (current.length + clauseWords.length > maxWords) {
        if (current.length) chunks.push(current.join(' '));
        current = clauseWords;
      } else {
        current.push(...clauseWords);
      }
    }
    if (current.length) chunks.push(current.join(' '));
  }
  return chunks.filter(Boolean);
}
