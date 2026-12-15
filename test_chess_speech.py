import unittest

try:
    import chess
except ImportError:
    chess = None  # type: ignore

from chess_speech import chess_to_speech, split_speech_chunks, validate_spoken_move


class TestChessToSpeech(unittest.TestCase):
    def test_knight_and_bishop_moves(self):
        self.assertEqual(chess_to_speech("Play Nf3 next."), "Play knight to f three next.")
        self.assertEqual(chess_to_speech("Bxe5!"), "bishop takes e five!")

    def test_pawn_capture_and_push(self):
        self.assertEqual(chess_to_speech("Try exd5."), "Try e takes d five.")
        self.assertEqual(chess_to_speech("Push e4 now."), "Push e four now.")
        self.assertEqual(chess_to_speech("Push a4 now."), "Push A four now.")

    def test_castling(self):
        self.assertEqual(chess_to_speech("Play O-O."), "Play castles kingside.")
        self.assertEqual(chess_to_speech("Try O-O-O+"), "Try castles queenside, check")

    def test_check_checkmate_and_promotion(self):
        self.assertEqual(chess_to_speech("Qh5+"), "queen to h five, check")
        self.assertEqual(chess_to_speech("Qg7#"), "queen to g seven, checkmate")
        self.assertEqual(chess_to_speech("e8=Q"), "e eight, promoting to queen")
        self.assertEqual(chess_to_speech("e8=Q+"), "e eight, promoting to queen, check")

    def test_eval_numbers_and_mate_scores(self):
        self.assertEqual(
            chess_to_speech("Eval is +1.5."),
            "Eval is about one and a half pawns better for White.",
        )
        self.assertEqual(
            chess_to_speech("Eval is -0.3."),
            "Eval is slightly better for Black.",
        )
        self.assertEqual(chess_to_speech("That leads to #3."), "That leads to mate in three.")
        self.assertEqual(chess_to_speech("Score +M3."), "Score mate in three for White.")

    def test_strips_markdown_emojis_bullets_urls(self):
        raw = (
            "## Quick Tip 🚀\n"
            "- Play **Nf3** to fight for the center https://example.com/chess\n"
            "- Watch out for *Qh5+* 👀"
        )
        out = chess_to_speech(raw)
        self.assertNotIn("*", out)
        self.assertNotIn("#", out)
        self.assertNotIn("http", out)
        self.assertNotIn("🚀", out)
        self.assertNotIn("👀", out)
        self.assertIn("knight to f three", out)
        self.assertIn("queen to h five, check", out)

    def test_chunks_under_25_words(self):
        long_text = (
            "Your knight jumped to the edge of the board where it cannot influence the center squares at all, "
            "so instead bring Nf3 toward the middle to support your d4 pawn and prepare O-O safely."
        )
        chunks = split_speech_chunks(long_text, max_words=25)
        self.assertGreaterEqual(len(chunks), 2)
        for chunk in chunks:
            self.assertLessEqual(len(chunk.split()), 25)


@unittest.skipIf(chess is None, "python-chess not installed")
class TestVoiceInputSafety(unittest.TestCase):
    def test_legal_spoken_move(self):
        start_fen = chess.STARTING_FEN
        res = validate_spoken_move(start_fen, "knight to f three")
        self.assertEqual(res["status"], "legal")
        self.assertEqual(res["uci"], "g1f3")
        self.assertEqual(res["san"], "Nf3")

    def test_ambiguous_spoken_move_asks_clarification(self):
        # Both knights (b1 and f3) can jump to d2
        board = chess.Board("rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3")
        # Remove d2 pawn so both Nb1-d2 and Nf3-d2 are legal
        board.set_piece_at(chess.D2, None)
        res = validate_spoken_move(board.fen(), "knight to d2")
        self.assertEqual(res["status"], "ambiguous")
        self.assertIn("which piece", res["clarification"].lower())

    def test_illegal_spoken_move_never_applied(self):
        res = validate_spoken_move(chess.STARTING_FEN, "queen to h five")
        self.assertEqual(res["status"], "illegal")
        self.assertIn("legal", res["clarification"].lower())


if __name__ == "__main__":
    unittest.main()
