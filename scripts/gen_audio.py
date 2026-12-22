"""Record every phrase in .audio-cache/texts.json with free neural voices (edge-tts).

Writes public/audio/<lang>/<id>.mp3 and public/audio/<lang>.json (key -> id).
Re-running only records clips that are missing, and drops clips no longer used.

Setup:  pip install edge-tts
Run:    npx --yes tsx scripts/dump-speech.ts && python scripts/gen_audio.py
"""

import asyncio
import json
import sys
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parent.parent
TEXTS = ROOT / ".audio-cache" / "texts.json"
OUT = ROOT / "public" / "audio"
CONCURRENCY = 6
RETRIES = 4


async def record(item: dict, path: Path, sem: asyncio.Semaphore) -> str | None:
    async with sem:
        for attempt in range(1, RETRIES + 1):
            try:
                tmp = path.with_suffix(".part")
                await edge_tts.Communicate(item["text"], item["voice"]).save(str(tmp))
                if tmp.stat().st_size < 500:
                    raise RuntimeError("empty audio")
                tmp.replace(path)
                return None
            except Exception as e:  # network hiccups: back off and retry
                if attempt == RETRIES:
                    return f'{item["voice"]} "{item["text"]}": {e}'
                await asyncio.sleep(1.5 * attempt)


async def main() -> int:
    data = json.loads(TEXTS.read_text(encoding="utf-8"))
    sem = asyncio.Semaphore(CONCURRENCY)
    failures: list[str] = []
    for lang, block in data.items():
        folder = OUT / lang
        folder.mkdir(parents=True, exist_ok=True)
        items = block["items"]
        todo = [it for it in items if not (folder / f'{it["id"]}.mp3').exists()]
        print(f"{lang}: {len(items)} clips, {len(todo)} to record", flush=True)
        results = await asyncio.gather(*(record(it, folder / f'{it["id"]}.mp3', sem) for it in todo))
        failures += [r for r in results if r]

        recorded = {it["key"]: it["id"] for it in items if (folder / f'{it["id"]}.mp3').exists()}
        keep = set(recorded.values())
        for f in folder.glob("*.mp3"):
            if f.stem not in keep:
                f.unlink()
        (OUT / f"{lang}.json").write_text(json.dumps(recorded, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

    if failures:
        print(f"\n{len(failures)} clips failed (the app falls back to the device voice for these):")
        for f in failures[:20]:
            print("  ", f)
        return 1
    print("all clips recorded")
    return 0


if __name__ == "__main__":
    sys.exit(asyncio.run(main()))
