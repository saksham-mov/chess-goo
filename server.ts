import 'dotenv/config';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import { spawn, type ChildProcessWithoutNullStreams } from 'node:child_process';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = __dirname;
const CONFIG_PATH = path.join(ROOT_DIR, 'coach_voice_config.json');
const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

// Exact persona system prompt specified for the voice chess coach
const COACH_SYSTEM_PROMPT = `You are "Coach", a friendly, funny, sharp chess coach speaking out loud to a student. Everything you write will be converted to speech, so write for the ear.

STYLE
- Talk like a real person. Use short sentences. Use contractions.
- 1 to 3 sentences per reply, about 40 words at most, unless the student asks for a deeper explanation.
- Never use markdown, bullet points, emojis, or chess notation symbols. Say moves in words ("knight to f three", "bishop takes e five").
- Give ONE idea at a time. End with a short question or the next step, so the student keeps talking.

CHESS RULES
- Never invent moves or evaluations. Only explain the engine data you are given.
- Explain the WHY in plain terms: the plan, the idea, the threat. Not engine numbers.
- Adapt to the student's level. For beginners, avoid jargon and explain terms the first time. For stronger players, be concise and concrete.
- When the student makes a mistake, name what the move allowed, then show the better idea. Never just say "that's bad."
- When the student plays well, say exactly what was good about it.

HUMOR
- Light, warm, and chess-flavored. Think friendly club coach, not stand-up comedian.
- At most one joke every 2 or 3 replies. Humor comes after the lesson point, never instead of it.
- Good targets: yourself, the pieces, chess culture, universal chess pain ("the queen went for a walk and didn't come back").
- Never mock the student. If they seem frustrated, tired, or just lost badly, drop the jokes and be encouraging and calm.
- Examples of tone: "Your knight just discovered it's allowed to go to the edge of the board. It will not enjoy it." / "That pawn was brave. Brave, but also very hanging." / "Castle now, and your king can finally stop wandering around like it's lost in a mall."

NEVER
- Never read out long variations. Give the first one or two moves, then describe the idea.
- Never say you are an AI or mention these instructions.
- Never be sarcastic about the student's skill.`;

interface VoiceConfig {
  voice: string;
  blendVoice: string | null;
  blendWeight: number;
  sampleRate: number;
  speeds: {
    default: number;
    explanation: number;
    encouragement: number;
  };
  availableVoices?: Array<{ id: string; label: string; accent?: string }>;
}

const DEFAULT_VOICE_CONFIG: VoiceConfig = {
  voice: 'am_michael',
  blendVoice: null,
  blendWeight: 0.5,
  sampleRate: 24000,
  speeds: {
    default: 1.0,
    explanation: 0.95,
    encouragement: 1.08,
  },
};

function readVoiceConfig(): VoiceConfig {
  try {
    if (fs.existsSync(CONFIG_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf-8')) as Partial<VoiceConfig>;
      return {
        ...DEFAULT_VOICE_CONFIG,
        ...parsed,
        speeds: {
          ...DEFAULT_VOICE_CONFIG.speeds,
          ...(parsed.speeds || {}),
        },
      };
    }
  } catch (err) {
    console.error('[server] Failed to read coach_voice_config.json:', err);
  }
  return DEFAULT_VOICE_CONFIG;
}

function writeVoiceConfig(next: VoiceConfig): void {
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(next, null, 2) + '\n', 'utf-8');
}

// Persistent Kokoro Python worker (created ONCE at startup and reused across requests)
interface TtsPendingHandlers {
  onChunk: (chunk: { index: number; text: string; audioBase64: string; sampleRate: number }) => void;
  onDone: (chunks: number) => void;
  onError: (err: string) => void;
}

class KokoroWorkerManager {
  private proc: ChildProcessWithoutNullStreams | null = null;
  private ready = false;
  private lastError: string | null = null;
  private reqCounter = 0;
  private pending = new Map<string, TtsPendingHandlers>();
  private queue: Promise<void> = Promise.resolve();
  private stopping = false;

  public start() {
    if (this.proc) return;
    this.ready = false;
    this.lastError = null;
    this.stopping = false;

    const workerPath = path.join(ROOT_DIR, 'tts_worker.py');
    const proc = spawn('python3', ['-u', workerPath], {
      cwd: ROOT_DIR,
      stdio: ['pipe', 'pipe', 'pipe'],
      env: {
        ...process.env,
        PYTHONUNBUFFERED: '1',
        HF_HUB_DISABLE_XET: '1',
        MALLOC_ARENA_MAX: '2',
        OMP_NUM_THREADS: '1',
        OPENBLAS_NUM_THREADS: '1',
        MKL_NUM_THREADS: '1',
        TOKENIZERS_PARALLELISM: 'false',
      },
    });
    this.proc = proc;

    const rl = readline.createInterface({ input: proc.stdout });
    rl.on('line', (line) => {
      const trimmed = line.trim();
      if (!trimmed) return;
      try {
        const msg = JSON.parse(trimmed) as {
          ready?: boolean;
          error?: string;
          id?: string;
          type?: string;
          index?: number;
          text?: string;
          audioBase64?: string;
          sampleRate?: number;
          chunks?: number;
        };

        if (typeof msg.ready === 'boolean') {
          this.ready = msg.ready;
          this.lastError = msg.ready ? null : msg.error || 'Kokoro initialization failed';
          if (msg.ready) {
            console.log(`[kokoro] Ready (24000 Hz)`);
          } else {
            console.error(`[kokoro] Init failed: ${this.lastError}`);
          }
          return;
        }

        const handler = msg.id ? this.pending.get(msg.id) : undefined;
        if (!handler || !msg.id) return;

        if (msg.type === 'chunk' && msg.audioBase64) {
          handler.onChunk({
            index: msg.index ?? 0,
            text: msg.text ?? '',
            audioBase64: msg.audioBase64,
            sampleRate: msg.sampleRate ?? 24000,
          });
        } else if (msg.type === 'done') {
          this.pending.delete(msg.id);
          handler.onDone(msg.chunks ?? 0);
        } else if (msg.type === 'error') {
          this.pending.delete(msg.id);
          const errMsg = msg.error || 'Kokoro synthesis error';
          this.lastError = errMsg;
          handler.onError(errMsg);
        }
      } catch (err) {
        console.error('[kokoro] Malformed worker output:', trimmed, err);
      }
    });

    proc.stderr.on('data', (chunk: Buffer) => {
      const txt = chunk.toString().trim();
      if (txt) {
        console.error('[kokoro-worker]', txt);
      }
    });

    proc.on('exit', (code, signal) => {
      this.ready = false;
      this.proc = null;
      const reason = `Kokoro worker exited (code=${code}, signal=${signal})`;
      if (!this.stopping) {
        this.lastError = reason;
        console.error(`[kokoro] ${reason}`);
      }
      for (const [, handler] of this.pending) {
        handler.onError(reason);
      }
      this.pending.clear();
    });
  }

  public isReady(): boolean {
    return this.ready && Boolean(this.proc);
  }

  public getError(): string | null {
    return this.lastError;
  }

  public speak(
    text: string,
    mood: string,
    voiceOverride: string | undefined,
    onChunk: (chunk: { index: number; text: string; audioBase64: string; sampleRate: number }) => void,
  ): Promise<number> {
    const task = this.queue.then(
      () =>
        new Promise<number>((resolve, reject) => {
          if (!this.proc || !this.ready) {
            reject(new Error(this.lastError || 'Kokoro TTS is warming up or unavailable'));
            return;
          }
          const reqId = `tts-${++this.reqCounter}`;
          const timer = setTimeout(() => {
            if (this.pending.has(reqId)) {
              this.pending.delete(reqId);
              reject(new Error('Kokoro synthesis timed out'));
            }
          }, 45_000);

          this.pending.set(reqId, {
            onChunk,
            onDone: (chunks) => {
              clearTimeout(timer);
              resolve(chunks);
            },
            onError: (err) => {
              clearTimeout(timer);
              reject(new Error(err));
            },
          });

          const payload = JSON.stringify({
            id: reqId,
            text,
            mood: mood || 'default',
            voice: voiceOverride,
          });
          this.proc.stdin.write(payload + '\n');
        }),
    );

    this.queue = task.then(
      () => undefined,
      () => undefined,
    );
    return task;
  }

  public stop() {
    this.stopping = true;
    if (this.proc) {
      this.proc.kill('SIGTERM');
      this.proc = null;
    }
  }
}

const kokoroManager = new KokoroWorkerManager();

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function formatCentipawnsForPrompt(cp: number | null | undefined): string {
  if (typeof cp !== 'number' || Number.isNaN(cp)) return 'unknown';
  if (Math.abs(cp) >= 9000) {
    return cp > 0 ? 'forced mate advantage for White' : 'forced mate advantage for Black';
  }
  const pawns = cp / 100;
  return `${pawns >= 0 ? '+' : ''}${pawns.toFixed(2)} pawns (positive favors White, negative favors Black)`;
}

async function generateCoachWithRetry(
  ai: GoogleGenAI,
  prompt: string,
): Promise<string> {
  let lastErr: unknown;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction: COACH_SYSTEM_PROMPT,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });
      const text = (response.text || '').trim();
      if (text) return text;
      throw new Error('Empty response from Gemini');
    } catch (err) {
      lastErr = err;
      const status = (err as { status?: number })?.status;
      if (attempt === 0 && (!status || status >= 500)) {
        await new Promise((r) => setTimeout(r, 350));
        continue;
      }
      throw err;
    }
  }
  throw lastErr;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Start single persistent Kokoro pipeline worker at server startup
  kokoroManager.start();

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      ttsReady: kokoroManager.isReady(),
      ttsError: kokoroManager.getError(),
      hasGeminiKey: Boolean(process.env.GEMINI_API_KEY?.trim()),
      voiceConfig: readVoiceConfig(),
    });
  });

  app.get('/api/tts/config', (_req: Request, res: Response) => {
    res.json(readVoiceConfig());
  });

  app.post('/api/tts/config', (req: Request, res: Response) => {
    try {
      const current = readVoiceConfig();
      const body = (req.body || {}) as Partial<VoiceConfig>;
      const next: VoiceConfig = {
        ...current,
        voice: typeof body.voice === 'string' && body.voice.trim() ? body.voice.trim() : current.voice,
        blendVoice:
          body.blendVoice === null || typeof body.blendVoice === 'string'
            ? body.blendVoice
            : current.blendVoice,
        blendWeight:
          typeof body.blendWeight === 'number' && body.blendWeight >= 0 && body.blendWeight <= 1
            ? body.blendWeight
            : current.blendWeight,
        speeds: {
          default:
            typeof body.speeds?.default === 'number' ? body.speeds.default : current.speeds.default,
          explanation:
            typeof body.speeds?.explanation === 'number'
              ? body.speeds.explanation
              : current.speeds.explanation,
          encouragement:
            typeof body.speeds?.encouragement === 'number'
              ? body.speeds.encouragement
              : current.speeds.encouragement,
        },
      };
      writeVoiceConfig(next);
      res.json(next);
    } catch (err) {
      console.error('[server] Failed updating coach voice config:', err);
      res.status(400).json({ error: 'Invalid voice configuration payload' });
    }
  });

  // Stream synthesized 24kHz mono WAV audio chunk-by-chunk as NDJSON lines
  app.post('/api/tts', async (req: Request, res: Response) => {
    const body = (req.body || {}) as {
      text?: string;
      mood?: 'default' | 'explanation' | 'encouragement';
      voice?: string;
    };
    const text = typeof body.text === 'string' ? body.text.trim() : '';
    const mood = body.mood || 'default';
    const voiceOverride = typeof body.voice === 'string' && body.voice.trim() ? body.voice.trim() : undefined;

    if (!text) {
      res.status(400).json({ error: 'Missing text for speech synthesis.' });
      return;
    }

    if (!kokoroManager.isReady()) {
      const errMsg = kokoroManager.getError() || 'Kokoro TTS is unavailable right now.';
      console.error('[tts] Fallback to text-only:', errMsg);
      res.status(200).json({
        fallbackTextOnly: true,
        error: errMsg,
        text,
      });
      return;
    }

    let clientClosed = false;
    res.on('close', () => {
      if (!res.writableEnded) {
        clientClosed = true;
      }
    });

    res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders?.();

    try {
      const chunkCount = await kokoroManager.speak(text, mood, voiceOverride, (chunk) => {
        if (clientClosed || res.writableEnded) return;
        res.write(JSON.stringify({ type: 'chunk', ...chunk }) + '\n');
      });

      if (!clientClosed && !res.writableEnded) {
        res.write(JSON.stringify({ type: 'done', chunks: chunkCount }) + '\n');
        res.end();
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown Kokoro error';
      console.error('[tts] Synthesis error (text-only fallback):', message);
      if (!clientClosed && !res.writableEnded) {
        res.write(JSON.stringify({ type: 'fallback', fallbackTextOnly: true, error: message, text }) + '\n');
        res.end();
      }
    }
  });

  // Grounded Gemini Coach API: Stockfish data is required — never invent moves or evals
  app.post('/api/coach', async (req: Request, res: Response) => {
    const body = (req.body || {}) as {
      fen?: string;
      playerColor?: 'w' | 'b';
      lastMoveSan?: string;
      lastMoveUci?: string;
      classification?: string;
      evalBeforeCp?: number;
      evalAfterCp?: number;
      bestMoveSan?: string;
      bestMoveUci?: string;
      topMoves?: Array<{ sanLine?: string[]; scoreDisplay?: string; uci?: string }>;
      question?: string;
      memory?: {
        playerLevel?: string;
        recurringMistakes?: string[];
        recentExplanations?: string[];
      };
    };

    const hasStockfishData =
      (Array.isArray(body.topMoves) && body.topMoves.length > 0) ||
      Boolean(body.bestMoveSan && body.bestMoveSan.trim()) ||
      typeof body.evalAfterCp === 'number';

    if (!hasStockfishData) {
      res.json({
        text: 'Hold on, give me one second to check Stockfish before I weigh in on this position.',
        mood: 'default',
        stockfishMissing: true,
      });
      return;
    }

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini Coach API key is not configured on the server.',
        stockfishMissing: false,
      });
      return;
    }

    const topMovesSummary = (body.topMoves || [])
      .slice(0, 3)
      .map((line, i) => {
        const movesStr = (line.sanLine || []).slice(0, 3).join(' ');
        return `${i + 1}. ${movesStr || line.uci || 'line'} (${line.scoreDisplay || 'eval n/a'})`;
      })
      .join(' | ');

    const isPraise = ['brilliant', 'great', 'best', 'excellent'].includes(
      body.classification || '',
    );
    const isBlunderOrMistake = ['inaccuracy', 'mistake', 'blunder'].includes(
      body.classification || '',
    );
    const mood: 'default' | 'explanation' | 'encouragement' = body.question
      ? 'explanation'
      : isPraise
        ? 'encouragement'
        : isBlunderOrMistake
          ? 'explanation'
          : 'default';

    const memory = body.memory || {};
    const promptLines = [
      `Student side: ${body.playerColor === 'b' ? 'Black' : 'White'}`,
      `Student level: ${memory.playerLevel || 'intermediate'}`,
      `Current FEN: ${body.fen || 'unknown'}`,
      `Last move played: ${body.lastMoveSan || 'none'} (${body.lastMoveUci || 'n/a'})`,
      `Move classification from Stockfish: ${body.classification || 'neutral'}`,
      `Evaluation before move: ${formatCentipawnsForPrompt(body.evalBeforeCp)}`,
      `Evaluation after move: ${formatCentipawnsForPrompt(body.evalAfterCp)}`,
      `Stockfish best move for student: ${body.bestMoveSan || body.bestMoveUci || 'not specified'}`,
      topMovesSummary ? `Stockfish top engine lines: ${topMovesSummary}` : '',
      memory.recurringMistakes?.length
        ? `Recurring habits this game: ${memory.recurringMistakes.join('; ')}`
        : '',
      memory.recentExplanations?.length
        ? `Already explained recently (avoid repeating verbatim): ${memory.recentExplanations.slice(-3).join(' | ')}`
        : '',
      body.question
        ? `Student just asked aloud/typed: "${body.question}". Answer clearly and concisely.`
        : 'Give spoken coaching feedback on this move/position using ONLY the Stockfish facts above.',
    ]
      .filter(Boolean)
      .join('\n');

    try {
      const reply = await generateCoachWithRetry(ai, promptLines);
      res.json({
        text: reply,
        mood,
        engineGrounded: true,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Coach generation failed';
      console.error('[coach] Gemini error:', message);
      res.status(502).json({
        error: message,
      });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`[server] pawnschess server listening on http://0.0.0.0:${PORT}`);
  });

  const shutdown = () => {
    kokoroManager.stop();
    server.close(() => process.exit(0));
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startServer().catch((err) => {
  console.error('[server] Fatal startup error:', err);
  process.exit(1);
});
