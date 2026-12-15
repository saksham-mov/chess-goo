"""Chess notation, eval, and markdown normalizer + python-chess spoken move validator."""

from __future__ import annotations

import re
from typing import Any

try:
    import chess  # type: ignore
except Exception:  # pragma: no cover
    chess = None  # type: ignore

PIECE_NAMES = {
    "K": "king",
    "Q": "queen",
    "R": "rook",
    "B": "bishop",
    "N": "knight",
}

SPOKEN_PIECE_TO_SYMBOL = {
    "king": "k",
    "queen": "q",
    "rook": "r",
    "castle": "r",
    "bishop": "b",
    "knight": "n",
    "night": "n",
    "horse": "n",
    "pawn": "p",
}

RANK_WORDS = {
    "1": "one",
    "2": "two",
    "3": "three",
    "4": "four",
    "5": "five",
    "6": "six",
    "7": "seven",
    "8": "eight",
}

WORD_TO_RANK = {v: k for k, v in RANK_WORDS.items()}
WORD_TO_RANK.update(
    {
        "won": "1",
        "too": "2",
        "to": "2",
        "for": "4",
        "ate": "8",
    }
)

NUMBER_WORDS = {
    0: "zero",
    1: "one",
    2: "two",
    3: "three",
    4: "four",
    5: "five",
    6: "six",
    7: "seven",
    8: "eight",
    9: "nine",
    10: "ten",
    11: "eleven",
    12: "twelve",
    15: "fifteen",
    20: "twenty",
}

EMOJI_PATTERN = re.compile(
    "["
    "\U0001F300-\U0001FAFF"
    "\U00002700-\U000027BF"
    "\U00002600-\U000026FF"
    "\U0001F1E0-\U0001F1FF"
    "]+",
    flags=re.UNICODE,
)


def _int_to_words(n: int) -> str:
    if n in NUMBER_WORDS:
        return NUMBER_WORDS[n]
    return str(n)


def format_square_for_speech(square: str) -> str:
    """Say chess squares clearly with a subtle separation: e.g. e4 -> 'e four', a4 -> 'A four'."""
    if len(square) != 2:
        return square
    file_ch = square[0].lower()
    rank_ch = square[1]
    spoken_file = "A" if file_ch == "a" else file_ch
    rank_word = RANK_WORDS.get(rank_ch, rank_ch)
    return f"{spoken_file} {rank_word}"


def _eval_number_to_speech(sign: str, num_str: str) -> str:
    val = float(num_str)
    side = "White" if sign == "+" else "Black"
    if abs(val) < 0.15:
        return "about equal"
    if abs(val) < 0.45:
        return f"slightly better for {side}"
    if abs(val) < 0.9:
        return f"a little better for {side}"

    whole = int(val)
    frac = val - whole
    if abs(frac - 0.5) <= 0.15:
        if whole == 0:
            qty = "half a pawn"
        elif whole == 1:
            qty = "one and a half pawns"
        else:
            qty = f"{_int_to_words(whole)} and a half pawns"
    elif frac <= 0.15:
        qty = "one pawn" if whole == 1 else f"{_int_to_words(whole)} pawns"
    elif frac >= 0.85:
        nxt = whole + 1
        qty = "one pawn" if nxt == 1 else f"{_int_to_words(nxt)} pawns"
    else:
        qty = f"{val:.1f} pawns"
    return f"about {qty} better for {side}"


def _mate_to_speech(num_str: str, prefix_sign: str = "") -> str:
    n = abs(int(num_str))
    words = _int_to_words(n)
    if prefix_sign == "+":
        return f"mate in {words} for White"
    if prefix_sign == "-":
        return f"mate in {words} for Black"
    return f"mate in {words}"


def _san_token_to_speech(token: str) -> str:
    # Preserve trailing punctuation outside SAN token
    trailing_punct = ""
    while token and token[-1] in ".,;:!?)":
        trailing_punct = token[-1] + trailing_punct
        token = token[:-1]
    leading_punct = ""
    while token and token[0] in "(":
        leading_punct += token[0]
        token = token[1:]

    if not token:
        return leading_punct + trailing_punct

    # Mate scores like +M3, -M2, M3, #3
    mate_match = re.fullmatch(r"([+-])?M(\d+)", token)
    if mate_match:
        return leading_punct + _mate_to_speech(mate_match.group(2), mate_match.group(1) or "") + trailing_punct

    # Eval numbers like +1.5, -0.3
    eval_match = re.fullmatch(r"([+-])(\d+(?:\.\d+)?)", token)
    if eval_match:
        return leading_punct + _eval_number_to_speech(eval_match.group(1), eval_match.group(2)) + trailing_punct

    # Castling
    castle_match = re.fullmatch(r"(O-O-O|0-0-0|O-O|0-0)([+#])?", token)
    if castle_match:
        base = "castles queenside" if len(castle_match.group(1)) == 5 else "castles kingside"
        suffix_sym = castle_match.group(2)
        if suffix_sym == "+":
            base += ", check"
        elif suffix_sym == "#":
            base += ", checkmate"
        return leading_punct + base + trailing_punct

    # Standard SAN moves: e.g. Nf3, Bxe5+, exd5, Nbd7, R1a3, e8=Q#
    san_match = re.fullmatch(
        r"(?P<piece>[KQRBN])?(?P<disambig>[a-h]?[1-8]?)(?P<capture>x)?(?P<target>[a-h][1-8])(?:=(?P<promo>[QRBN]))?(?P<check>[+#])?",
        token,
    )
    if not san_match:
        return leading_punct + token + trailing_punct

    piece = san_match.group("piece")
    disambig = san_match.group("disambig") or ""
    capture = bool(san_match.group("capture"))
    target = san_match.group("target")
    promo = san_match.group("promo")
    check = san_match.group("check")

    # Avoid transforming plain English words if any ever look like squares (none of [a-h][1-8] are words)
    target_spoken = format_square_for_speech(target)
    parts: list[str] = []

    if piece:
        piece_word = PIECE_NAMES[piece]
        if disambig:
            dis_spoken = " ".join(
                ("A" if c == "a" else c) if c.isalpha() else RANK_WORDS.get(c, c)
                for c in disambig
            )
            parts.append(f"{piece_word} on {dis_spoken}")
        else:
            parts.append(piece_word)
        if capture:
            parts.append("takes")
        else:
            parts.append("to")
        parts.append(target_spoken)
    else:
        # Pawn move
        if disambig and capture:
            file_spoken = "A" if disambig.lower() == "a" else disambig.lower()
            parts.append(f"{file_spoken} takes {target_spoken}")
        else:
            parts.append(target_spoken)

    phrase = " ".join(parts)
    if promo:
        phrase += f", promoting to {PIECE_NAMES[promo]}"
    if check == "+":
        phrase += ", check"
    elif check == "#":
        phrase += ", checkmate"

    return leading_punct + phrase + trailing_punct


def _convert_lists_to_sentences(text: str) -> str:
    lines = text.splitlines()
    out_lines: list[str] = []
    for raw_line in lines:
        line = raw_line.strip()
        if not line:
            continue
        # Strip markdown headings & list markers (-, *, +, •, 1.)
        line = re.sub(r"^#{1,6}\s+", "", line)
        is_bullet = bool(re.match(r"^(?:[-*+•]|\d+[.)])\s+", line))
        line = re.sub(r"^(?:[-*+•]|\d+[.)])\s+", "", line)
        line = line.strip()
        if not line:
            continue
        if is_bullet and line[-1] not in ".!?":
            line += "."
        out_lines.append(line)
    return " ".join(out_lines)


def chess_to_speech(text: str) -> str:
    """Normalize chess notation, eval numbers, markdown, emojis, and lists for Kokoro TTS."""
    if not text:
        return ""

    # 1. Strip URLs
    cleaned = re.sub(r"https?://\S+|www\.\S+", "", text)

    # 2. Convert markdown links [label](url) -> label
    cleaned = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", cleaned)

    # 3. Convert lists and newlines into clean sentences before stripping inline markdown
    cleaned = _convert_lists_to_sentences(cleaned)

    # 4. Strip emojis, asterisks, backticks, underscores, bullet characters
    cleaned = EMOJI_PATTERN.sub("", cleaned)
    cleaned = re.sub(r"[`*_~•▪◦]", "", cleaned)
    # Remove annotation glyphs like !!, !?, ?!, ?? when standalone or attached to words
    cleaned = re.sub(r"(!!|\?\?|\?!|!\?)", "", cleaned)
    # Replace em-dash / en-dash with comma pause
    cleaned = cleaned.replace("—", ", ").replace("–", ", ")

    # 5. Strip move numbers like "1." or "12..." before moves (never touch decimals like +1.5)
    cleaned = re.sub(r"(?:^|(?<=\s))\d+\.(?:\.\.)?\s+(?=[A-Za-z0O])", "", cleaned)

    # 6. Expand bare mate phrasing like "#3" -> "mate in three" (before token loop)
    cleaned = re.sub(r"(?<!\S)#(\d+)\b", lambda m: _mate_to_speech(m.group(1)), cleaned)

    # 7. Token-by-token chess SAN / eval normalization
    tokens = cleaned.split()
    spoken_tokens = [_san_token_to_speech(tok) for tok in tokens]
    result = " ".join(spoken_tokens)

    # 8. Tidy whitespace & punctuation pauses
    result = re.sub(r"\s+([,.;:!?])", r"\1", result)
    result = re.sub(r",\s*,+", ",", result)
    result = re.sub(r"\s{2,}", " ", result).strip()
    return result


def split_speech_chunks(text: str, max_words: int = 25) -> list[str]:
    """Split normalized speech into natural, <= max_words sentence/clause chunks."""
    normalized = chess_to_speech(text)
    if not normalized:
        return []

    raw_sentences = [
        s.strip()
        for s in re.split(r"(?<=[.!?])\s+", normalized)
        if s.strip()
    ]

    chunks: list[str] = []
    for sentence in raw_sentences:
        words = sentence.split()
        if len(words) <= max_words:
            chunks.append(sentence)
            continue

        # Split overlong sentences on commas/semicolons first, then hard word boundary
        subclauses = [c.strip() for c in re.split(r"(?<=[,;:])\s+", sentence) if c.strip()]
        current: list[str] = []
        for clause in subclauses:
            clause_words = clause.split()
            if len(clause_words) > max_words:
                if current:
                    chunks.append(" ".join(current))
                    current = []
                for idx in range(0, len(clause_words), max_words):
                    chunks.append(" ".join(clause_words[idx : idx + max_words]))
            elif len(current) + len(clause_words) > max_words:
                if current:
                    chunks.append(" ".join(current))
                current = clause_words
            else:
                current.extend(clause_words)
        if current:
            chunks.append(" ".join(current))

    return [c for c in chunks if c]


def validate_spoken_move(fen: str, transcript: str) -> dict[str, Any]:
    """
    Validate a spoken chess move strictly against legal moves using python-chess.
    Never applies a guessed, ambiguous, or illegal move; asks a clarifying question instead.
    """
    if chess is None:
        return {
            "status": "error",
            "clarification": "I couldn't check the board rules right now. Mind clicking the move?",
        }

    try:
        board = chess.Board(fen)
    except ValueError:
        return {
            "status": "illegal",
            "clarification": "That board position looks off. Could you try clicking your move?",
        }

    text = transcript.lower().strip()
    text = re.sub(r"[.,!?'\"]+", " ", text)
    text = re.sub(r"\s+", " ", text).strip()

    if not text:
        return {
            "status": "unclear",
            "clarification": "I didn't catch a move. Which piece and square did you mean?",
        }

    # Spoken castling
    if "castle" in text or "castles" in text:
        is_queen = any(w in text for w in ("queenside", "queen side", "long"))
        is_king = any(w in text for w in ("kingside", "king side", "short"))
        castle_moves = [m for m in board.legal_moves if board.is_castling(m)]
        if is_queen:
            matches = [m for m in castle_moves if board.is_queenside_castling(m)]
        elif is_king:
            matches = [m for m in castle_moves if board.is_kingside_castling(m)]
        elif len(castle_moves) == 1:
            matches = castle_moves
        elif len(castle_moves) > 1:
            return {
                "status": "ambiguous",
                "clarification": "Did you want to castle kingside or queenside?",
            }
        else:
            matches = []

        if matches:
            mv = matches[0]
            return {
                "status": "legal",
                "uci": mv.uci(),
                "san": board.san(mv),
            }
        return {
            "status": "illegal",
            "clarification": "Castling isn't legal here. Which move would you like instead?",
        }

    # Replace spoken rank words with digits and extract square(s)
    words = text.split()
    converted_tokens: list[str] = []
    i = 0
    while i < len(words):
        w = words[i]
        if i + 1 < len(words) and w in set("abcdefgh") and (
            words[i + 1] in RANK_WORDS or words[i + 1] in WORD_TO_RANK
        ):
            r = words[i + 1] if words[i + 1] in RANK_WORDS else WORD_TO_RANK[words[i + 1]]
            converted_tokens.append(f"{w}{r}")
            i += 2
        else:
            converted_tokens.append(w)
            i += 1

    normalized_text = " ".join(converted_tokens)
    squares = re.findall(r"\b([a-h][1-8])\b", normalized_text)

    if not squares:
        return {
            "status": "question",
            "clarification": "",
        }

    target_sq_name = squares[-1]
    target_sq = chess.parse_square(target_sq_name)
    from_sq_filter = chess.parse_square(squares[0]) if len(squares) >= 2 else None

    piece_filter: int | None = None
    for word, sym in SPOKEN_PIECE_TO_SYMBOL.items():
        if re.search(rf"\b{word}\b", text):
            piece_filter = chess.Piece.from_symbol(sym).piece_type
            break

    promo_filter: int | None = None
    promo_match = re.search(r"(?:promote|promotes|promoting|equals|to a|as a)\s+(queen|rook|bishop|knight)", text)
    if promo_match:
        promo_filter = chess.Piece.from_symbol(SPOKEN_PIECE_TO_SYMBOL[promo_match.group(1)]).piece_type

    candidates: list[Any] = []
    for mv in board.legal_moves:
        if mv.to_square != target_sq:
            continue
        if from_sq_filter is not None and mv.from_square != from_sq_filter:
            continue
        moving_piece = board.piece_at(mv.from_square)
        if piece_filter is not None and (not moving_piece or moving_piece.piece_type != piece_filter):
            continue
        if mv.promotion is not None:
            if promo_filter is not None and mv.promotion != promo_filter:
                continue
            if promo_filter is None and mv.promotion != chess.QUEEN:
                continue
        candidates.append(mv)

    # If user didn't name a piece ("e4") and there's a pawn move + piece move, check ambiguity
    if len(candidates) == 1:
        mv = candidates[0]
        return {
            "status": "legal",
            "uci": mv.uci(),
            "san": board.san(mv),
        }

    if len(candidates) > 1:
        if piece_filter is None:
            pawn_moves = [
                m for m in candidates
                if (p := board.piece_at(m.from_square)) and p.piece_type == chess.PAWN
            ]
            if len(pawn_moves) == 1 and len(candidates) == len(pawn_moves):
                mv = pawn_moves[0]
                return {"status": "legal", "uci": mv.uci(), "san": board.san(mv)}
        from_names = [chess.square_name(m.from_square) for m in candidates[:2]]
        return {
            "status": "ambiguous",
            "clarification": (
                f"Wait, which piece to {format_square_for_speech(target_sq_name)}? "
                f"Did you mean from {format_square_for_speech(from_names[0])} or {format_square_for_speech(from_names[1])}?"
            ),
        }

    return {
        "status": "illegal",
        "clarification": (
            f"Going to {format_square_for_speech(target_sq_name)} isn't legal in this position. "
            "Which move did you want instead?"
        ),
    }
