"""Generate WAV test samples across 6 male Kokoro voices plus an optional blended voice."""

from __future__ import annotations

import gc
import os

# Keep Hugging Face downloads and CPU threading bounded inside 4 GiB containers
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

from chess_speech import chess_to_speech

torch.set_num_threads(1)
try:
    torch.set_num_interop_threads(1)
except RuntimeError:
    pass

VOICES = [
    "am_michael",
    "am_fenrir",
    "am_puck",
    "am_adam",
    "bm_george",
    "bm_fable",
]

COACHING_LINES = [
    "Good eye! Nf3 develops your knight toward the center and gets you ready for O-O.",
    "Careful there, Bxe5+ wins a pawn with check. Let's look at why that square was undefended.",
    "Your queen went for a walk and didn't come back. Simple development beats sneaky traps every time.",
]

OUTPUT_DIR = "voice_samples"
SAMPLE_RATE = 24000


def render_lines(pipeline: KPipeline, voice_arg, speed: float = 1.0) -> np.ndarray:
    chunks: list[np.ndarray] = []
    silence = np.zeros(int(SAMPLE_RATE * 0.25), dtype=np.float32)
    with torch.no_grad():
        for line in COACHING_LINES:
            spoken = chess_to_speech(line)
            for _, _, audio in pipeline(spoken, voice=voice_arg, speed=speed):
                arr = (
                    audio.detach().cpu().numpy()
                    if hasattr(audio, "detach")
                    else np.asarray(audio, dtype=np.float32)
                )
                chunks.append(arr.astype(np.float32))
            chunks.append(silence)
    return np.concatenate(chunks)


def main() -> None:
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    print("Initializing Kokoro KPipeline(lang_code='a') once...", flush=True)
    pipeline = KPipeline(lang_code="a", repo_id="hexgrad/Kokoro-82M")

    for voice_id in VOICES:
        print(f"Rendering {voice_id}...", flush=True)
        wav_data = render_lines(pipeline, voice_id, speed=1.0)
        out_path = os.path.join(OUTPUT_DIR, f"{voice_id}.wav")
        sf.write(out_path, wav_data, SAMPLE_RATE, subtype="PCM_16")
        print(f"  Saved {out_path} ({len(wav_data) / SAMPLE_RATE:.2f}s)", flush=True)
        gc.collect()

    # Blend am_michael + am_fenrir voice tensors (50/50 average)
    print("Rendering blended voice (am_michael + am_fenrir)...", flush=True)
    v_michael = pipeline.load_voice("am_michael")
    v_fenrir = pipeline.load_voice("am_fenrir")
    blended_tensor = (v_michael + v_fenrir) / 2.0
    blended_wav = render_lines(pipeline, blended_tensor, speed=1.0)
    blend_path = os.path.join(OUTPUT_DIR, "blend_michael_fenrir.wav")
    sf.write(blend_path, blended_wav, SAMPLE_RATE, subtype="PCM_16")
    print(f"  Saved {blend_path} ({len(blended_wav) / SAMPLE_RATE:.2f}s)", flush=True)
    gc.collect()

    assert isinstance(blended_tensor, torch.Tensor)
    print("Done! All 7 WAV samples generated in voice_samples/.")


if __name__ == "__main__":
    main()
