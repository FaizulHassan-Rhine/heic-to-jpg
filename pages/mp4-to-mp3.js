"use client";

import { useRef, useState } from "react";
import { Music, Download, Loader2, Upload, Trash2 } from "lucide-react";
import ToolPageShell, { ToolPageHeader } from "../components/ToolPageShell";
import ToolFormCard from "../components/ToolFormCard";
import { Button } from "../components/ui/button";
import { Progress } from "../components/ui/progress";
import toast from "react-hot-toast";

let ffmpegInstance = null;
let ffmpegLoading = false;

async function getFFmpeg(onProgress) {
  if (ffmpegInstance?.loaded) return ffmpegInstance;
  if (ffmpegLoading) {
    while (ffmpegLoading) await new Promise((r) => setTimeout(r, 100));
    return ffmpegInstance;
  }
  ffmpegLoading = true;
  try {
    const { FFmpeg } = await import("@ffmpeg/ffmpeg");
    const { toBlobURL } = await import("@ffmpeg/util");
    const ffmpeg = new FFmpeg();
    ffmpeg.on("progress", ({ progress }) => {
      if (onProgress) onProgress(Math.min(99, Math.round(progress * 100)));
    });
    const baseURL = "https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd";
    await ffmpeg.load({
      coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, "text/javascript"),
      wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, "application/wasm"),
    });
    ffmpegInstance = ffmpeg;
    return ffmpeg;
  } finally {
    ffmpegLoading = false;
  }
}

export default function Mp4ToMp3Page() {
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [bitrate, setBitrate] = useState("192");
  const [outputUrl, setOutputUrl] = useState("");

  const onFile = (f) => {
    if (!f) return;
    const ok =
      f.type.startsWith("video/") ||
      f.type.startsWith("audio/") ||
      /\.(mp4|mov|webm|mkv|avi|m4a|wav)$/i.test(f.name);
    if (!ok) {
      toast.error("Please choose a video or audio file");
      return;
    }
    if (outputUrl) URL.revokeObjectURL(outputUrl);
    setOutputUrl("");
    setFile(f);
    setProgress(0);
  };

  const convert = async () => {
    if (!file) {
      toast.error("Upload a file first");
      return;
    }
    setBusy(true);
    setProgress(5);
    try {
      const { fetchFile } = await import("@ffmpeg/util");
      const ffmpeg = await getFFmpeg(setProgress);
      const inputName = "input" + (file.name.match(/\.[^.]+$/)?.[0] || ".mp4");
      const outputName = "output.mp3";
      await ffmpeg.writeFile(inputName, await fetchFile(file));
      await ffmpeg.exec(["-i", inputName, "-vn", "-acodec", "libmp3lame", "-b:a", `${bitrate}k`, outputName]);
      const data = await ffmpeg.readFile(outputName);
      const blob = new Blob([data.buffer], { type: "audio/mpeg" });
      if (outputUrl) URL.revokeObjectURL(outputUrl);
      setOutputUrl(URL.createObjectURL(blob));
      setProgress(100);
      toast.success("MP3 ready");
      try {
        await ffmpeg.deleteFile(inputName);
        await ffmpeg.deleteFile(outputName);
      } catch {
        /* ignore cleanup */
      }
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Conversion failed");
    } finally {
      setBusy(false);
    }
  };

  const download = () => {
    if (!outputUrl) return;
    const a = document.createElement("a");
    a.href = outputUrl;
    a.download = `${(file?.name || "audio").replace(/\.[^.]+$/, "")}.mp3`;
    a.click();
  };

  return (
    <ToolPageShell containerClassName="max-w-4xl">
      <div className="space-y-8">
        <ToolPageHeader
          title="MP4 to MP3 Converter"
          description="Extract audio from MP4 and other video files to high-quality MP3. Conversion runs in your browser with FFmpeg WASM."
          badge="Audio • MP4 → MP3"
        />

        <ToolFormCard title="Upload video or audio" icon={Music}>
          <input
            ref={inputRef}
            type="file"
            accept="video/*,audio/*,.mp4,.mov,.webm,.mkv,.avi,.m4a,.wav"
            className="hidden"
            onChange={(e) => onFile(e.target.files?.[0])}
          />
          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={() => inputRef.current?.click()} className="bg-primary hover:bg-primary-hover">
              <Upload className="w-4 h-4 mr-2" />
              Choose file
            </Button>
            {file && (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setFile(null);
                  if (outputUrl) URL.revokeObjectURL(outputUrl);
                  setOutputUrl("");
                  setProgress(0);
                }}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Clear
              </Button>
            )}
          </div>
          {file && (
            <p className="text-sm text-muted-foreground">
              Selected: <span className="font-medium text-foreground">{file.name}</span>{" "}
              ({(file.size / (1024 * 1024)).toFixed(1)} MB)
            </p>
          )}

          <label className="block text-sm space-y-1 max-w-xs">
            <span className="font-medium">MP3 bitrate</span>
            <select
              value={bitrate}
              onChange={(e) => setBitrate(e.target.value)}
              className="w-full rounded-lg border border-border bg-card px-3 py-2"
            >
              <option value="128">128 kbps</option>
              <option value="192">192 kbps</option>
              <option value="256">256 kbps</option>
              <option value="320">320 kbps</option>
            </select>
          </label>

          <Button onClick={convert} disabled={busy || !file} className="bg-primary hover:bg-primary-hover">
            {busy ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Music className="w-4 h-4 mr-2" />}
            {busy ? "Converting…" : "Convert to MP3"}
          </Button>

          {(busy || progress > 0) && (
            <div className="space-y-2">
              <Progress value={progress} />
              <p className="text-xs text-muted-foreground">{progress}%</p>
            </div>
          )}

          {outputUrl && (
            <div className="space-y-3 rounded-lg border border-border bg-muted/30 p-4">
              <audio controls src={outputUrl} className="w-full" />
              <Button onClick={download} variant="outline">
                <Download className="w-4 h-4 mr-2" />
                Download MP3
              </Button>
            </div>
          )}
        </ToolFormCard>
      </div>
    </ToolPageShell>
  );
}
