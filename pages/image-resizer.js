"use client";

import { useCallback, useEffect, useState } from "react";
import Cropper from "react-easy-crop";
import "react-easy-crop/react-easy-crop.css";
import { Crop, Download, Loader2 } from "lucide-react";
import ToolPageShell, { ToolPageHeader } from "../components/ToolPageShell";
import CollapsibleDropzone from "../components/CollapsibleDropzone";
import ToolWorkspace from "../components/ToolWorkspace";
import ToolSettingsPanel from "../components/ToolSettingsPanel";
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
  const [files, setFiles] = useState([]);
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

  const onFile = useCallback((file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image");
      return;
    }
    setSrc((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(file);
    });
    setFiles([file]);
    setFileName(file.name.replace(/\.[^.]+$/, ""));
    setZoom(1);
    setCrop({ x: 0, y: 0 });
    setCroppedAreaPixels(null);
  }, []);

  const handleFilesAdded = useCallback(
    (newFiles) => {
      if (newFiles?.[0]) onFile(newFiles[0]);
    },
    [onFile]
  );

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
    <ToolPageShell workbench containerClassName="max-w-5xl">
      <div className="space-y-8">
        <ToolPageHeader
          align="start"
          title="Image Resizer & Cropper"
          description="Resize and crop images to exact pixel sizes or social presets. Runs fully in your browser — files never leave your device."
        />

        <CollapsibleDropzone
          files={files}
          setFiles={handleFilesAdded}
          accept={{
            "image/jpeg": [".jpg", ".jpeg", ".JPG", ".JPEG"],
            "image/png": [".png", ".PNG"],
            "image/webp": [".webp", ".WEBP"],
            "image/gif": [".gif", ".GIF"],
            "image/bmp": [".bmp", ".BMP"],
          }}
          title="Upload Image"
          description="JPG, PNG, WebP, GIF"
          limitsText="Max 1 file • Images only"
          maxFiles={1}
          currentFileCount={files.length}
        />

        {src && (
          <ToolWorkspace variant="files-first" sidebarWidth="340px">
            <div className="relative h-[360px] sm:h-[480px] rounded-xl overflow-hidden border border-border-strong bg-muted">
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

            <ToolSettingsPanel
              title="Size & export"
              icon={Crop}
              footer={
                <Button onClick={download} disabled={busy} className="w-full">
                  {busy ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Download className="w-4 h-4 mr-2" />}
                  Download {width}×{height}
                </Button>
              }
            >
              <div className="flex flex-wrap gap-2">
                {PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => applyPreset(p)}
                    className={cn(
                      "px-3 py-1.5 rounded-md border text-xs font-semibold transition-colors",
                      preset === p.id
                        ? "border-primary bg-accent text-foreground"
                        : "border-border-strong bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
                    )}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <label className="space-y-1 text-sm">
                  <span className="font-medium text-foreground">Width (px)</span>
                  <input
                    type="number"
                    min={1}
                    value={width}
                    onChange={(e) => {
                      setPreset("custom");
                      setWidth(Number(e.target.value));
                    }}
                    className="input-theme"
                  />
                </label>
                <label className="space-y-1 text-sm">
                  <span className="font-medium text-foreground">Height (px)</span>
                  <input
                    type="number"
                    min={1}
                    value={height}
                    onChange={(e) => {
                      setPreset("custom");
                      setHeight(Number(e.target.value));
                    }}
                    className="input-theme"
                  />
                </label>
                <label className="space-y-1 text-sm">
                  <span className="font-medium text-foreground">Format</span>
                  <select
                    value={format}
                    onChange={(e) => setFormat(e.target.value)}
                    className="input-theme"
                  >
                    <option value="image/png">PNG</option>
                    <option value="image/jpeg">JPG</option>
                    <option value="image/webp">WebP</option>
                  </select>
                </label>
                <label className="col-span-2 space-y-1 text-sm">
                  <span className="font-medium text-foreground">Zoom</span>
                  <input
                    type="range"
                    min={1}
                    max={3}
                    step={0.05}
                    value={zoom}
                    onChange={(e) => setZoom(Number(e.target.value))}
                    className="w-full mt-2 accent-primary"
                  />
                </label>
              </div>

              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={lockAspect}
                  onChange={(e) => setLockAspect(e.target.checked)}
                  className="w-4 h-4 rounded accent-primary"
                />
                Lock aspect ratio to width/height
              </label>
            </ToolSettingsPanel>
          </ToolWorkspace>
        )}
      </div>
    </ToolPageShell>
  );
}
