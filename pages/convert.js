import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { useAuth } from "../lib/authContext";
import { useSettings } from "../lib/useSettings";
import { formatMaxMb } from "../lib/formatMaxMb";
import { generateFileThumbnails } from "../lib/thumbnailUtils";
import { blobToBase64, extractBase64 } from "../lib/fileUtils";
import CollapsibleDropzone from "../components/CollapsibleDropzone";
import ToolPageShell, { ToolPageHeader } from "../components/ToolPageShell";
import ToolWorkspace from "../components/ToolWorkspace";
import ToolSettingsPanel, { ToolSettingsNotice } from "../components/ToolSettingsPanel";
import ToolFilesPanel from "../components/ToolFilesPanel";
import AuthModal from "../components/AuthModal";
import JSZip from "jszip";
import {
  Loader2, CheckCircle, Download, FileImage,
  RefreshCw, Trash2, RotateCcw, Image as ImageIcon,
  Settings2, ArrowRight, Eye, X, ChevronDown, ChevronUp, Lock,
  SlidersHorizontal, Globe2, Printer, Smartphone, Layers,
  Gauge
} from "lucide-react";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";
import { notify } from "../lib/notify";

// ─────────────────────────── HELPERS ───────────────────────────

const formatSize = (bytes) => {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
};

const getFileType = (fileName) => {
  const ext = fileName.split('.').pop().toLowerCase();
  if (['heic', 'heif'].includes(ext)) return 'heic';
  if (['jpg', 'jpeg'].includes(ext)) return 'jpg';
  if (['png'].includes(ext)) return 'png';
  if (['webp'].includes(ext)) return 'webp';
  if (['avif'].includes(ext)) return 'avif';
  if (['ico'].includes(ext)) return 'ico';
  if (['gif'].includes(ext)) return 'gif';
  if (['bmp'].includes(ext)) return 'bmp';
  if (['tiff', 'tif'].includes(ext)) return 'tiff';
  return 'unknown';
};

/**
 * Decode AVIF (and other browser-supported images) to PNG via canvas.
 * Needed because some AVIF brands (e.g. "avis") fail in Sharp/libheif on the server.
 */
const decodeImageFileToPng = async (file) => {
  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    // Fallback: HTMLImageElement
    const url = URL.createObjectURL(file);
    try {
      bitmap = await new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error("Browser cannot decode this image"));
        img.src = url;
      });
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  const width = bitmap.width || bitmap.naturalWidth;
  const height = bitmap.height || bitmap.naturalHeight;
  if (!width || !height) {
    throw new Error("Could not read image dimensions");
  }

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not available");
  ctx.drawImage(bitmap, 0, 0);
  if (typeof bitmap.close === "function") bitmap.close();

  const blob = await new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Failed to encode PNG"))),
      "image/png"
    );
  });

  const base = file.name.replace(/\.[^.]+$/, "") || "image";
  return new File([blob], `${base}.png`, { type: "image/png" });
};

/** Formats the server Sharp build may fail to decode — pre-convert in the browser */
const needsBrowserDecode = (file) => {
  const type = getFileType(file.name);
  if (type === "avif") return true;
  if (file.type === "image/avif") return true;
  return false;
};

/** Safe base name for ZIP download (no path chars; .zip added later). */
const sanitizeZipBaseName = (raw) => {
  const trimmed = (raw ?? "").trim() || "converted_images";
  const withoutZip = trimmed.replace(/\.zip$/i, "");
  const safe = withoutZip.replace(/[/\\?%*:|"<>]/g, "_").replace(/\s+/g, " ");
  return safe.slice(0, 200) || "converted_images";
};

// ─────────────────────────── COMPONENT ───────────────────────────

export default function ConvertImage() {
  const router = useRouter();
  const { user, trackUsage } = useAuth();
  const { settings } = useSettings();
  const [files, setFiles] = useState([]);
  const [results, setResults] = useState({});
  const [processing, setProcessing] = useState(false);
  const [previewUrls, setPreviewUrls] = useState({});
  const [viewingFile, setViewingFile] = useState(null); // { file, result, beforeUrl, afterUrl, beforeDimensions, afterDimensions }
  const [selectedFile, setSelectedFile] = useState(null); // filename of selected file

  // Default settings (used when no file is selected or as defaults for new files)
  const defaultSettings = {
    targetFormat: "jpg",
    quality: 85,
    preserveMetadata: false,
    rotation: 0,
    resizeEnabled: false,
    resizeWidth: 1920,
    resizeHeight: 1080,
    resizeMode: "fit",
    preserveTransparency: true,
    progressiveJpeg: false,
    formatPreset: "custom",
    watermarkEnabled: false,
    watermarkText: "",
    watermarkPosition: "bottom-right",
  };

  // Per-file settings: { [filename]: { targetFormat, quality, ... } }
  const [fileSettings, setFileSettings] = useState({});

  // Global settings (for batch operations when no file is selected)
  const [targetFormat, setTargetFormat] = useState("jpg");
  const [quality, setQuality] = useState(85);
  const [preserveMetadata, setPreserveMetadata] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [resizeEnabled, setResizeEnabled] = useState(false);
  const [resizeWidth, setResizeWidth] = useState(1920);
  const [resizeHeight, setResizeHeight] = useState(1080);
  const [resizeMode, setResizeMode] = useState("fit");
  const [preserveTransparency, setPreserveTransparency] = useState(true);
  const [progressiveJpeg, setProgressiveJpeg] = useState(false);
  const [formatPreset, setFormatPreset] = useState("custom");
  const [batchRename, setBatchRename] = useState(false);
  const [renamePattern, setRenamePattern] = useState("{original}");
  const [watermarkEnabled, setWatermarkEnabled] = useState(false);
  const [watermarkText, setWatermarkText] = useState("");
  const [watermarkPosition, setWatermarkPosition] = useState("bottom-right");
  const [showPreview, setShowPreview] = useState(false);
  const [advancedOptionsOpen, setAdvancedOptionsOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState("login");
  const [zipFileName, setZipFileName] = useState("converted_images");

  // Deep-link presets from SEO landings (e.g. /convert?from=heic&to=jpg)
  useEffect(() => {
    if (!router.isReady) return;
    const to = String(router.query.to || "").toLowerCase();
    const allowed = ["jpg", "png", "webp", "avif", "ico"];
    if (allowed.includes(to)) {
      setTargetFormat(to);
      setFormatPreset("custom");
    }
  }, [router.isReady, router.query.to]);

  // Get current settings (for selected file or global)
  const getCurrentSettings = () => {
    if (selectedFile && fileSettings[selectedFile]) {
      return fileSettings[selectedFile];
    }
    return {
      targetFormat,
      quality,
      preserveMetadata,
      rotation,
      resizeEnabled,
      resizeWidth,
      resizeHeight,
      resizeMode,
      preserveTransparency,
      progressiveJpeg,
      formatPreset,
      watermarkEnabled,
      watermarkText,
      watermarkPosition,
    };
  };

  // Update current settings (for selected file or global)
  const updateCurrentSettings = (updates) => {
    if (selectedFile) {
      setFileSettings(prev => ({
        ...prev,
        [selectedFile]: {
          ...defaultSettings,
          ...(prev[selectedFile] || {}),
          ...updates
        }
      }));
    } else {
      // Update global settings
      if (updates.targetFormat !== undefined) setTargetFormat(updates.targetFormat);
      if (updates.quality !== undefined) setQuality(updates.quality);
      if (updates.preserveMetadata !== undefined) setPreserveMetadata(updates.preserveMetadata);
      if (updates.rotation !== undefined) setRotation(updates.rotation);
      if (updates.resizeEnabled !== undefined) setResizeEnabled(updates.resizeEnabled);
      if (updates.resizeWidth !== undefined) setResizeWidth(updates.resizeWidth);
      if (updates.resizeHeight !== undefined) setResizeHeight(updates.resizeHeight);
      if (updates.resizeMode !== undefined) setResizeMode(updates.resizeMode);
      if (updates.preserveTransparency !== undefined) setPreserveTransparency(updates.preserveTransparency);
      if (updates.progressiveJpeg !== undefined) setProgressiveJpeg(updates.progressiveJpeg);
      if (updates.formatPreset !== undefined) setFormatPreset(updates.formatPreset);
      if (updates.watermarkEnabled !== undefined) setWatermarkEnabled(updates.watermarkEnabled);
      if (updates.watermarkText !== undefined) setWatermarkText(updates.watermarkText);
      if (updates.watermarkPosition !== undefined) setWatermarkPosition(updates.watermarkPosition);
    }
  };

  // ── File Handling ──

  const handleFilesAdded = (newFiles) => {
    const maxSize = settings.image.maxSize;
    const maxFiles = settings.image.maxFiles;
    
    // Safety check - if database values are missing, block upload
    if (!maxSize || !maxFiles) {
      toast.error("Upload limits not configured. Please contact support.");
      console.error("Database settings incomplete:", { maxSize, maxFiles });
      return;
    }
    
    // Debug logging for troubleshooting
    console.log("File upload validation:", {
      currentFiles: files.length,
      newFiles: newFiles.length,
      maxFiles: maxFiles,
      total: files.length + newFiles.length,
      willExceed: files.length + newFiles.length > maxFiles,
      settings: settings.image
    });

    // Check total file count - STRICT validation
    const totalFiles = files.length + newFiles.length;
    if (totalFiles > maxFiles) {
      const excess = totalFiles - maxFiles;
      toast.error(`Maximum ${maxFiles} files allowed. You have ${files.length} files and trying to add ${newFiles.length} (${excess} too many). Please remove some files first.`);
      return;
    }

    // Also check individual file count in this batch
    if (newFiles.length > maxFiles) {
      toast.error(`Cannot upload more than ${maxFiles} files at once. You selected ${newFiles.length} files.`);
      return;
    }

    // Filter oversized files
    const valid = [];
    const oversized = [];
    newFiles.forEach(f => {
      if (f.size > maxSize) {
        const maxSizeMB = formatMaxMb(maxSize);
        oversized.push(f.name);
        toast.error(`"${f.name}" is too large (max ${maxSizeMB}MB)`);
      } else {
        valid.push(f);
      }
    });

    if (valid.length === 0) {
      if (oversized.length > 0) {
        toast.error(`All selected files exceed the maximum size limit.`);
      }
      return;
    }

    // Final check: ensure we don't exceed limit after adding valid files
    if (files.length + valid.length > maxFiles) {
      const allowed = maxFiles - files.length;
      toast.error(`Can only add ${allowed} more file${allowed !== 1 ? 's' : ''}. You tried to add ${valid.length}.`);
      return;
    }

    // Generate previews
    const newPreviews = {};
    valid.forEach(f => {
      const type = getFileType(f.name);
      // HEIC previews are hard client-side without libs, so skip for now (or handle if lib exists)
      if (type !== 'heic' && f.type.startsWith("image/")) {
        newPreviews[f.name] = URL.createObjectURL(f);
      }
    });

    setFiles(prev => [...prev, ...valid]);
    setPreviewUrls(prev => ({ ...prev, ...newPreviews }));
  };

  const removeFile = (name) => {
    setFiles(prev => prev.filter(f => f.name !== name));
    setResults(prev => {
      const n = { ...prev };
      delete n[name];
      return n;
    });
    setFileSettings(prev => {
      const n = { ...prev };
      delete n[name];
      return n;
    });
    if (selectedFile === name) {
      setSelectedFile(null);
    }
    if (previewUrls[name]) {
      URL.revokeObjectURL(previewUrls[name]);
      setPreviewUrls(prev => {
        const n = { ...prev };
        delete n[name];
        return n;
      });
    }
  };

  // ── Conversion Logic ──

  const convertSingle = async (file, onProgress) => {
    const formData = new FormData();

    // Use per-file settings ONLY if the user explicitly customized this file
    // (fileSettings entry only exists if user clicked the file and changed its settings)
    // Otherwise, always use current global settings
    const settings = fileSettings[file.name] || {
      targetFormat,
      quality,
      preserveMetadata,
      rotation,
      resizeEnabled,
      resizeWidth,
      resizeHeight,
      resizeMode,
      preserveTransparency,
      progressiveJpeg,
      watermarkEnabled,
      watermarkText,
      watermarkPosition,
    };

    // AVIF: decode in browser first — Sharp often rejects "avis"/some camera AVIFs
    let uploadFile = file;
    let uploadInputType = getFileType(file.name);
    if (needsBrowserDecode(file)) {
      try {
        uploadFile = await decodeImageFileToPng(file);
        uploadInputType = "png";
      } catch (decodeErr) {
        console.warn("Browser AVIF decode failed:", decodeErr);
        throw new Error(
          "Could not read this AVIF in the browser. Open it in Chrome/Edge, or convert to PNG/JPG first."
        );
      }
    }

    formData.append("file", uploadFile);

    // Send format and quality separately for better API handling
    formData.append("format", settings.targetFormat);
    formData.append("quality", settings.quality.toString());
    formData.append("inputType", uploadInputType);
    formData.append("preserveMetadata", settings.preserveMetadata.toString());
    formData.append("rotation", settings.rotation.toString());
    formData.append("preserveTransparency", settings.preserveTransparency.toString());
    formData.append("progressiveJpeg", settings.progressiveJpeg.toString());
    
    if (settings.resizeEnabled) {
      formData.append("resizeEnabled", "true");
      formData.append("resizeWidth", settings.resizeWidth.toString());
      formData.append("resizeHeight", settings.resizeHeight.toString());
      formData.append("resizeMode", settings.resizeMode);
    }

    if (settings.watermarkEnabled && settings.watermarkText) {
      formData.append("watermarkEnabled", "true");
      formData.append("watermarkText", settings.watermarkText);
      formData.append("watermarkPosition", settings.watermarkPosition);
    }

    try {
      // Simulate progress
      const progressInterval = setInterval(() => {
        if (onProgress) {
          const current = onProgress.current || 0;
          if (current < 90) {
            onProgress.current = Math.min(current + Math.random() * 15, 90);
            onProgress.callback(onProgress.current);
          }
        }
      }, 150);

      const res = await fetch("/api/convert-single", {
        method: "POST",
        body: formData
      });

      clearInterval(progressInterval);
      
      if (onProgress) {
        onProgress.current = 100;
        onProgress.callback(100);
      }

      if (!res.ok) {
        let message = "Conversion failed";
        try {
          const errJson = await res.json();
          if (errJson?.error) message = errJson.error;
        } catch {
          /* ignore */
        }
        throw new Error(message);
      }

      const blob = await res.blob();
      const ext = res.headers.get("X-Output-Extension") || settings.targetFormat;

      return {
        status: "done",
        blob,
        size: blob.size,
        ext,
        saved: Math.max(0, file.size - blob.size),
        percent: Math.round(((file.size - blob.size) / file.size) * 100)
      };

    } catch (e) {
      console.error(e);
      return { status: "error", error: e.message || "Conversion failed" };
    }
  };

  const processAll = async () => {
    setProcessing(true);
    const newResults = { ...results };

    // Mark all pending
    for (const f of files) {
      if (!newResults[f.name] || newResults[f.name].status === "error") {
        newResults[f.name] = { status: "processing", progress: 0 };
      }
    }
    setResults({ ...newResults });

    // Process in batches
    const pending = files.filter(f => !results[f.name] || results[f.name].status === "error");
    let successCount = 0;
    const processedFiles = [];

    for (let i = 0; i < pending.length; i += 3) {
      const batch = pending.slice(i, i + 3);
      await Promise.all(batch.map(async (file) => {
        const progressTracker = {
          current: 0,
          callback: (progress) => {
            setResults(prev => ({
              ...prev,
              [file.name]: { ...prev[file.name], progress: Math.round(progress) }
            }));
          }
        };
        const res = await convertSingle(file, progressTracker);
        setResults(prev => ({ ...prev, [file.name]: res }));
        
        // Track usage if conversion was successful (for both logged-in and anonymous users)
        if (res.status === "done") {
          successCount++;
          if (trackUsage) {
          // Collect file information
          const inputExt = file.name.split('.').pop()?.toLowerCase() || '';
          const outputExt = res.ext || inputExt;
          const baseName = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;
          
          // Generate thumbnails for input and output
          const thumbnails = await generateFileThumbnails(file, res.blob).catch((error) => {
            console.warn("Thumbnail generation failed:", error);
            return {};
          });
          
          // Convert thumbnails from data URL to pure base64 for storage
          const inputThumbnailBase64 = extractBase64(thumbnails.inputThumbnail);
          const outputThumbnailBase64 = extractBase64(thumbnails.outputThumbnail);
          
          // Convert output blob to base64 for storage (limit to 10MB to avoid MongoDB 16MB limit)
          let outputFileData = null;
          const maxFileSize = 10 * 1024 * 1024; // 10MB
          if (res.blob && res.blob.size <= maxFileSize) {
            try {
              const dataUrl = await blobToBase64(res.blob);
              outputFileData = extractBase64(dataUrl);
            } catch (error) {
              console.warn("Failed to convert file to base64:", error);
            }
          } else if (res.blob && res.blob.size > maxFileSize) {
            console.warn(`File ${file.name} is too large (${res.blob.size} bytes) to store. Max size: ${maxFileSize} bytes`);
          }
          
          const fileInfo = {
            inputName: file.name,
            inputSize: file.size,
            inputFormat: inputExt,
            outputName: `${baseName}.${outputExt}`,
            outputSize: res.size || res.blob?.size || 0,
            outputFormat: outputExt,
            inputThumbnail: inputThumbnailBase64,
            outputThumbnail: outputThumbnailBase64,
            outputFileData: outputFileData,
          };
          
          processedFiles.push(fileInfo);
          }
        }
      }));
    }

    // Track usage after all conversions complete (for both logged-in and anonymous users)
    if (successCount > 0 && trackUsage) {
      console.log("Tracking usage - processedFiles:", processedFiles);
      console.log("Tracking usage - successCount:", successCount);
      console.log("Tracking usage - user:", user ? "logged-in" : "anonymous");
      trackUsage("/convert", successCount, successCount, {
        tool: "Image Converter",
        filesProcessed: successCount,
      }, processedFiles);
    }

    const failedCount = pending.length - successCount;
    if (successCount > 0 && failedCount === 0) {
      notify.success(
        "Conversion complete",
        successCount === 1 ? "Ready to download." : `${successCount} files ready.`
      );
    } else if (successCount > 0 && failedCount > 0) {
      notify.warning(
        "Partially complete",
        `${successCount} ok · ${failedCount} failed`
      );
    } else if (pending.length > 0) {
      notify.error(
        "Conversion failed",
        "Check the file list for details."
      );
    }

    setProcessing(false);
  };

  const downloadAll = async () => {
    const zip = new JSZip();
    let count = 0;
    files.forEach((f, index) => {
      const res = results[f.name];
      if (res?.status === "done") {
        let name;
        if (batchRename && renamePattern) {
          const originalName = f.name.substring(0, f.name.lastIndexOf("."));
          name = renamePattern
            .replace(/{original}/g, originalName)
            .replace(/{index}/g, (index + 1).toString())
            .replace(/{format}/g, res.ext) + "." + res.ext;
        } else {
          name = f.name.substring(0, f.name.lastIndexOf(".")) + "." + res.ext;
        }
        zip.file(name, res.blob);
        count++;
      }
    });

    if (count === 0) {
      toast.error("No completed files to download");
      return;
    }
    const content = await zip.generateAsync({ type: "blob" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(content);
    a.download = `${sanitizeZipBaseName(zipFileName)}.zip`;
    a.click();
    toast.success(`Downloaded ${count} file${count > 1 ? 's' : ''}`);
  };

  const clearAll = () => {
    // Revoke all preview URLs
    Object.values(previewUrls).forEach(url => URL.revokeObjectURL(url));
    setFiles([]);
    setResults({});
    setPreviewUrls({});
    setViewingFile(null);
    setSelectedFile(null);
    setFileSettings({});
    setZipFileName("converted_images");
    toast.success("All files cleared");
  };

  const getImageDimensions = (url) => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        resolve({ width: img.width, height: img.height });
      };
      img.onerror = () => {
        resolve(null);
      };
      img.src = url;
    });
  };

  const openViewModal = async (file, result) => {
    // Always use the original file object for best quality, not cached preview
    const beforeUrl = URL.createObjectURL(file);
    const afterUrl = URL.createObjectURL(result.blob);
    
    const beforeDims = await getImageDimensions(beforeUrl);
    const afterDims = await getImageDimensions(afterUrl);

    setViewingFile({
      file,
      result,
      beforeUrl,
      afterUrl,
      beforeDimensions: beforeDims,
      afterDimensions: afterDims,
      createdBeforeUrl: true // Always track that we created the before URL
    });
  };

  const closeViewModal = () => {
    if (viewingFile) {
      // Revoke the after URL (converted image) as it's created here
      if (viewingFile.afterUrl) {
        URL.revokeObjectURL(viewingFile.afterUrl);
      }
      // Always revoke before URL since we always create it now
      if (viewingFile.beforeUrl) {
        URL.revokeObjectURL(viewingFile.beforeUrl);
      }
    }
    setViewingFile(null);
  };

  return (
    <>
      <ToolPageShell workbench containerClassName="max-w-[1400px]">
        <ToolPageHeader
          align="start"
          icon={ImageIcon}
          title="Image Converter"
          description="HEIC, JPG, PNG, WebP, AVIF — convert in your browser."
        />

        <CollapsibleDropzone
          files={files}
          setFiles={handleFilesAdded}
          disabled={false}
          onDisabledClick={() => {
            const maxFiles = settings.image.maxFiles;
            toast.error(`Maximum ${maxFiles} files allowed. You have ${files.length} files.`);
          }}
          maxFiles={settings?.image?.maxFiles}
          currentFileCount={files.length}
          title="Drop images to convert"
          formats={["JPG", "PNG", "WebP", "AVIF", "HEIC", "ICO"]}
          limitsText={`Max ${formatMaxMb(settings.image.maxSize)}MB · ${settings.image.maxFiles} files`}
          accept={{
            "image/jpeg": [".jpg", ".jpeg", ".JPG", ".JPEG"],
            "image/png": [".png", ".PNG"],
            "image/webp": [".webp", ".WEBP"],
            "image/avif": [".avif", ".AVIF"],
            "image/x-icon": [".ico", ".ICO"],
            "image/vnd.microsoft.icon": [".ico", ".ICO"],
            "image/heic": [".heic", ".HEIC"],
            "image/gif": [".gif", ".GIF"],
            "image/bmp": [".bmp", ".BMP"],
            "image/tiff": [".tiff", ".tif", ".TIFF", ".TIF"]
          }}
        />

        {files.length > 0 && (
          <>
            <div className="sticky top-16 z-30 -mx-1 rounded-xl border border-border bg-background/95 backdrop-blur-md px-4 py-3 shadow-sm">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-foreground">
                    {files.length} image{files.length !== 1 ? "s" : ""}
                    {selectedFile ? (
                      <span className="font-normal text-muted-foreground"> · editing {selectedFile}</span>
                    ) : (
                      <span className="font-normal text-muted-foreground"> · global settings</span>
                    )}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Choose output on the right, then convert.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                  <Button
                    onClick={processAll}
                    disabled={processing}
                    className="h-10 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm shadow-primary/20 hover:bg-primary-hover disabled:opacity-60"
                  >
                    {processing ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Converting…
                      </>
                    ) : (
                      <>
                        <RefreshCw className="mr-2 h-4 w-4" /> Convert All
                      </>
                    )}
                  </Button>
                  {Object.values(results).some((r) => r.status === "done") && (
                    <Button
                      variant="outline"
                      onClick={downloadAll}
                      className="h-10 rounded-lg border-border bg-card text-sm font-medium"
                    >
                      <Download className="mr-2 h-4 w-4" /> Download ZIP
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    onClick={clearAll}
                    className="h-10 rounded-lg border-border bg-card text-sm font-medium text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="mr-2 h-4 w-4" /> Clear
                  </Button>
                </div>
              </div>
              {Object.values(results).some((r) => r.status === "done") && (
                <div className="mt-3 flex flex-col gap-1.5 border-t border-border pt-3 sm:flex-row sm:items-center">
                  <label htmlFor="zip-file-name" className="shrink-0 text-xs font-medium text-muted-foreground">
                    ZIP name
                  </label>
                  <input
                    id="zip-file-name"
                    type="text"
                    value={zipFileName}
                    onChange={(e) => setZipFileName(e.target.value)}
                    placeholder="converted_images"
                    autoComplete="off"
                    className="h-9 w-full rounded-lg border border-border bg-background px-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/20 sm:max-w-xs"
                  />
                </div>
              )}
            </div>

            <ToolWorkspace sidebarWidth="320px" variant="files-first">
              <ToolFilesPanel
                layout="grid"
                title="Queue"
                icon={ImageIcon}
                total={files.length}
                completed={Object.values(results).filter((r) => r.status === "done").length}
                processing={Object.values(results).filter((r) => r.status === "processing").length}
              >
                {files.map((file, idx) => {
                  const res = results[file.name];
                  const preview = previewUrls[file.name];
                  const isSelected = selectedFile === file.name;
                  const fileSettingsForThis = fileSettings[file.name] || { targetFormat };

                  return (
                    <div
                      key={file.name + idx}
                      role="button"
                      tabIndex={0}
                      onClick={() => setSelectedFile(file.name)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelectedFile(file.name);
                        }
                      }}
                      className={cn(
                        "group relative overflow-hidden rounded-xl border bg-card text-left transition-all",
                        isSelected
                          ? "border-primary ring-2 ring-primary shadow-sm"
                          : "border-border hover:border-primary/40"
                      )}
                    >
                      {isSelected && (
                        <span className="absolute inset-y-0 left-0 z-10 w-1 bg-primary" aria-hidden />
                      )}

                      <div className="relative h-[140px] overflow-hidden bg-muted">
                        {preview ? (
                          <img
                            src={preview}
                            alt=""
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-xs font-bold uppercase tracking-wide text-muted-foreground">
                            {file.name.split(".").pop()}
                          </div>
                        )}

                        {res?.status === "processing" && (
                          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-background/80 backdrop-blur-[2px]">
                            <Loader2 className="h-5 w-5 animate-spin text-primary" />
                            <span className="text-xs font-semibold text-primary-text tabular-nums">
                              {res.progress || 0}%
                            </span>
                            <div className="h-1.5 w-2/3 overflow-hidden rounded-full bg-muted">
                              <div
                                className="h-full bg-primary transition-all duration-300 ease-out"
                                style={{ width: `${res.progress || 0}%` }}
                              />
                            </div>
                          </div>
                        )}

                        {res?.status === "done" && (
                          <Badge className="absolute right-2 top-2 border-border bg-accent text-accent-foreground uppercase">
                            {res.ext}
                          </Badge>
                        )}
                        {res?.status === "error" && (
                          <Badge variant="destructive" className="absolute right-2 top-2">
                            Error
                          </Badge>
                        )}
                      </div>

                      <div className="space-y-2 border-t border-border px-3 py-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="truncate text-sm font-medium text-foreground" title={file.name}>
                            {file.name}
                          </h4>
                          <div className="flex shrink-0 items-center gap-0.5">
                            {res?.status === "done" && (
                              <>
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  className="h-7 w-7 text-primary hover:text-primary-hover"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    openViewModal(file, res);
                                  }}
                                  title="View before/after"
                                >
                                  <Eye className="h-3.5 w-3.5" />
                                </Button>
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  className="h-7 w-7 text-primary"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    const url = URL.createObjectURL(res.blob);
                                    const a = document.createElement("a");
                                    a.href = url;
                                    let downloadName;
                                    if (batchRename && renamePattern) {
                                      const originalName = file.name.substring(0, file.name.lastIndexOf("."));
                                      const fileIndex = files.findIndex((f) => f.name === file.name);
                                      downloadName =
                                        renamePattern
                                          .replace(/{original}/g, originalName)
                                          .replace(/{index}/g, (fileIndex + 1).toString())
                                          .replace(/{format}/g, res.ext) +
                                        "." +
                                        res.ext;
                                    } else {
                                      downloadName =
                                        file.name.substring(0, file.name.lastIndexOf(".")) + "." + res.ext;
                                    }
                                    a.download = downloadName;
                                    a.click();
                                    URL.revokeObjectURL(url);
                                  }}
                                  title="Download"
                                >
                                  <Download className="h-3.5 w-3.5" />
                                </Button>
                              </>
                            )}
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-7 w-7 text-muted-foreground hover:text-destructive"
                              onClick={(e) => {
                                e.stopPropagation();
                                removeFile(file.name);
                              }}
                              title="Remove"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 text-xs">
                          <Badge variant="secondary" className="bg-muted text-[10px] font-normal text-muted-foreground hover:bg-muted">
                            {formatSize(file.size)}
                          </Badge>
                          <ArrowRight className="h-3 w-3 shrink-0 text-muted-foreground/50" />
                          {res?.status === "done" ? (
                            <>
                              <Badge className="border-border bg-accent text-accent-foreground hover:bg-accent">
                                {formatSize(res.size)}
                              </Badge>
                              {res.percent !== 0 && (
                                <span
                                  className={cn(
                                    "ml-0.5 text-xs font-bold",
                                    res.percent > 0 ? "text-primary-text" : "text-destructive"
                                  )}
                                >
                                  ({res.percent > 0 ? "-" : "+"}
                                  {Math.abs(res.percent)}%)
                                </span>
                              )}
                            </>
                          ) : (
                            <Badge variant="outline" className="border-dashed border-border uppercase text-muted-foreground">
                              To {fileSettingsForThis.targetFormat}
                            </Badge>
                          )}
                          {isSelected && (
                            <Badge className="bg-primary text-primary-foreground">Editing</Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </ToolFilesPanel>

              <ToolSettingsPanel
                title="Output"
                icon={SlidersHorizontal}
                className="rounded-xl border-border shadow-sm"
                headerExtra={
                  selectedFile ? (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setSelectedFile(null)}
                      className="h-7 flex-shrink-0 whitespace-nowrap px-2 text-xs text-muted-foreground hover:text-foreground"
                    >
                      Use global
                    </Button>
                  ) : null
                }
                notice={
                  selectedFile ? (
                    <ToolSettingsNotice title="Per-file settings" variant="sky">
                      {selectedFile}
                    </ToolSettingsNotice>
                  ) : (
                    <ToolSettingsNotice title="Applies to all images">
                      Click a file to customize one image only
                    </ToolSettingsNotice>
                  )
                }
                footer={
                  <Button
                    onClick={processAll}
                    disabled={processing}
                    className="h-11 w-full rounded-lg bg-primary font-semibold shadow-md shadow-primary/20 hover:bg-primary-hover"
                  >
                    {processing ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Converting…
                      </>
                    ) : (
                      <>
                        <RefreshCw className="mr-2 h-4 w-4" /> Convert All
                      </>
                    )}
                  </Button>
                }
              >
                {/* Format Presets */}
                <div className="space-y-3">
                  <label className="inline-flex items-center gap-2 text-sm font-semibold text-foreground">
                    <Layers className="h-4 w-4 text-primary-text" aria-hidden />
                    Preset
                  </label>
                  <div className="grid w-full grid-cols-4 gap-1.5">
                    {[
                      { id: "custom", label: "Custom", Icon: SlidersHorizontal },
                      { id: "web", label: "Web", Icon: Globe2 },
                      { id: "print", label: "Print", Icon: Printer },
                      { id: "social", label: "Social", Icon: Smartphone },
                    ].map((preset) => {
                      const current = getCurrentSettings();
                      // Check database feature flag - if false, requires auth
                      const isFree =
                        preset.id === "social"
                          ? settings?.features?.imageConverter?.socialPreset ?? false
                          : true; // Web and Print are always free
                      const requiresAuth = preset.id === "social" && !isFree && !user;
                      const PresetIcon = preset.Icon;
                      return (
                        <button
                          key={preset.id}
                          onClick={() => {
                            // Require authentication if feature is locked and user not logged in
                            if (preset.id === "social" && !isFree && !user) {
                              toast.error("Please sign in to use Social preset");
                              setAuthModalMode("login");
                              setAuthModalOpen(true);
                              return;
                            }

                            if (preset.id === "web") {
                              updateCurrentSettings({
                                formatPreset: preset.id,
                                targetFormat: "webp",
                                quality: 80,
                                resizeEnabled: true,
                                resizeWidth: 1920,
                                resizeMode: "fit",
                              });
                            } else if (preset.id === "print") {
                              updateCurrentSettings({
                                formatPreset: preset.id,
                                targetFormat: "jpg",
                                quality: 95,
                                resizeEnabled: false,
                              });
                            } else if (preset.id === "social") {
                              updateCurrentSettings({
                                formatPreset: preset.id,
                                targetFormat: "jpg",
                                quality: 85,
                                resizeEnabled: true,
                                resizeWidth: 1080,
                                resizeMode: "fit",
                              });
                            } else {
                              updateCurrentSettings({ formatPreset: preset.id });
                            }
                          }}
                          className={cn(
                            "relative min-w-0 rounded-lg border px-1.5 py-2 text-center text-[10px] transition-all sm:text-xs",
                            current.formatPreset === preset.id
                              ? "border-primary bg-accent text-accent-foreground"
                              : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground",
                            requiresAuth && "opacity-75"
                          )}
                          style={requiresAuth ? { filter: "blur(0.5px)" } : {}}
                        >
                          <div
                            className={cn(
                              "mx-auto mb-1 flex h-7 w-7 items-center justify-center rounded-md",
                              current.formatPreset === preset.id
                                ? "bg-primary text-primary-foreground"
                                : "bg-muted text-primary-text"
                            )}
                          >
                            <PresetIcon className="h-3.5 w-3.5" aria-hidden />
                          </div>
                          <div className="truncate font-semibold">{preset.label}</div>
                          {requiresAuth && (
                            <div className="absolute right-1 top-1 z-10">
                              <Lock className="h-3 w-3 text-muted-foreground" />
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Format Selection */}
                <div className="space-y-3">
                  <label className="inline-flex items-center gap-2 text-sm font-semibold text-foreground">
                    <FileImage className="h-4 w-4 text-primary-text" aria-hidden />
                    Target Format
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {["jpg", "png", "webp", "avif", "ico"].map((fmt) => {
                      const current = getCurrentSettings();
                      const active = current.targetFormat === fmt;
                      return (
                        <button
                          key={fmt}
                          type="button"
                          onClick={() => {
                            updateCurrentSettings({ targetFormat: fmt, formatPreset: "custom" });
                          }}
                          className={cn(
                            "inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold uppercase transition-all",
                            active
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
                          )}
                        >
                          {fmt}
                          {active && <CheckCircle className="h-3.5 w-3.5 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                  {getCurrentSettings().targetFormat === "ico" && (
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      ICO exports standard favicon sizes (16, 32, 48px). Best for browser icons.
                    </p>
                  )}
                  {getCurrentSettings().targetFormat === "avif" && (
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      AVIF offers strong compression for modern browsers. Quality slider applies.
                    </p>
                  )}
                </div>

                {/* Quality Slider */}
                {getCurrentSettings().targetFormat !== "ico" && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="inline-flex items-center gap-2 text-sm font-semibold text-foreground">
                        <Gauge className="h-4 w-4 text-primary-text" aria-hidden />
                        Quality
                      </label>
                      <span className="text-sm font-bold tabular-nums text-primary-text">
                        {getCurrentSettings().quality}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="100"
                      value={getCurrentSettings().quality}
                      onChange={(e) => updateCurrentSettings({ quality: Number(e.target.value) })}
                      className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-muted accent-primary"
                    />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Low</span>
                      <span>High</span>
                    </div>
                    {getCurrentSettings().targetFormat === "png" && (
                      <p className="text-xs italic text-muted-foreground">PNG uses lossless compression</p>
                    )}
                  </div>
                )}

                {/* Format-Specific Options */}
                {getCurrentSettings().targetFormat === "png" && (
                  <div className="space-y-2">
                    <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-border p-2.5 transition-all hover:bg-muted/40">
                      <input
                        type="checkbox"
                        checked={getCurrentSettings().preserveTransparency}
                        onChange={(e) => updateCurrentSettings({ preserveTransparency: e.target.checked })}
                        className="h-4 w-4 accent-primary"
                      />
                      <span className="text-sm font-medium text-foreground">Preserve Transparency</span>
                    </label>
                  </div>
                )}

                {getCurrentSettings().targetFormat === "jpg" && (
                  <div className="space-y-2">
                    <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-border p-2.5 transition-all hover:bg-muted/40">
                      <input
                        type="checkbox"
                        checked={getCurrentSettings().progressiveJpeg}
                        onChange={(e) => updateCurrentSettings({ progressiveJpeg: e.target.checked })}
                        className="h-4 w-4 accent-primary"
                      />
                      <span className="text-sm font-medium text-foreground">Progressive JPEG</span>
                    </label>
                  </div>
                )}

                {/* Rotation */}
                <div className="space-y-3">
                  <label className="inline-flex items-center gap-2 text-sm font-semibold text-foreground">
                    <RotateCcw className="h-4 w-4 text-primary-text" aria-hidden />
                    Rotation
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {[0, 90, 180, 270].map((angle) => {
                      const current = getCurrentSettings();
                      const active = current.rotation === angle;
                      return (
                        <button
                          key={angle}
                          type="button"
                          onClick={() => updateCurrentSettings({ rotation: angle })}
                          className={cn(
                            "min-w-[3.25rem] rounded-lg border px-3 py-1.5 text-xs font-semibold tabular-nums transition-all",
                            active
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
                          )}
                        >
                          {angle}°
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Advanced Options Dropdown */}
                <div className="space-y-2">
                  <button
                    onClick={() => setAdvancedOptionsOpen(!advancedOptionsOpen)}
                    className="flex w-full items-center justify-between rounded-lg border border-border p-3 transition-all hover:border-primary/30 hover:bg-muted/40"
                  >
                    <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-muted text-primary-text">
                        <Settings2 className="h-4 w-4" />
                      </span>
                      Advanced Options
                    </span>
                    {advancedOptionsOpen ? (
                      <ChevronUp className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-muted-foreground" />
                    )}
                  </button>

                  {advancedOptionsOpen &&
                    (() => {
                      // Check each sub-feature individually
                      const resizeFree = settings?.features?.imageConverter?.advancedOptions?.resize ?? false;
                      const preserveMetadataFree =
                        settings?.features?.imageConverter?.advancedOptions?.preserveMetadata ?? false;
                      const watermarkFree =
                        settings?.features?.imageConverter?.advancedOptions?.watermark ?? false;
                      const customFileNamesFree =
                        settings?.features?.imageConverter?.advancedOptions?.customFileNames ?? false;
                      const showPreviewFree =
                        settings?.features?.imageConverter?.advancedOptions?.showPreview ?? false;

                      return (
                        <div className="space-y-3 rounded-lg border border-border bg-muted/40 p-4">
                          {/* Resize Option */}
                          <div className="space-y-3">
                            {(() => {
                              const requiresAuth = !resizeFree && !user;
                              return (
                                <label
                                  className={cn(
                                    "relative flex cursor-pointer items-center gap-3 rounded-lg border border-border bg-card p-2.5 transition-all hover:bg-card",
                                    requiresAuth && "opacity-75"
                                  )}
                                  style={requiresAuth ? { filter: "blur(0.5px)" } : {}}
                                  onClick={(e) => {
                                    if (requiresAuth) {
                                      e.preventDefault();
                                      toast.error("Please sign in to use advanced options");
                                      setAuthModalMode("login");
                                      setAuthModalOpen(true);
                                    }
                                  }}
                                >
                                  <input
                                    type="checkbox"
                                    checked={getCurrentSettings().resizeEnabled}
                                    onChange={(e) => {
                                      if (requiresAuth) {
                                        e.preventDefault();
                                        e.target.checked = false;
                                        toast.error("Please sign in to use advanced options");
                                        setAuthModalMode("login");
                                        setAuthModalOpen(true);
                                        return;
                                      }
                                      updateCurrentSettings({ resizeEnabled: e.target.checked });
                                    }}
                                    className="h-4 w-4 accent-primary"
                                  />
                                  <span className="text-sm font-medium text-foreground">
                                    Resize During Conversion
                                  </span>
                                  {requiresAuth && (
                                    <Lock className="ml-auto h-4 w-4 text-muted-foreground" />
                                  )}
                                </label>
                              );
                            })()}
                            {getCurrentSettings().resizeEnabled && (
                              <div className="space-y-3 rounded-lg border border-border bg-card p-3">
                                <div className="grid grid-cols-2 gap-2">
                                  <div>
                                    <label className="mb-1 block text-xs text-muted-foreground">
                                      Width (px)
                                    </label>
                                    <input
                                      type="number"
                                      value={getCurrentSettings().resizeWidth}
                                      onChange={(e) =>
                                        updateCurrentSettings({ resizeWidth: Number(e.target.value) })
                                      }
                                      className="input-theme"
                                      min="1"
                                    />
                                  </div>
                                  <div>
                                    <label className="mb-1 block text-xs text-muted-foreground">
                                      Height (px)
                                    </label>
                                    <input
                                      type="number"
                                      value={getCurrentSettings().resizeHeight}
                                      onChange={(e) =>
                                        updateCurrentSettings({ resizeHeight: Number(e.target.value) })
                                      }
                                      className="input-theme"
                                      min="1"
                                    />
                                  </div>
                                </div>
                                <div>
                                  <label className="mb-1 block text-xs text-muted-foreground">
                                    Resize Mode
                                  </label>
                                  <select
                                    value={getCurrentSettings().resizeMode}
                                    onChange={(e) =>
                                      updateCurrentSettings({ resizeMode: e.target.value })
                                    }
                                    className="input-theme"
                                  >
                                    <option value="fit">Fit (maintain aspect)</option>
                                    <option value="fill">Fill (crop to fit)</option>
                                    <option value="exact">Exact (may distort)</option>
                                  </select>
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Metadata Option */}
                          <div className="space-y-2">
                            {(() => {
                              const requiresAuth = !preserveMetadataFree && !user;
                              return (
                                <label
                                  className={cn(
                                    "relative flex cursor-pointer items-center gap-3 rounded-lg border border-border bg-card p-2.5 transition-all hover:bg-card",
                                    requiresAuth && "opacity-75"
                                  )}
                                  style={requiresAuth ? { filter: "blur(0.5px)" } : {}}
                                  onClick={(e) => {
                                    if (requiresAuth) {
                                      e.preventDefault();
                                      toast.error("Please sign in to use advanced options");
                                      setAuthModalMode("login");
                                      setAuthModalOpen(true);
                                    }
                                  }}
                                >
                                  <input
                                    type="checkbox"
                                    checked={getCurrentSettings().preserveMetadata}
                                    onChange={(e) => {
                                      if (requiresAuth) {
                                        e.preventDefault();
                                        e.target.checked = false;
                                        toast.error("Please sign in to use advanced options");
                                        setAuthModalMode("login");
                                        setAuthModalOpen(true);
                                        return;
                                      }
                                      updateCurrentSettings({ preserveMetadata: e.target.checked });
                                    }}
                                    className="h-4 w-4 accent-primary"
                                  />
                                  <span className="text-sm font-medium text-foreground">
                                    Preserve EXIF Metadata
                                  </span>
                                  {requiresAuth && (
                                    <Lock className="ml-auto h-4 w-4 text-muted-foreground" />
                                  )}
                                </label>
                              );
                            })()}
                          </div>

                          {/* Watermark */}
                          <div className="space-y-2">
                            {(() => {
                              const requiresAuth = !watermarkFree && !user;
                              return (
                                <label
                                  className={cn(
                                    "relative flex cursor-pointer items-center gap-3 rounded-lg border border-border bg-card p-2.5 transition-all hover:bg-card",
                                    requiresAuth && "opacity-75"
                                  )}
                                  style={requiresAuth ? { filter: "blur(0.5px)" } : {}}
                                  onClick={(e) => {
                                    if (requiresAuth) {
                                      e.preventDefault();
                                      toast.error("Please sign in to use advanced options");
                                      setAuthModalMode("login");
                                      setAuthModalOpen(true);
                                    }
                                  }}
                                >
                                  <input
                                    type="checkbox"
                                    checked={getCurrentSettings().watermarkEnabled}
                                    onChange={(e) => {
                                      if (requiresAuth) {
                                        e.preventDefault();
                                        e.target.checked = false;
                                        toast.error("Please sign in to use advanced options");
                                        setAuthModalMode("login");
                                        setAuthModalOpen(true);
                                        return;
                                      }
                                      updateCurrentSettings({ watermarkEnabled: e.target.checked });
                                    }}
                                    className="h-4 w-4 accent-primary"
                                  />
                                  <span className="text-sm font-medium text-foreground">Add Watermark</span>
                                  {requiresAuth && (
                                    <Lock className="ml-auto h-4 w-4 text-muted-foreground" />
                                  )}
                                </label>
                              );
                            })()}
                            {getCurrentSettings().watermarkEnabled && (
                              <div className="space-y-2 rounded-lg border border-border bg-card p-3">
                                <input
                                  type="text"
                                  placeholder="Watermark text"
                                  value={getCurrentSettings().watermarkText}
                                  onChange={(e) =>
                                    updateCurrentSettings({ watermarkText: e.target.value })
                                  }
                                  className="input-theme"
                                />
                                <select
                                  value={getCurrentSettings().watermarkPosition}
                                  onChange={(e) =>
                                    updateCurrentSettings({ watermarkPosition: e.target.value })
                                  }
                                  className="input-theme"
                                >
                                  <option value="top-left">Top Left</option>
                                  <option value="top-right">Top Right</option>
                                  <option value="bottom-left">Bottom Left</option>
                                  <option value="bottom-right">Bottom Right</option>
                                  <option value="center">Center</option>
                                </select>
                              </div>
                            )}
                          </div>

                          {/* Batch Rename */}
                          <div className="space-y-2">
                            {(() => {
                              const requiresAuth = !customFileNamesFree && !user;
                              return (
                                <label
                                  className={cn(
                                    "relative flex cursor-pointer items-center gap-3 rounded-lg border border-border bg-card p-2.5 transition-all hover:bg-card",
                                    requiresAuth && "opacity-75"
                                  )}
                                  style={requiresAuth ? { filter: "blur(0.5px)" } : {}}
                                  onClick={(e) => {
                                    if (requiresAuth) {
                                      e.preventDefault();
                                      toast.error("Please sign in to use advanced options");
                                      setAuthModalMode("login");
                                      setAuthModalOpen(true);
                                    }
                                  }}
                                >
                                  <input
                                    type="checkbox"
                                    checked={batchRename}
                                    onChange={(e) => {
                                      if (requiresAuth) {
                                        e.preventDefault();
                                        e.target.checked = false;
                                        toast.error("Please sign in to use advanced options");
                                        setAuthModalMode("login");
                                        setAuthModalOpen(true);
                                        return;
                                      }
                                      setBatchRename(e.target.checked);
                                    }}
                                    className="h-4 w-4 accent-primary"
                                  />
                                  <span className="text-sm font-medium text-foreground">
                                    Custom File Names
                                  </span>
                                  {requiresAuth && (
                                    <Lock className="ml-auto h-4 w-4 text-muted-foreground" />
                                  )}
                                </label>
                              );
                            })()}
                            {batchRename && (
                              <div className="space-y-2 rounded-lg border border-border bg-card p-3">
                                <input
                                  type="text"
                                  placeholder="{original} or image_{index}"
                                  value={renamePattern}
                                  onChange={(e) => setRenamePattern(e.target.value)}
                                  className="w-full rounded-md border px-2 py-1 font-mono text-xs"
                                />
                                <p className="text-xs text-muted-foreground">
                                  Use {"{original}"} for original name, {"{index}"} for number
                                </p>
                              </div>
                            )}
                          </div>

                          {/* Preview Toggle */}
                          <div className="space-y-2">
                            {(() => {
                              const requiresAuth = !showPreviewFree && !user;
                              return (
                                <label
                                  className={cn(
                                    "relative flex cursor-pointer items-center gap-3 rounded-lg border border-border bg-card p-2.5 transition-all hover:bg-card",
                                    requiresAuth && "opacity-75"
                                  )}
                                  style={requiresAuth ? { filter: "blur(0.5px)" } : {}}
                                  onClick={(e) => {
                                    if (requiresAuth) {
                                      e.preventDefault();
                                      toast.error("Please sign in to use advanced options");
                                      setAuthModalMode("login");
                                      setAuthModalOpen(true);
                                    }
                                  }}
                                >
                                  <input
                                    type="checkbox"
                                    checked={showPreview}
                                    onChange={(e) => {
                                      if (requiresAuth) {
                                        e.preventDefault();
                                        e.target.checked = false;
                                        toast.error("Please sign in to use advanced options");
                                        setAuthModalMode("login");
                                        setAuthModalOpen(true);
                                        return;
                                      }
                                      setShowPreview(e.target.checked);
                                    }}
                                    className="h-4 w-4 accent-primary"
                                  />
                                  <span className="text-sm font-medium text-foreground">
                                    Show Preview Before Conversion
                                  </span>
                                  {requiresAuth && (
                                    <Lock className="ml-auto h-4 w-4 text-muted-foreground" />
                                  )}
                                </label>
                              );
                            })()}
                          </div>
                        </div>
                      );
                    })()}
                </div>
              </ToolSettingsPanel>
            </ToolWorkspace>
          </>
        )}
      </ToolPageShell>

      {/* Auth Modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialMode={authModalMode}
      />

      {/* View Modal - Before/After Comparison */}
      {viewingFile && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-4 backdrop-blur-[2px]"
          onClick={closeViewModal}
        >
          <div
            className="flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-xl border border-border bg-card shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-border px-5 py-3.5">
              <div className="min-w-0">
                <h3 className="truncate text-lg font-bold text-foreground">{viewingFile.file.name}</h3>
                <p className="text-sm text-muted-foreground">Before & After Comparison</p>
              </div>
              <Button size="icon" variant="ghost" onClick={closeViewModal} className="h-8 w-8 shrink-0">
                <X className="h-5 w-5" />
              </Button>
            </div>

            <div className="overflow-y-auto p-4 sm:p-5">
              <div className="mb-4 grid gap-4 sm:grid-cols-2 sm:gap-5">
                <div className="space-y-2.5">
                  <Badge variant="secondary" className="bg-muted text-xs">
                    BEFORE
                  </Badge>
                  <div className="flex min-h-[280px] items-center justify-center overflow-hidden rounded-lg border border-border bg-muted/40 sm:min-h-[360px]">
                    <img
                      src={viewingFile.beforeUrl}
                      alt="Before"
                      className="max-h-[70vh] max-w-full object-contain"
                      loading="eager"
                      decoding="async"
                    />
                  </div>
                  <div className="space-y-1.5 text-sm">
                    <div className="flex justify-between gap-2">
                      <span className="text-muted-foreground">Format</span>
                      <Badge variant="outline" className="uppercase">
                        {getFileType(viewingFile.file.name)}
                      </Badge>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-muted-foreground">Size</span>
                      <span className="font-medium tabular-nums">{formatSize(viewingFile.file.size)}</span>
                    </div>
                    {viewingFile.beforeDimensions && (
                      <div className="flex justify-between gap-2">
                        <span className="text-muted-foreground">Dimensions</span>
                        <span className="font-medium tabular-nums">
                          {viewingFile.beforeDimensions.width} × {viewingFile.beforeDimensions.height}px
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-2.5">
                  <Badge className="border-border bg-accent text-xs text-accent-foreground">AFTER</Badge>
                  <div className="flex min-h-[280px] items-center justify-center overflow-hidden rounded-lg border border-border bg-muted/40 sm:min-h-[360px]">
                    <img
                      src={viewingFile.afterUrl}
                      alt="After"
                      className="max-h-[70vh] max-w-full object-contain"
                      loading="eager"
                      decoding="async"
                    />
                  </div>
                  <div className="space-y-1.5 text-sm">
                    <div className="flex justify-between gap-2">
                      <span className="text-muted-foreground">Format</span>
                      <Badge className="border-border bg-accent uppercase text-accent-foreground">
                        {viewingFile.result.ext}
                      </Badge>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-muted-foreground">Size</span>
                      <span
                        className={cn(
                          "font-medium tabular-nums",
                          viewingFile.result.percent > 0
                            ? "text-primary-text"
                            : viewingFile.result.percent < 0
                              ? "text-destructive"
                              : "text-muted-foreground"
                        )}
                      >
                        {formatSize(viewingFile.result.size)}
                        {viewingFile.result.percent !== 0 && (
                          <span className="ml-1.5">
                            ({viewingFile.result.percent > 0 ? "-" : "+"}
                            {Math.abs(viewingFile.result.percent)}%)
                          </span>
                        )}
                      </span>
                    </div>
                    {viewingFile.afterDimensions && (
                      <div className="flex justify-between gap-2">
                        <span className="text-muted-foreground">Dimensions</span>
                        <span className="font-medium tabular-nums">
                          {viewingFile.afterDimensions.width} × {viewingFile.afterDimensions.height}px
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 border-t border-border pt-4 text-center">
                <div className="rounded-lg bg-muted/40 px-2 py-2.5">
                  <div className="mb-0.5 text-xs text-muted-foreground">Size Change</div>
                  <div
                    className={cn(
                      "text-base font-bold",
                      viewingFile.result.percent > 0
                        ? "text-primary-text"
                        : viewingFile.result.percent < 0
                          ? "text-destructive"
                          : "text-muted-foreground"
                    )}
                  >
                    {viewingFile.result.percent !== 0
                      ? `${viewingFile.result.percent > 0 ? "-" : "+"}${Math.abs(viewingFile.result.percent)}%`
                      : "0%"}
                  </div>
                </div>
                <div className="rounded-lg bg-muted/40 px-2 py-2.5">
                  <div className="mb-0.5 text-xs text-muted-foreground">Saved</div>
                  <div className="text-base font-bold text-primary-text">
                    {formatSize(viewingFile.result.saved)}
                  </div>
                </div>
                <div className="rounded-lg bg-muted/40 px-2 py-2.5">
                  <div className="mb-0.5 text-xs text-muted-foreground">Quality</div>
                  <div className="truncate text-base font-bold capitalize text-primary-text">{quality}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
