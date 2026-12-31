#!/usr/bin/env python3
"""Compress academy videos and rebuild the offline Videos library manifests.

Usage:
  python3 shared/sync_videos.py
  python3 shared/sync_videos.py --source /path/to/videos --progress /path/to/progress.md
  python3 shared/sync_videos.py --force
  python3 shared/sync_videos.py --verify

Existing outputs newer than their source are reused. Named duplicate copies and
mail-sized copies are ignored when a canonical numbered file exists.
"""
from __future__ import annotations

import argparse
import concurrent.futures
import datetime
import filecmp
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_SOURCE = Path(os.environ.get("ACADEMY_VIDEO_SOURCE", "/workspace/academy/video"))
EXTRAS = {
    "Academy Exam 2 Full Review.mp4": ("extra-exam-2-full-review", "Exam 2 Full Review", "Exam Review"),
    "Academy Practical - DUI SFST First Person.mp4": ("extra-dui-sfst-first-person", "DUI SFST: First-Person Walkthrough", "Practical"),
    "Academy Practical - DUI SFST POV.mp4": ("extra-dui-sfst-pov", "DUI SFST: Point of View", "Practical"),
}
HEAVY = {"extra-exam-2-full-review", "extra-dui-sfst-pov"}
MAX_EXTRA_BYTES = 8_000_000
CATEGORIES = {"legal": "Legal Unit", "class": "Class Course", "extra": "Exam & Practical"}


def run(cmd):
    result = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if result.returncode:
        raise RuntimeError(f"{cmd[0]} failed ({result.returncode}): {result.stderr.strip()[-2000:]}")
    return result


def probe(path: Path) -> dict:
    return json.loads(run(["ffprobe", "-v", "error", "-show_format", "-show_streams", "-of", "json", str(path)]).stdout)


def slugify(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")


def clean_title(title: str, source_label: str) -> str:
    title = re.sub(r"\s+", " ", title).strip()
    if not title or re.search(r"\S+@\S+\.\S+", title):
        raise RuntimeError(f"Missing or unsuitable public title in {source_label}")
    return title


def read_titles(progress: Path, source: Path):
    units, classes = {}, {}
    if progress.is_file():
        section = ""
        for line in progress.read_text(encoding="utf-8").splitlines():
            if line.startswith("## "):
                section = line[3:].strip().lower()
                continue
            if section == "units":
                m = re.match(r"^(\d+)\.\s+(.+?)\s*$", line)
                if m:
                    units[int(m.group(1))] = m.group(2)
            m = re.match(r"^Class video\s+(\d+)\s+-\s+(.+?)\s+\((?:on-screen title|DCJS)", line, re.I)
            if m:
                classes[int(m.group(1))] = m.group(2).strip()
    return units, classes


def discover(source: Path, progress: Path):
    units, classes = read_titles(progress, source)
    items = {}
    for kind, titles in (("unit", units), ("class", classes)):
        entries = {}
        for p in sorted(source.glob("*.mp4")):
            m = re.fullmatch(rf"{kind}-(\d+)\.mp4", p.name, re.I)
            if m:
                entries.setdefault(int(m.group(1)), {})["canonical"] = p
                continue
            m = re.fullmatch(rf"Academy {kind} (\d+) - (.+)\.mp4", p.name, re.I)
            if m and not m.group(2).lower().endswith("-mail"):
                entries.setdefault(int(m.group(1)), {})["named"] = p
                entries[int(m.group(1))]["named_title"] = m.group(2)
        for number, entry in sorted(entries.items()):
            canonical = entry.get("canonical")
            named = entry.get("named")
            src = canonical or named
            # Prefer a genuinely newer named replacement if the canonical copy is stale.
            if canonical and named and named.stat().st_mtime > canonical.stat().st_mtime:
                if not filecmp.cmp(canonical, named, shallow=False):
                    src = named
            slug = f"{kind}-{number:02d}"
            if kind == "class":
                title = entry.get("named_title") or titles.get(number)
            else:
                title = titles.get(number) or entry.get("named_title")
            if not title:
                sidecar = source / f"{slug}.json"
                if sidecar.is_file():
                    title = json.loads(sidecar.read_text(encoding="utf-8")).get("title")
            title = clean_title(title or f"{'Legal Unit' if kind == 'unit' else 'Class'} {number}", slug)
            category = "legal" if kind == "unit" else "class"
            item = {"id": slug, "category": category, "categoryLabel": CATEGORIES[category], "number": number}
            item[kind] = number
            item["title"] = title
            items[slug] = (src, item)

    extras = []
    for index, (filename, (slug, title, label)) in enumerate(EXTRAS.items(), 1):
        p = source / filename
        if p.is_file():
            extras.append((p, {"id": slug, "category": "extra", "categoryLabel": label, "number": index, "title": title}))
    known = set(EXTRAS)
    for p in sorted(source.glob("Academy *.mp4")):
        if p.name in known or p.stem.lower().endswith("-mail"):
            continue
        m = re.fullmatch(r"Academy (Exam|Practical)\s*(?:- )?\s*(.*)\.mp4", p.name, re.I)
        if m:
            kind, rest = m.group(1).capitalize(), m.group(2).strip(" -")
            title = f"Exam {rest}" if kind == "Exam" else rest
            slug = "extra-" + slugify(p.stem.removeprefix("Academy "))
            extras.append((p, {"id": slug, "category": "extra", "categoryLabel": "Exam Review" if kind == "Exam" else "Practical", "number": len(extras) + 1, "title": clean_title(title, p.name)}))
    for p, item in extras:
        items[item["id"]] = (p, item)
    class_codes = {}
    if progress.is_file():
        for line in progress.read_text(encoding="utf-8").splitlines():
            m = re.match(r"^Class video\s+(\d+)\s+-\s+", line, re.I)
            if m:
                code = re.search(r"DCJS\s+CMTS\s+(\d+(?:\.\d+)*)", line, re.I)
                if code:
                    class_codes[int(m.group(1))] = "DCJS CMTS " + code.group(1)
    for src, item in items.values():
        if item["category"] != "class":
            continue
        subtitle = class_codes.get(item["number"])
        if not subtitle:
            sidecar = source / f"{item['id']}.json"
            if sidecar.is_file():
                kicker = str(json.loads(sidecar.read_text(encoding="utf-8")).get("kicker", ""))
                code = re.search(r"DCJS\s+CMTS\s+(\d+(?:\.\d+)*)", kicker, re.I)
                if code:
                    subtitle = "DCJS CMTS " + code.group(1)
        if subtitle:
            item["subtitle"] = subtitle
    return list(items.values())


def geometry(info):
    videos = [s for s in info["streams"] if s.get("codec_type") == "video" and not s.get("disposition", {}).get("attached_pic")]
    if not videos:
        raise RuntimeError("No video stream")
    v = videos[0]
    w, h = int(v["width"]), int(v["height"])
    rotation = 0
    for side in v.get("side_data_list", []):
        if "rotation" in side:
            rotation = float(side["rotation"])
    if not rotation and v.get("tags", {}).get("rotate"):
        rotation = float(v["tags"]["rotate"])
    if round(abs(rotation)) % 180 == 90:
        w, h = h, w
    return v, w, h


def scale_filter(w, h):
    if h >= w:
        return "scale='min(720,iw)':'min(1280,ih)':force_original_aspect_ratio=decrease:force_divisible_by=2"
    return "scale='min(1280,iw)':'min(720,ih)':force_original_aspect_ratio=decrease:force_divisible_by=2"


def validate(path: Path, decode=False):
    info = probe(path)
    v, w, h = geometry(info)
    duration = float(info.get("format", {}).get("duration") or 0)
    if duration <= 0 or path.stat().st_size <= 0:
        raise RuntimeError(f"Invalid duration or empty file: {path.name}")
    if v.get("codec_name") != "h264" or v.get("pix_fmt") != "yuv420p":
        raise RuntimeError(f"Unexpected video encoding: {path.name}")
    if decode:
        result = run(["ffmpeg", "-nostdin", "-v", "error", "-xerror", "-i", str(path), "-map", "0:v:0", "-map", "0:a:0?", "-f", "null", "-"])
        if result.stderr.strip():
            raise RuntimeError(f"Decode errors in {path.name}: {result.stderr[-1000:]}")
    return info, v, w, h, duration


def encode(src, tmp, crf, preset, threads, has_audio, w, h, bitrate=None, audio_kbps=48):
    cmd = [
        "ffmpeg", "-nostdin", "-hide_banner", "-loglevel", "error", "-y",
        "-threads", str(threads), "-i", str(src),
        "-map", "0:v:0", "-map", "0:a:0?",
        "-map_metadata", "-1", "-map_chapters", "-1",
        "-vf", scale_filter(w, h),
        "-c:v", "libx264", "-preset", preset, "-crf", str(crf),
        "-pix_fmt", "yuv420p", "-profile:v", "high", "-level:v", "3.1",
        "-threads", str(threads),
    ]
    if bitrate:
        cmd += ["-maxrate", str(int(bitrate)), "-bufsize", str(int(bitrate * 2))]
    if has_audio:
        # Narration is clear in mono; 48 kbps leaves room for readable video
        # while keeping the complete library within its storage budget.
        cmd += ["-c:a", "aac", "-b:a", f"{audio_kbps}k", "-ac", "1", "-ar", "44100"]
    else:
        cmd += ["-an"]
    cmd += ["-movflags", "+faststart", "-f", "mp4", str(tmp)]
    run(cmd)


def duration_label(seconds):
    s = int(round(seconds))
    h, rem = divmod(s, 3600)
    m, s = divmod(rem, 60)
    return f"{h}:{m:02d}:{s:02d}" if h else f"{m}:{s:02d}"


def size_label(size):
    if size < 1_000_000:
        return f"{max(1, round(size / 1000))} KB"
    return f"{size / 1_000_000:.1f} MB"


def process(pair, args, workers):
    src, item = pair
    out = args.output / f"{item['id']}.mp4"
    if out.is_file() and not args.force and out.stat().st_size > 0 and out.stat().st_mtime_ns > src.stat().st_mtime_ns:
        try:
            info, v, w, h, duration = validate(out)
            status = "skipped"
        except (RuntimeError, ValueError, KeyError):
            status = "encode"
    else:
        status = "encode"

    if status == "encode":
        source_info = probe(src)
        _, sw, sh = geometry(source_info)
        has_audio = any(s.get("codec_type") == "audio" for s in source_info["streams"])
        duration_src = float(source_info.get("format", {}).get("duration") or 0)
        threads = max(1, (os.cpu_count() or 1) // workers)
        crf = 31 if item["id"] in HEAVY else 28
        fd, name = tempfile.mkstemp(prefix=f".{item['id']}-", suffix=".mp4", dir=args.output)
        os.close(fd)
        tmp = Path(name)
        started = time.time()
        try:
            audio_kbps = 48
            if item['id'] == 'extra-dui-sfst-pov':
                bitrate = 120_000
            elif item['id'] == 'extra-exam-2-full-review':
                audio_kbps = 40
                bitrate = 38_000 if duration_src >= 600 else 70_000
            else:
                bitrate = 54_000

            limit = MAX_EXTRA_BYTES
            if item['id'] not in HEAVY:
                limit = max(1_000_000, int(duration_src * 14_000))
                limit = min(limit, MAX_EXTRA_BYTES)

            for attempt in range(4):
                encode(src, tmp, crf + attempt, args.preset, threads, has_audio, sw, sh, bitrate, audio_kbps)
                if tmp.stat().st_size <= limit:
                    break
                ratio = max(0.5, (limit / tmp.stat().st_size) * 0.92)
                if duration_src > 0:
                    available = int(limit * 0.92 * 8 / duration_src) - (audio_kbps * 1000 if has_audio else 0)
                    bitrate = max(20_000, min(int(bitrate * ratio), available))
                else:
                    bitrate = max(20_000, int(bitrate * ratio))
            if tmp.stat().st_size > limit:
                raise RuntimeError(f"{item['id']} exceeds its compressed size limit")
            info, v, w, h, duration = validate(tmp)
            os.chmod(tmp, 0o644)
            os.replace(tmp, out)
        finally:
            if tmp.exists():
                tmp.unlink()
        status = f"encoded in {time.time() - started:.1f}s"

    size = out.stat().st_size
    result = dict(item)
    result.update({
        "file": f"videos/{out.name}",
        "durationSec": int(round(duration)),
        "durationLabel": duration_label(duration),
        "bytes": size,
        "sizeLabel": size_label(size),
        "width": w,
        "height": h,
    })
    print(f"{item['id']}: {status}; {src.stat().st_size / 1e6:.2f} -> {size / 1e6:.2f} MB", flush=True)
    return result


def atomic_json(path: Path, data: str):
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, name = tempfile.mkstemp(prefix=f".{path.name}-", dir=path.parent)
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as f:
            f.write(data)
        os.chmod(name, 0o644)
        os.replace(name, path)
    finally:
        if os.path.exists(name):
            os.unlink(name)


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--source", type=Path, default=DEFAULT_SOURCE)
    parser.add_argument("--progress", type=Path, default=None)
    parser.add_argument("--output", type=Path, default=ROOT / "pwa" / "videos")
    parser.add_argument("--preset", default="medium", help="libx264 preset (default: medium)")
    parser.add_argument("--force", action="store_true", help="Re-encode every video")
    parser.add_argument("--verify", action="store_true", help="Fully decode and verify every output video")
    args = parser.parse_args()
    for tool in ("ffmpeg", "ffprobe"):
        if not shutil.which(tool):
            parser.error(f"{tool} is required")
    args.source = args.source.resolve()
    if not args.source.is_dir():
        parser.error(f"Source directory not found: {args.source}")
    progress = args.progress or args.source.parent / "progress.md"
    args.output.mkdir(parents=True, exist_ok=True)
    pairs = discover(args.source, progress)
    if not pairs:
        parser.error("No academy videos found")
    workers = max(1, min(4, os.cpu_count() or 1))
    with concurrent.futures.ThreadPoolExecutor(max_workers=workers) as pool:
        # Long videos first keeps workers evenly loaded; output order stays unchanged.
        futures = {}
        for index in sorted(range(len(pairs)), key=lambda i: -pairs[i][0].stat().st_size):
            futures[index] = pool.submit(process, pairs[index], args, workers)
        videos = [futures[i].result() for i in range(len(pairs))]

    manifest_path = ROOT / "pwa" / "data" / "videos-manifest.json"
    if args.output.resolve() != (ROOT / "pwa" / "videos").resolve():
        # Custom output directories are useful for local testing only.
        manifest_path = args.output / "videos-manifest.json"
    previous = {}
    if manifest_path.is_file():
        try:
            previous = json.loads(manifest_path.read_text(encoding="utf-8"))
        except ValueError:
            pass
    unchanged = previous.get("videos") == videos
    manifest = {
        "updatedAt": previous.get("updatedAt") if unchanged and previous.get("updatedAt") else datetime.datetime.now(datetime.timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z"),
        "totalCount": len(videos),
        "totalBytes": sum(v["bytes"] for v in videos),
        "videos": videos,
    }
    data = json.dumps(manifest, ensure_ascii=False, indent=2) + "\n"
    atomic_json(manifest_path, data)
    if args.output.resolve() == (ROOT / "pwa" / "videos").resolve():
        atomic_json(ROOT / "shared" / "videos-manifest.json", data)
        if (ROOT / "mobile").is_dir():
            lines = [
                "// Generated by shared/sync_videos.py. References the shared PWA videos.",
                "// Metro requires static require() calls to bundle offline assets.",
                "export const videoAssets: Record<string, number> = {",
            ]
            for v in videos:
                lines.append("  " + json.dumps(v["id"]) + ": require(" + json.dumps("../../pwa/" + v["file"]) + "),")
            lines.extend(["};", ""])
            asset_path = ROOT / "mobile" / "src" / "video-assets.ts"
            asset_path.write_text("\n".join(lines), encoding="utf-8")

    if args.verify:
        def check(v):
            validate(args.output / Path(v["file"]).name, decode=True)
        with concurrent.futures.ThreadPoolExecutor(max_workers=workers) as pool:
            list(pool.map(check, videos))
        print("Verified all videos by full decoding.")
    raw = sum(p.stat().st_size for p, _ in pairs)
    print(f"{len(videos)} videos: {raw / 1e6:.2f} MB raw -> {manifest['totalBytes'] / 1e6:.2f} MB compressed")
    if manifest["totalBytes"] >= 75_000_000:
        print("WARNING: compressed library is at or above the 75 MB upload budget.", file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except Exception as exc:
        print(f"Error: {exc}", file=sys.stderr)
        sys.exit(1)
