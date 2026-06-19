#!/usr/bin/env python3
"""
Persistent local Whisper transcription worker.

Why a long-lived worker instead of spawning Python per request?
The `turbo` model is ~1.5 GB. Loading it (and importing torch) takes several
seconds, so doing that on every request would make the API painfully slow.
Instead, Node spawns this process once, we load the model a single time, and
then we transcribe on demand. The model stays "hot" in memory between requests.

Protocol (newline-delimited JSON over stdio):
  - stderr  : human-readable logs + model download progress (ignored by Node)
  - stdout  : ONLY protocol messages, one JSON object per line:
      * on startup, once the model is loaded:   {"ready": true}
      * for each request Node sends on stdin:    {"id": "<id>", "path": "<file>"}
        we reply with either:
          {"id": "<id>", "text": "<transcription>"}
          {"id": "<id>", "error": "<message>"}

Config via environment variables:
  WHISPER_MODEL     model size (default "turbo")
  WHISPER_LANGUAGE  source language (default "es" — all input audio is Spanish)
"""

import json
import os
import sys


def log(*args: object) -> None:
    """Diagnostics go to stderr so stdout stays a clean JSON protocol channel."""
    print(*args, file=sys.stderr, flush=True)


def send(obj: dict) -> None:
    """Emit one protocol message to Node as a single JSON line on stdout."""
    sys.stdout.write(json.dumps(obj) + "\n")
    sys.stdout.flush()


def main() -> None:
    model_name = os.environ.get("WHISPER_MODEL", "turbo")
    language = os.environ.get("WHISPER_LANGUAGE", "es")

    log(f"[whisper] loading model '{model_name}' (first run downloads ~1.5GB)…")

    # Imported lazily so import/load errors are reported on stdout as a failure
    # to become ready, rather than crashing before the protocol starts.
    try:
        import whisper
    except Exception as exc:  # pragma: no cover - import failure path
        send({"ready": False, "error": f"failed to import whisper: {exc}"})
        return

    try:
        model = whisper.load_model(model_name)
    except Exception as exc:
        send({"ready": False, "error": f"failed to load model: {exc}"})
        return

    log("[whisper] model loaded, ready for requests")
    send({"ready": True})

    # Main request loop. Blocks on stdin; Node sends one request per line and
    # waits for the matching reply, so requests are processed sequentially
    # (Whisper holds a single model instance and is not concurrency-safe).
    for line in sys.stdin:
        line = line.strip()
        if not line:
            continue

        try:
            req = json.loads(line)
            req_id = req["id"]
            path = req["path"]
        except (ValueError, KeyError) as exc:
            send({"id": None, "error": f"bad request: {exc}"})
            continue

        try:
            # language is fixed to Spanish; task="transcribe" means speech->text
            # in the SAME language (no translation here — Claude handles that).
            # fp16=False avoids a noisy warning and is correct for CPU inference.
            result = model.transcribe(
                path,
                language=language,
                task="transcribe",
                fp16=False,
            )
            text = (result.get("text") or "").strip()
            send({"id": req_id, "text": text})
        except Exception as exc:
            send({"id": req_id, "error": str(exc)})


if __name__ == "__main__":
    main()
