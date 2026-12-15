import test from 'node:test';
import assert from 'node:assert/strict';
import { chessToSpeech, splitSpeechChunks } from './speechNormalizer';

test('chessToSpeech expands piece, capture, pawn, castling, promotion, and checks', () => {
  assert.equal(chessToSpeech('Play Nf3!'), 'Play knight to f three!');
  assert.equal(chessToSpeech('Bxe5'), 'bishop takes e five');
  assert.equal(chessToSpeech('exd5'), 'e takes d five');
  assert.equal(chessToSpeech('O-O'), 'castles kingside');
  assert.equal(chessToSpeech('O-O-O+'), 'castles queenside, check');
  assert.equal(chessToSpeech('Qh5#'), 'queen to h five, checkmate');
  assert.equal(chessToSpeech('e8=Q'), 'e eight, promoting to queen');
});

test('chessToSpeech converts evals and mate scores', () => {
  assert.equal(
    chessToSpeech('Score is +1.5.'),
    'Score is about one and a half pawns better for White.',
  );
  assert.equal(chessToSpeech('Eval -0.3.'), 'Eval slightly better for Black.');
  assert.equal(chessToSpeech('That is #3.'), 'That is mate in three.');
});

test('chessToSpeech strips markdown, emojis, bullets, and URLs', () => {
  const input = '## Plan 🚀\n- Play **Nf3** https://pawnschess.app\n- Castle *O-O* 👀';
  const out = chessToSpeech(input);
  assert.equal(out.includes('*'), false);
  assert.equal(out.includes('http'), false);
  assert.equal(out.includes('🚀'), false);
  assert.equal(out.includes('knight to f three'), true);
  assert.equal(out.includes('castles kingside'), true);
});

test('splitSpeechChunks caps every chunk at <= 25 words', () => {
  const longReply =
    'Your knight jumped to the edge of the board where it does almost nothing, so swing Nf3 back toward the middle and prepare O-O right away.';
  const chunks = splitSpeechChunks(longReply, 25);
  assert.ok(chunks.length >= 2);
  for (const chunk of chunks) {
    assert.ok(chunk.split(/\s+/).length <= 25);
  }
});
