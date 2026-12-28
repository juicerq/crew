# /// script
# requires-python = ">=3.12,<3.14"
# dependencies = ["kokoro-onnx==0.7.0", "numpy==2.5.5", "onnxruntime==1.32.0", "soundfile==0.14.0"]
# ///
import hashlib
import json
import pathlib
import subprocess
import sys
import urllib.request
from concurrent.futures import ProcessPoolExecutor

import numpy as np
import soundfile as sf

CACHE = pathlib.Path.home() / ".cache/crew-pr-video"
RELEASE = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0"
MODELS = {
    "kokoro-v1.0.onnx": "7d5df8ecf7d4b1878015a32686053fd0eebe2bc377234608764cc0ef3636a6c5",
    "voices-v1.0.bin": "bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d",
}
LANGUAGES = {"a": "en-us", "b": "en-gb", "p": "pt-br"}
SAMPLE_RATE = 24_000
SILENCE = 0.004
WORKERS = 3
LEAD_IN = 0.35
PAUSE_IN_PART = 0.4
PAUSE_BETWEEN_PARTS = 0.75
PAUSE_AT_END = 1.4
CUT_BEFORE_SPEECH = 0.2


def fetch_models():
    for name, digest in MODELS.items():
        target = CACHE / name
        if target.exists():
            continue
        print(f"downloading {name}", file=sys.stderr)
        partial = target.with_suffix(".partial")
        urllib.request.urlretrieve(f"{RELEASE}/{name}", partial)
        with partial.open("rb") as file:
            found = hashlib.file_digest(file, "sha256").hexdigest()
        if found != digest:
            partial.unlink()
            sys.exit(f"{name} came with checksum {found}, expected {digest}")
        partial.rename(target)


def silence(seconds):
    return np.zeros(int(seconds * SAMPLE_RATE))


def speak(lines, voice):
    import onnxruntime
    from kokoro_onnx import Kokoro

    options = onnxruntime.SessionOptions()
    options.intra_op_num_threads = 4
    session = onnxruntime.InferenceSession(
        str(CACHE / "kokoro-v1.0.onnx"), options, providers=["CPUExecutionProvider"]
    )
    kokoro = Kokoro.from_session(session, str(CACHE / "voices-v1.0.bin"))
    for text, target in lines:
        audio, _ = kokoro.create(text, voice=voice, speed=1.0, lang=LANGUAGES[voice[0]])
        sf.write(target, np.trim_zeros(np.where(np.abs(audio) < SILENCE, 0, audio)), SAMPLE_RATE)


def main(script_path, target):
    script = json.loads(pathlib.Path(script_path).read_text())
    scenes, voice = script["scenes"], script["voice"]
    speech = CACHE / "speech"
    speech.mkdir(parents=True, exist_ok=True)
    fetch_models()

    lines = []
    for scene in scenes:
        text = scene.get("speech") or scene["caption"].replace("|", " ")
        lines.append((text, speech / f"{hashlib.sha256(f'{voice}\n{text}'.encode()).hexdigest()}.wav"))
    missing = [line for line in lines if not line[1].exists()]
    if missing:
        with ProcessPoolExecutor(WORKERS) as pool:
            for job in [pool.submit(speak, missing[i::WORKERS], voice) for i in range(WORKERS)]:
                job.result()

    track, timings, clock = [silence(LEAD_IN)], [], LEAD_IN
    for index, (scene, (_, file)) in enumerate(zip(scenes, lines)):
        audio, _ = sf.read(file)
        end = clock + len(audio) / SAMPLE_RATE
        following = scenes[index + 1] if index + 1 < len(scenes) else None
        if following is None:
            pause = PAUSE_AT_END
        elif following["part"] != scene["part"]:
            pause = PAUSE_BETWEEN_PARTS
        else:
            pause = PAUSE_IN_PART
        start = clock - CUT_BEFORE_SPEECH if index else 0
        timings.append({"start": start, "speechStart": clock, "speechEnd": end})
        track += [audio, silence(pause)]
        clock = end + pause

    raw = pathlib.Path(target).with_suffix(".raw.wav")
    sf.write(raw, np.concatenate(track), SAMPLE_RATE)
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", "loudnorm=I=-16:TP=-1.5", "-ar", "48000", target],
        check=True,
    )
    raw.unlink()
    print(json.dumps({"timings": timings, "total": clock}))


if __name__ == "__main__":
    main(*sys.argv[1:])
