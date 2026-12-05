#!/usr/bin/env python3
"""做一条可听对白、可看基础字幕的横版粗剪。"""

import argparse
from decimal import Decimal
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile


def seconds(value):
    if not re.fullmatch(r"(?:[0-9]+:){0,2}[0-9]+(?:[.,][0-9]+)?", value):
        raise ValueError(f"无效时间：{value}")
    fields = [Decimal(field.replace(",", ".")) for field in value.split(":")]
    result = fields[0]
    for field in fields[1:]:
        if field >= 60:
            raise ValueError(f"时间里的分或秒超过范围：{value}")
        result = result * 60 + field
    return result


def audio_bounds(path):
    info = json.loads(subprocess.check_output([
        "ffprobe", "-v", "error", "-select_streams", "a:0",
        "-show_entries", "stream=start_time,duration:format=start_time,duration",
        "-of", "json", str(path),
    ]))
    if not info.get("streams"):
        raise ValueError(f"找不到人声音轨：{path}")
    stream = info["streams"][0]
    container = info.get("format", {})
    container_start = Decimal(container.get("start_time", "0"))
    start = Decimal(stream.get("start_time", str(container_start))) - container_start
    if stream.get("duration") not in (None, "N/A"):
        return max(Decimal(0), start), start + Decimal(stream["duration"])
    duration = container.get("duration")
    return max(Decimal(0), start), Decimal(duration) if duration not in (None, "N/A") else None


def run_ffmpeg(*args, cwd=None):
    subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-n", *args], cwd=cwd, check=True)


def make_voice(args, scratch):
    audio_start, audio_end = audio_bounds(args.source)
    output = scratch / "voice.wav"
    mapping = ["-map", "0:a:0"]
    if args.keep:
        filters = []
        tracks = []
        previous_end = Decimal(0)
        for index, (start_text, end_text) in enumerate(args.keep):
            start, end = seconds(start_text), seconds(end_text)
            if end <= start or start < previous_end:
                raise ValueError(f"保留区间须按源片时间从前到后填写，避免重叠：{start_text} 到 {end_text}")
            if end <= audio_start or (audio_end is not None and start >= audio_end):
                raise ValueError(f"保留区间内没有音轨：{start_text} 到 {end_text}")
            if audio_end is not None and end > audio_end + Decimal("0.001"):
                raise ValueError(f"保留区间超出音轨结尾（{audio_end:f} 秒）：{end_text}")
            track = f"[part{index}]"
            filters.append(f"[0:a:0]atrim=start={start:f}:end={end:f},asetpts=PTS-STARTPTS{track}")
            tracks.append(track)
            previous_end = end
        filters.append("".join(tracks) + f"concat=n={len(tracks)}:v=0:a=1[voice]")
        mapping = ["-filter_complex", ";".join(filters), "-map", "[voice]"]
    run_ffmpeg("-i", str(args.source), *mapping, "-vn", "-ar", "48000", "-c:a", "pcm_s16le", str(output))
    _, duration = audio_bounds(output)
    if not duration:
        raise ValueError("音轨没有可播放的内容，请检查源文件和保留区间。")
    return output


def read_captions(path, duration):
    contents = path.read_text(encoding="utf-8-sig").strip()
    if not contents:
        raise ValueError("字幕为空，请填好并校对基础字幕。")
    captions = []
    previous_end = Decimal(0)
    for block in re.split(r"\n[ \t]*\n+", contents):
        lines = block.splitlines()
        if lines[0].strip().isdigit():
            lines.pop(0)
        timing = re.fullmatch(r"\s*(\S+)\s+-->\s+(\S+)\s*", lines[0]) if lines else None
        if not timing or not "\n".join(lines[1:]).strip():
            raise ValueError(f"请使用带起止时间和文字的 SRT 字幕：{block}")
        start, end = map(seconds, timing.groups())
        if duration < end <= duration + Decimal("0.001"):
            end = duration
        if end <= start or start < previous_end or end > duration:
            raise ValueError(f"字幕须按剪后时间排列，避免重叠或超出人声结尾：{lines[0]}")
        captions.append((start, end, "\n".join(lines[1:])))
        previous_end = end
    return captions


def make_preview(args, scratch):
    _, duration = audio_bounds(args.voice)
    if not duration:
        raise ValueError("无法取得剪好的人声时长。请先用 voice 命令生成 WAV。")
    captions = read_captions(args.subtitles, duration)
    texts = [""]
    frames = ["ffconcat version 1.0"]

    def add_frame(frame, length):
        frames.extend([f"file {frame}.png", "option framerate 30", f"duration {length:f}"])

    previous_end = Decimal(0)
    for start, end, caption in captions:
        if start > previous_end:
            add_frame(0, start - previous_end)
        texts.append(caption)
        add_frame(len(texts) - 1, end - start)
        previous_end = end
    if previous_end < duration:
        add_frame(0, duration - previous_end)
    last_frame = 0 if previous_end < duration else len(texts) - 1
    frames.extend([f"file {last_frame}.png", "option framerate 30"])
    (scratch / "frames.ffconcat").write_text("\n".join(frames) + "\n", encoding="utf-8")
    (scratch / "captions.json").write_text(json.dumps(texts, ensure_ascii=False), encoding="utf-8")

    swift = shutil.which("swift")
    if not swift:
        raise ValueError("缺少 Swift。请先安装 Mac 的 Apple 命令行工具（xcode-select --install）。")
    renderer = Path(__file__).resolve().with_name("rough_caption_frames.swift")
    cache = str(scratch / "swift-cache")
    subprocess.run([
        swift, "-module-cache-path", cache, str(renderer), str(scratch),
        *([str(args.image)] if args.image else []),
    ], env=dict(os.environ, CLANG_MODULE_CACHE_PATH=cache), check=True)
    output = scratch / "preview.mp4"
    run_ffmpeg(
        "-f", "concat", "-safe", "0", "-i", "frames.ffconcat", "-i", str(args.voice),
        "-map", "0:v:0", "-map", "1:a:0", "-vf", "fps=30",
        "-c:v", "libx264", "-preset", "fast", "-crf", "22", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "160k", "-t", f"{duration:f}", "-movflags", "+faststart", str(output),
        cwd=scratch,
    )
    return output


def file_path(value):
    path = Path(value).expanduser().resolve()
    if not path.is_file():
        raise argparse.ArgumentTypeError(f"找不到文件：{path}")
    return path


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    voice = commands.add_parser("voice", help="按源片时间拼接保留区间，生成试听 WAV")
    voice.add_argument("source", type=file_path, help="选中段落所在的音频或视频")
    voice.add_argument("output", type=Path, help="新 WAV 路径")
    voice.add_argument("--keep", action="append", nargs=2, metavar=("START", "END"),
                       help="保留的源片时间，可重复填写。不填就使用整条已明确选中的音轨。")
    preview = commands.add_parser("preview", help="用剪好的人声和剪后 SRT 生成可播放 MP4")
    preview.add_argument("voice", type=file_path, help="剪好的 WAV")
    preview.add_argument("subtitles", type=file_path, help="基于剪后时间的 SRT")
    preview.add_argument("output", type=Path, help="新 MP4 路径")
    preview.add_argument("--image", type=file_path, help="可选的素材原图，省略后使用纯色底")
    args = parser.parse_args()

    output = args.output.expanduser().absolute()
    suffix = ".wav" if args.command == "voice" else ".mp4"
    if output.suffix.lower() != suffix:
        parser.error(f"输出路径应以 {suffix} 结尾")
    if output.exists() or output.is_symlink():
        parser.error(f"输出已存在，请用新文件名：{output}")
    try:
        output.parent.mkdir(parents=True, exist_ok=True)
        with tempfile.TemporaryDirectory(prefix=".rough-", dir=output.parent) as name:
            scratch = Path(name)
            result = make_voice(args, scratch) if args.command == "voice" else make_preview(args, scratch)
            os.link(result, output)
    except (ValueError, OSError, subprocess.CalledProcessError) as error:
        print(f"粗剪未生成：{error}", file=sys.stderr)
        return 1
    print(output)
    return 0


if __name__ == "__main__":
    sys.exit(main())
