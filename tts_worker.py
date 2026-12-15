"""Persistent Kokoro TTS worker spawned once at Express server startup.

Protocol (JSON lines over stdin/stdout):
- Request:  {"id": "req-1", "text": "...", "mood": "default"|"explanation"|"encouragement", "voice": "optional_override"}
- Response: {"id": "req-1", "type": "chunk", "index": 0, "text": "...", "audioBase64": "...", "sampleRate": 24000}
            ... (streamed chunk by chunk as each <=25-word chunk completes)
            {"id": "req-1", "type": "done", "chunks": 2}
            or {"id": "req-1", "type": "error", "error": "..."}
"""

from __future__ import annotations

import base64
import gc
import io
import json
import os
import sys
import traceback
from pathlib import Path
from typing import Any

# Prevent HF Xet multithreaded downloads and multi-arena memory bloat in gVisor
os.environ.setdefault("HF_HUB_DISABLE_XET", "1")
os.environ.setdefault("MALLOC_ARENA_MAX", "2")
os.environ.setdefault("OMP_NUM_THREADS", "1")
os.environ.setdefault("OPENBLAS_NUM_THREADS", "1")
os.environ.setdefault("MKL_NUM_THREADS", "1")
os.environ.setdefault("TOKENIZERS_PARALLELISM", "false")

import numpy as np
import soundfile as sf
import torch
from kokoro import KPipeline

from chess_speech import split_speech_chunks

torch.set_num_threads(1)
try:
    torch.set_num_interop_threads(1)
except RuntimeError:
    pass

CONFIG_PATH = Path(__file__).resolve().parent / "coach_voice_config.json"
DEFAULT_CONFIG = {
    "voice": "am_michael",
    "blendVoice": None,
    "blendWeight": 0.5,
    "sampleRate": 24000,
    "speeds": {
        "default": 1.0,
        "explanation": 0.95,
        "encouragement": 1.08,
    },
}

_PIPELINE: KPipeline | None = None
_VOICE_CACHE: dict[str, torch.Tensor] = {}


def load_config() -> dict[str, Any]:
    try:
        if CONFIG_PATH.exists():
            data = json.loads(CONFIG_PATH.read_text(encoding="utf-8"))
            if isinstance(data, dict):
                merged = {**DEFAULT_CONFIG, **data}
                merged["speeds"] = {
                    **DEFAULT_CONFIG["speeds"],
                    **(data.get("speeds") or {}),
                }
                return merged
    except Exception as exc:
        print(f"[kokoro-worker] Failed to read config, using defaults: {exc}", file=sys.stderr, flush=True)
    return dict(DEFAULT_CONFIG)


def get_pipeline() -> KPipeline:
    global _PIPELINE
    if _PIPELINE is None:
        _PIPELINE = KPipeline(lang_code="a", repo_id="hexgrad/Kokoro-82M")
    return _PIPELINE


def resolve_voice_arg(pipeline: KPipeline, config: dict[str, Any], voice_override: str | None) -> Any:
    voice_spec = (voice_override or config.get("voice") or "am_michael").strip()

    if voice_spec.startswith("blend:") and "+" in voice_spec:
        pair = voice_spec[len("blend:") :].split("+", 1)
        v1_id = pair[0].strip() or "am_michael"
        v2_id = pair[1].strip() or "am_fenrir"
        cache_key = f"blend:{v1_id}+{v2_id}:{config.get('blendWeight', 0.5)}"
        if cache_key not in _VOICE_CACHE:
            t1 = pipeline.load_voice(v1_id)
            t2 = pipeline.load_voice(v2_id)
            w = float(config.get("blendWeight", 0.5))
            _VOICE_CACHE[cache_key] = (t1 * (1.0 - w)) + (t2 * w)
        return _VOICE_CACHE[cache_key]

    blend_voice = config.get("blendVoice")
    if blend_voice and not voice_override:
        cache_key = f"blend:{voice_spec}+{blend_voice}:{config.get('blendWeight', 0.5)}"
        if cache_key not in _VOICE_CACHE:
            t1 = pipeline.load_voice(voice_spec)
            t2 = pipeline.load_voice(str(blend_voice))
            w = float(config.get("blendWeight", 0.5))
            _VOICE_CACHE[cache_key] = (t1 * (1.0 - w)) + (t2 * w)
        return _VOICE_CACHE[cache_key]

    if voice_spec not in _VOICE_CACHE:
        _VOICE_CACHE[voice_spec] = pipeline.load_voice(voice_spec)
    return _VOICE_CACHE[voice_spec]


def speak(text: str, mood: str = "default", voice_override: str | None = None):
    """Generator yielding (chunk_index, spoken_chunk_text, wav_bytes, sample_rate) per chunk."""
    config = load_config()
    sample_rate = int(config.get("sampleRate") or 24000)
    speeds = config.get("speeds") or DEFAULT_CONFIG["speeds"]
    speed = float(speeds.get(mood) or speeds.get("default") or 1.0)

    chunks = split_speech_chunks(text, max_words=25)
    if not chunks:
        return

    pipeline = get_pipeline()
    voice_arg = resolve_voice_arg(pipeline, config, voice_override)

    with torch.no_grad():
        for idx, chunk in enumerate(chunks):
            audio_segments: list[np.ndarray] = []
            for _, _, audio in pipeline(chunk, voice=voice_arg, speed=speed):
                arr = (
                    audio.detach().cpu().numpy()
                    if hasattr(audio, "detach")
                    else np.asarray(audio, dtype=np.float32)
                )
                audio_segments.append(arr.astype(np.float32))

            if not audio_segments:
                continue

            combined = (
                np.concatenate(audio_segments)
                if len(audio_segments) > 1
                else audio_segments[0]
            )
            buf = io.BytesIO()
            sf.write(buf, combined, sample_rate, format="WAV", subtype="PCM_16")
            yield idx, chunk, buf.getvalue(), sample_rate


def emit(obj: dict[str, Any]) -> None:
    sys.stdout.write(json.dumps(obj) + "\n")
    sys.stdout.flush()


def main() -> None:
    try:
        config = load_config()
        pipeline = get_pipeline()
        # Warm up the configured default voice once at startup
        resolve_voice_arg(pipeline, config, None)
        emit(
            {
                "ready": True,
                "sampleRate": int(config.get("sampleRate") or 24000),
                "voice": config.get("voice") or "am_michael",
            }
        )
    except Exception as exc:
        print(f"[kokoro-worker] Startup failed: {exc}", file=sys.stderr, flush=True)
        traceback.print_exc(file=sys.stderr)
        emit({"ready": False, "error": str(exc)})
        sys.exit(1)

    # IMPORTANT: always use readline() on stdin pipes to avoid Python's 8KB block-iteration buffer!
    while True:
        raw_line = sys.stdin.readline()
        if not raw_line:
            break
        line = raw_line.strip()
        if not line:
            continue

        req_id = "unknown"
        try:
            payload = json.loads(line)
            req_id = str(payload.get("id") or "unknown")
            text = str(payload.get("text") or "")
            mood = str(payload.get("mood") or "default")
            voice_override = payload.get("voice")
            if voice_override is not None:
                voice_override = str(voice_override)

            emitted_chunks = 0
            for idx, spoken_chunk, wav_bytes, sr in speak(text, mood=mood, voice_override=voice_override):
                emit(
                    {
                        "id": req_id,
                        "type": "chunk",
                        "index": idx,
                        "text": spoken_chunk,
                        "audioBase64": base64.b64encode(wav_bytes).decode("ascii"),
                        "sampleRate": sr,
                    }
                )
                emitted_chunks += 1

            emit({"id": req_id, "type": "done", "chunks": emitted_chunks})
            gc.collect()
        except Exception as exc:
            print(f"[kokoro-worker] Error synthesizing request {req_id}: {exc}", file=sys.stderr, flush=True)
            traceback.print_exc(file=sys.stderr)
            emit({"id": req_id, "type": "error", "error": str(exc)})


if __name__ == "__main__":
    main()
