"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Cropper from "react-easy-crop";
import "react-easy-crop/react-easy-crop.css";
import { Crop, Download, Loader2, Upload, Trash2 } from "lucide-react";
import ToolPageShell, { ToolPageHeader } from "../components/ToolPageShell";
import ToolFormCard from "../components/ToolFormCard";
import { Button } from "../components/ui/button";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";

const PRESETS = [
  { id: "custom", label: "Custom", w: 800, h: 600 },
  { id: "sq512", label: "Square 512", w: 512, h: 512 },
  { id: "sq1080", label: "Instagram 1080", w: 1080, h: 1080 },
  { id: "story", label: "Story 1080×1920", w: 1080, h: 1920 },
  { id: "youtube", label: "YouTube 1280×720", w: 1280, h: 720 },
  { id: "og", label: "OG Image 1200×630", w: 1200, h: 630 },
  { id: "favicon", label: "Favicon 32×32", w: 32, h: 32 },
];

async function getCroppedBlob(imageSrc, cropPixels, width, height, mime = "image/png", quality = 0.92) {
  const image = await createImage(imageSrc);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(
    image,
    cropPixels.x,
    cropPixels.y,
    cropPixels.width,
    cropPixels.height,
    0,
    0,
    width,
    height
  );
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Export failed"))),
      mime,
      quality
    );
  });
}

function createImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.addEventListener("load", () => resolve(img));
    img.addEventListener("error", reject);
    img.src = url;
  });
}

export default function ImageResizerPage() {
  const inputRef = useRef(null);
  const [src, setSrc] = useState("");
  const [fileName, setFileName] = useState("");
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [preset, setPreset] = useState("custom");
  const [width, setWidth] = useState(800);
  const [height, setHeight] = useState(600);
  const [lockAspect, setLockAspect] = useState(true);
  const [format, setFormat] = useState("image/png");
  const [busy, setBusy] = useState(false);

  const aspect = lockAspect && width > 0 && height > 0 ? width / height : undefined;

  const onCropComplete = useCallback((_area, pixels) => {
    setCroppedAreaPixels(pixels);
  }, []);

  const onFile = (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image");
      return;
    }
    if (src) URL.revokeObjectURL(src);
    const url = URL.createObjectURL(file);
    setSrc(url);
    setFileName(file.name.replace(/\.[^.]+$/, ""));
    setZoom(1);
    setCrop({ x: 0, y: 0 });
  };

  useEffect(() => {
    return () => {
      if (src) URL.revokeObjectURL(src);
    };
  }, [src]);

  const applyPreset = (p) => {
    setPreset(p.id);
    setWidth(p.w);
    setHeight(p.h);
    setLockAspect(true);
  };

  const download = async () => {
    if (!src || !croppedAreaPixels) {
      toast.error("Upload and adjust the crop first");
      return;
    }
    setBusy(true);
    try {
      const blob = await getCroppedBlob(
        src,
        croppedAreaPixels,
        Math.max(1, Number(width) || 1),
        Math.max(1, Number(height) || 1),
        format,
        0.92
      );
      const ext = format === "image/jpeg" ? "jpg" : format === "image/webp" ? "webp" : "png";
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `${fileName || "resized"}-${width}x${height}.${ext}`;
      a.click();
      URL.revokeObjectURL(a.href);
      toast.success("Image downloaded");
    } catch (err) {
      toast.error(err.message || "Export failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <ToolPageShell containerClassName="max-w-5xl">
      <div className="space-y-8">
        <ToolPageHeader
          title="Image Resizer & Cropper"
          description="Resize and crop images to exact pixel sizes or social presets. Runs fully in your browser — files never leave your device."
          badge="Image • Resize • Crop"
        />

        <ToolFormCard title="Upload image" icon={Crop}>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => onFile(e.target.files?.[0])}
          />
          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={() => inputRef.current?.click()} className="bg-primary hover:bg-primary-hover">
              <Upload className="w-4 h-4 mr-2" />
              Choose image
            </Button>
            {src && (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  URL.revokeObjectURL(src);
                  setSrc("");
                  setCroppedAreaPixels(null);
                }}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Clear
              </Button>
            )}
          </div>
        </ToolFormCard>

        {src && (
          <>
            <div className="relative h-[360px] sm:h-[420px] rounded-xl overflow-hidden border border-border bg-muted">
              <Cropper
                image={src}
                crop={crop}
                zoom={zoom}
                aspect={aspect}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={onCropComplete}
              />
            </div>

            <ToolFormCard title="Size & export">
              <div className="flex flex-wrap gap-2 mb-4">
                {PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => applyPreset(p)}
                    className={cn(
                      "px-3 py-1.5 rounded-lg border-2 text-xs font-semibold transition-colors",
                      preset === p.id
                        ? "border-primary bg-brand-sky/50 text-brand-navy dark:bg-accent dark:text-foreground"
                        : "border-border text-muted-foreground"
                    )}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <div className="grid sm:grid-cols-4 gap-4">
                <label className="space-y-1 text-sm">
                  <span className="font-medium">Width (px)</span>
                  <input
                    type="number"
                    min={1}
                    value={width}
                    onChange={(e) => {
                      setPreset("custom");
                      setWidth(Number(e.target.value));
                    }}
                    className="w-full rounded-lg border border-border bg-card px-3 py-2"
                  />
                </label>
                <label className="space-y-1 text-sm">
                  <span className="font-medium">Height (px)</span>
                  <input
                    type="number"
                    min={1}
                    value={height}
                    onChange={(e) => {
                      setPreset("custom");
                      setHeight(Number(e.target.value));
                    }}
                    className="w-full rounded-lg border border-border bg-card px-3 py-2"
                  />
                </label>
                <label className="space-y-1 text-sm">
                  <span className="font-medium">Format</span>
                  <select
                    value={format}
                    onChange={(e) => setFormat(e.target.value)}
                    className="w-full rounded-lg border border-border bg-card px-3 py-2"
                  >
                    <option value="image/png">PNG</option>
                    <option value="image/jpeg">JPG</option>
                    <option value="image/webp">WebP</option>
                  </select>
                </label>
                <label className="space-y-1 text-sm">
                  <span className="font-medium">Zoom</span>
                  <input
                    type="range"
                    min={1}
                    max={3}
                    step={0.05}
                    value={zoom}
                    onChange={(e) => setZoom(Number(e.target.value))}
                    className="w-full mt-2"
                  />
                </label>
              </div>

              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={lockAspect}
                  onChange={(e) => setLockAspect(e.target.checked)}
                  className="w-4 h-4 rounded"
                />
                Lock aspect ratio to width/height
              </label>

              <Button onClick={download} disabled={busy} className="bg-primary hover:bg-primary-hover">
                {busy ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Download className="w-4 h-4 mr-2" />}
                Download {width}×{height}
              </Button>
            </ToolFormCard>
          </>
        )}
      </div>
    </ToolPageShell>
  );
}
