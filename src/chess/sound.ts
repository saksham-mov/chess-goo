import { chessToSpeech } from './speechNormalizer';
import { buildChessSoundSamples, type ChessSoundKind } from './woodSamples';
import type { MoveClassification } from './types';

export type CoachMood = 'default' | 'explanation' | 'encouragement';

class ChessSoundEngine {
  private ctx: AudioContext | null = null;
  private bufferCache = new Map<string, AudioBuffer>();
  private muted = false;

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (muted) {
      coachVoice.cancel();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private getWoodBuffer(ctx: AudioContext, kind: ChessSoundKind): AudioBuffer {
    const cacheKey = `${kind}:${ctx.sampleRate}`;
    const existing = this.bufferCache.get(cacheKey);
    if (existing) return existing;

    const samples = buildChessSoundSamples(kind, ctx.sampleRate);
    const buffer = ctx.createBuffer(1, samples.length, ctx.sampleRate);
    buffer.copyToChannel(new Float32Array(samples), 0);
    this.bufferCache.set(cacheKey, buffer);
    return buffer;
  }

  private playBuffer(kind: ChessSoundKind) {
    const ctx = this.getContext();
    if (!ctx) return;
    const src = ctx.createBufferSource();
    src.buffer = this.getWoodBuffer(ctx, kind);
    src.connect(ctx.destination);
    src.start(ctx.currentTime);
  }

  public playMove() {
    this.playBuffer('move');
  }

  public playCapture() {
    this.playBuffer('capture');
  }

  public playCheck() {
    this.playBuffer('check');
  }

  public playCoachFeedback(_classification: MoveClassification) {
    // Keep move review quiet — move badges and spoken Coach voice carry feedback without musical distractions.
  }

  public playGameOver() {
    this.playBuffer('gameover');
  }
}

interface TtsStreamEvent {
  type?: 'chunk' | 'done' | 'fallback' | 'error';
  index?: number;
  text?: string;
  audioBase64?: string;
  sampleRate?: number;
  fallbackTextOnly?: boolean;
  error?: string;
}

class CoachVoiceEngine {
  private ctx: AudioContext | null = null;
  private abortController: AbortController | null = null;
  private activeSources = new Set<AudioBufferSourceNode>();
  private activeElements = new Set<HTMLAudioElement>();
  private nextStartTime = 0;
  private playbackGeneration = 0;
  private lastSpoken: { text: string; mood: CoachMood; voice?: string } | null = null;
  private speaking = false;
  private listeners = new Set<(speaking: boolean, notice: string | null) => void>();

  public isSupported(): boolean {
    return typeof window !== 'undefined';
  }

  public isSpeaking(): boolean {
    return this.speaking;
  }

  public getLastSpokenText(): string | null {
    return this.lastSpoken?.text ?? null;
  }

  public subscribe(listener: (speaking: boolean, notice: string | null) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify(notice: string | null = null) {
    for (const listener of this.listeners) {
      listener(this.speaking, notice);
    }
  }

  private ensureAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx({ sampleRate: 24000 });
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public cancel() {
    this.playbackGeneration += 1;
    if (this.abortController) {
      this.abortController.abort();
      this.abortController = null;
    }
    for (const src of this.activeSources) {
      try {
        src.stop();
        src.disconnect();
      } catch {
        // Ignore already-stopped nodes
      }
    }
    this.activeSources.clear();

    for (const el of this.activeElements) {
      try {
        el.pause();
        el.src = '';
      } catch {
        // Ignore element teardown errors
      }
    }
    this.activeElements.clear();
    this.nextStartTime = 0;

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore synthesis cancel issues
      }
    }

    if (this.speaking) {
      this.speaking = false;
      this.notify(null);
    }
  }

  private base64ToArrayBuffer(b64: string): ArrayBuffer {
    const bin = atob(b64);
    const len = bin.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i += 1) {
      bytes[i] = bin.charCodeAt(i);
    }
    return bytes.buffer;
  }

  private async enqueueWavChunk(audioBase64: string, generation: number): Promise<void> {
    if (generation !== this.playbackGeneration) return;
    const ctx = this.ensureAudioContext();
    if (!ctx) {
      await this.playElementFallback(audioBase64, generation);
      return;
    }

    try {
      const bufferCopy = this.base64ToArrayBuffer(audioBase64);
      const audioBuffer = await ctx.decodeAudioData(bufferCopy);
      if (generation !== this.playbackGeneration) return;

      const src = ctx.createBufferSource();
      src.buffer = audioBuffer;
      src.connect(ctx.destination);

      const startAt = Math.max(ctx.currentTime + 0.015, this.nextStartTime);
      this.nextStartTime = startAt + audioBuffer.duration;
      this.activeSources.add(src);
      this.speaking = true;
      this.notify(null);

      src.onended = () => {
        this.activeSources.delete(src);
        if (generation === this.playbackGeneration && this.activeSources.size === 0) {
          this.speaking = false;
          this.notify(null);
        }
      };

      src.start(startAt);
    } catch {
      await this.playElementFallback(audioBase64, generation);
    }
  }

  private playElementFallback(audioBase64: string, generation: number): Promise<void> {
    if (generation !== this.playbackGeneration || typeof Audio === 'undefined') {
      return Promise.resolve();
    }
    return new Promise((resolve) => {
      const audio = new Audio(`data:audio/wav;base64,${audioBase64}`);
      this.activeElements.add(audio);
      this.speaking = true;
      this.notify(null);

      const cleanup = () => {
        this.activeElements.delete(audio);
        if (generation === this.playbackGeneration && this.activeElements.size === 0) {
          this.speaking = false;
          this.notify(null);
        }
        resolve();
      };

      audio.onended = cleanup;
      audio.onerror = cleanup;
      audio.play().catch(cleanup);
    });
  }

  public repeatLast(enabled = true, muted = false) {
    if (!this.lastSpoken) return;
    void this.speak(
      this.lastSpoken.text,
      enabled,
      muted,
      this.lastSpoken.mood,
      this.lastSpoken.voice,
    );
  }

  private hasLoggedFallback = false;

  private notifyFallback(msg: string) {
    if (!this.hasLoggedFallback) {
      this.hasLoggedFallback = true;
      console.info('[coachVoice]', msg);
    }
    this.notify(msg);
  }

  public async speak(
    text: string,
    enabled: boolean,
    muted: boolean,
    mood: CoachMood = 'default',
    voice?: string,
  ): Promise<void> {
    const clean = text.trim();
    if (!clean) return;

    this.lastSpoken = { text: clean, mood, voice };
    if (!enabled || muted || typeof window === 'undefined') return;

    // Immediate interruption of any prior playback
    this.cancel();
    const generation = this.playbackGeneration;
    const controller = new AbortController();
    this.abortController = controller;

    const spokenText = chessToSpeech(clean);
    if (!spokenText) return;

    try {
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: spokenText, mood, voice }),
        signal: controller.signal,
      });

      if (!response.ok) {
        this.notifyFallback(`Coach voice unavailable (${response.status}); showing Coach text only.`);
        return;
      }

      const contentType = response.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = (await response.json()) as TtsStreamEvent;
        if (data.fallbackTextOnly) {
          this.notifyFallback(
            data.error || 'Coach voice unavailable; showing Coach text only.',
          );
        }
        return;
      }

      if (!response.body) return;
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        if (generation !== this.playbackGeneration) {
          reader.cancel().catch(() => {});
          break;
        }

        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        let newlineIdx = buffer.indexOf('\n');
        while (newlineIdx !== -1) {
          const line = buffer.slice(0, newlineIdx).trim();
          buffer = buffer.slice(newlineIdx + 1);
          if (line) {
            try {
              const evt = JSON.parse(line) as TtsStreamEvent;
              if (evt.type === 'chunk' && evt.audioBase64) {
                await this.enqueueWavChunk(evt.audioBase64, generation);
              } else if (evt.type === 'fallback' || evt.type === 'error') {
                const msg = evt.error || 'Coach voice fallback triggered; text shown.';
                console.warn('[coachVoice]', msg);
                this.notify(msg);
              }
            } catch {
              // Ignore malformed partial line
            }
          }
          newlineIdx = buffer.indexOf('\n');
        }
      }
    } catch (err) {
      if ((err as { name?: string })?.name === 'AbortError') {
        return;
      }
      console.error('[coachVoice] Text-only fallback after TTS error:', err);
      this.speaking = false;
      this.notify('Voice audio unavailable; showing Coach text only.');
    } finally {
      if (this.abortController === controller) {
        this.abortController = null;
      }
    }
  }
}

export const soundEngine = new ChessSoundEngine();
export const coachVoice = new CoachVoiceEngine();
