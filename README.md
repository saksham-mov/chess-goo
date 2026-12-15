# pawnschess — Voice Coach & Chess Platform

A full-stack chess web app featuring local **Kokoro-82M** neural voice coaching, **Stockfish** move evaluation and post-game review, live friend multiplayer, and a grounded **Gemini Coach** persona.

## Prerequisites & Setup

1. **System packages** (required for Kokoro phonemization and audio output):
   ```bash
   sudo apt-get update && sudo apt-get install -y espeak-ng libsndfile1
   ```
2. **Python TTS & Chess Validation dependencies**:
   ```bash
   pip install kokoro soundfile python-chess
   python3 -m spacy download en_core_web_sm
   ```
3. **Node dependencies & Server startup**:
   ```bash
   npm install
   npm run dev
   ```
   The Express + Vite server runs on `http://localhost:3000` and spawns `tts_worker.py` **once** at startup so the `KPipeline(lang_code='a')` model stays warm in memory across requests.
   For production:
   ```bash
   npm run build
   NODE_ENV=production npm start
   ```

## Changing the Coach Voice & Speed

Everything is controlled from a single configuration file: **`coach_voice_config.json`** (and can also be switched live from the **Coach Voice** dropdown inside Play Coach mode):

```json
{
  "voice": "am_michael",
  "blendVoice": null,
  "blendWeight": 0.5,
  "sampleRate": 24000,
  "speeds": {
    "default": 1.0,
    "explanation": 0.95,
    "encouragement": 1.08
  }
}
```

- **Available male voices**: `am_michael` (default), `am_fenrir`, `am_puck`, `am_adam`, `bm_george`, `bm_fable`, or `blend:am_michael+am_fenrir` (blends two voice tensors by averaging them).
- **Speeds**: `1.0` default, `0.95` for explanations/Q&A, `1.08` for quick praise/encouragement.

## Voice Comparison Script & Tests

- **Compare all 6 voices + blended voice (`voice_samples/*.wav`)**:
  ```bash
  python3 voice_test.py
  ```
- **Python normalizer & spoken-move safety unit tests**:
  ```bash
  python3 -m unittest test_chess_speech.py -v
  ```
- **TypeScript chess engine, review, normalizer & voice-move parser tests**:
  ```bash
  npx tsx --test src/chess/engine.test.ts src/chess/review.test.ts src/chess/speechNormalizer.test.ts src/chess/voiceMoveParser.test.ts
  ```

## Troubleshooting

- **`espeak-ng` not found / phonemizer error**: Verify `which espeak-ng` succeeds and `espeak-ng "hello"` exits cleanly. Reinstall with `sudo apt-get install -y espeak-ng libsndfile1`.
- **`en_core_web_sm` missing**: Kokoro uses `spacy` (`misaki`) and may fail to download models in locked environments; run `python3 -m spacy download en_core_web_sm`.
- **Browser audio blocked / silent**: Click anywhere on the chessboard or click **Repeat that** so the browser unlocks Web Audio (`AudioContext.resume()`). Check that **Voice On** (and the main **Mute Sound** button) are unmuted.
- **High memory usage or Hugging Face download stalls**: Both `tts_worker.py` and `voice_test.py` disable `hf_xet` (`HF_HUB_DISABLE_XET=1`) and pin single-thread BLAS/Torch execution (`OMP_NUM_THREADS=1`, `MALLOC_ARENA_MAX=2`) for predictable memory consumption.
- **Text-only fallback**: If Kokoro fails or hasn't finished warming up yet, `/api/tts` returns a fallback payload and Coach keeps running cleanly in text-only mode without crashing.
