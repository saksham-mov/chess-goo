import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { validateSpokenChessMove } from './voiceMoveParser';

test('accepts unambiguous legal spoken moves', () => {
  const start = new Chess().fen();
  const res = validateSpokenChessMove(start, 'knight to f three');
  assert.equal(res.status, 'legal');
  if (res.status === 'legal') {
    assert.equal(res.san, 'Nf3');
    assert.equal(res.uci, 'g1f3');
  }

  const pawnRes = validateSpokenChessMove(start, 'e4');
  assert.equal(pawnRes.status, 'legal');
  if (pawnRes.status === 'legal') {
    assert.equal(pawnRes.san, 'e4');
  }
});

test('never guesses ambiguous moves and asks a clarifying question', () => {
  // Position where both knights (b1 and f3) can move to d2
  const fen = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPP2PPP/RNBQKB1R w KQkq - 0 3';
  const res = validateSpokenChessMove(fen, 'knight to d2');
  assert.equal(res.status, 'ambiguous');
  if (res.status === 'ambiguous') {
    assert.ok(res.clarification.toLowerCase().includes('did you mean'));
  }
});

test('rejects illegal spoken moves and asks for clarification', () => {
  const start = new Chess().fen();
  const res = validateSpokenChessMove(start, 'queen to h five');
  assert.equal(res.status, 'illegal');
  if (res.status === 'illegal') {
    assert.ok(res.clarification.toLowerCase().includes("isn't legal"));
  }
});

test('routes spoken questions instead of applying a move', () => {
  const start = new Chess().fen();
  const res = validateSpokenChessMove(start, 'Why was e4 strong here?');
  assert.equal(res.status, 'question');
});
