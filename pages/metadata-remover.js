"use client";

import { useState } from "react";
import ToolPageShell, { ToolPageHeader } from "../components/ToolPageShell";
import CollapsibleDropzone from "../components/CollapsibleDropzone";
import ToolFormCard from "../components/ToolFormCard";
import { useAuth } from "@/lib/authContext";
import {
  Download, Trash2, Shield, Loader2
} from "lucide-react";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Separator } from "../components/ui/separator";
import toast from "react-hot-toast";

export default function MetadataRemover() {
  const { user, trackUsage } = useAuth();
  const [files, setFiles] = useState([]);
  const [file, setFile] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState(null);
  const [resultSize, setResultSize] = useState(0);

  const handleFilesAdded = (newFiles) => {
    const selectedFile = newFiles?.[0];
    if (!selectedFile) return;

    if (!selectedFile.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    setFile(selectedFile);
    setFiles([selectedFile]);
    setResult(null);
  };

  const removeMetadata = async () => {
    if (!file) {
      toast.error("Please select an image file");
      return;
    }

    setProcessing(true);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/metadata-remover", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to remove metadata");
      }

      const blob = await response.blob();
      setResult(blob);
      setResultSize(blob.size);

      toast.success("Metadata removed successfully!");
      
      if (user && trackUsage) {
        trackUsage("/metadata-remover", 1, 1, {
          tool: "Metadata Remover",
          filesProcessed: 1,
        });
      }
    } catch (error) {
      console.error("Metadata removal error:", error);
      toast.error(error.message || "Failed to remove metadata");
    } finally {
      setProcessing(false);
    }
  };

  const downloadResult = () => {
    if (!result) return;
    const url = URL.createObjectURL(result);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cleaned_${file.name}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const clearFile = () => {
    setFile(null);
    setFiles([]);
    setResult(null);
    setResultSize(0);
  };

  return (
    <ToolPageShell workbench containerClassName="max-w-4xl">
        <div className="mx-auto max-w-3xl space-y-6">
          {/* Header */}
          <ToolPageHeader align="start"
            title="Image Metadata Remover"
            description="Remove EXIF metadata, GPS location, camera settings, and other sensitive data from your images to protect your privacy."
          />

          <CollapsibleDropzone
            files={files}
            setFiles={handleFilesAdded}
            accept={{
              "image/jpeg": [".jpg", ".jpeg"],
              "image/png": [".png"],
              "image/webp": [".webp"],
              "image/gif": [".gif"],
            }}
            title="Upload Image"
            description="JPG, PNG, WebP, GIF"
            limitsText="Max 1 file • Images only"
            maxFiles={1}
            currentFileCount={files.length}
          />

          {file && (
            <ToolFormCard title="Clean metadata" icon={Shield} contentClassName="space-y-4">
              <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/40 p-3">
                <div className="min-w-0">
                  <p className="truncate font-medium text-foreground">{file.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={clearFile}
                  className="shrink-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="w-5 h-5" />
                </Button>
              </div>

              <Button
                onClick={removeMetadata}
                disabled={processing}
                className="w-full bg-primary hover:bg-primary-hover text-primary-foreground font-semibold py-6 text-lg"
              >
                {processing ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Removing Metadata...
                  </>
                ) : (
                  <>
                    <Shield className="w-5 h-5 mr-2" />
                    Remove Metadata
                  </>
                )}
              </Button>
            </ToolFormCard>
          )}

          {/* Result Section */}
          {result && (
            <ToolFormCard
              title="Cleaned Image"
              icon={Download}
              className="border-2 border-primary/30"
              contentClassName="space-y-4"
            >
                <div className="flex items-center justify-between p-4 bg-muted/40 dark:bg-muted rounded-lg">
                  <div>
                    <p className="font-medium text-foreground dark:text-foreground">
                      cleaned_{file.name}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {(resultSize / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                  <Badge className="bg-primary text-primary-foreground">
                    Metadata Removed
                  </Badge>
                </div>

                <Button
                  onClick={downloadResult}
                  className="w-full bg-primary hover:bg-primary-hover text-primary-foreground font-semibold py-6 text-lg"
                >
                  <Download className="w-5 h-5 mr-2" />
                  Download Cleaned Image
                </Button>
            </ToolFormCard>
          )}

          {/* Info */}
          <Card className="bg-accent dark:bg-primary/10 border-primary/30 dark:border-primary/30">
            <CardContent className="pt-6">
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <Shield className="w-5 h-5 text-primary mt-0.5" />
                  <div className="space-y-1 text-sm text-foreground dark:text-muted-foreground">
                    <p className="font-medium">What is Metadata?</p>
                    <p>Image metadata (EXIF data) can include camera settings, GPS location, date/time, device information, and more. Removing this data helps protect your privacy when sharing images online.</p>
                  </div>
                </div>
                <Separator />
                <div className="flex items-start gap-3">
                  <Shield className="w-5 h-5 text-primary mt-0.5" />
                  <div className="space-y-1 text-sm text-foreground dark:text-muted-foreground">
                    <p className="font-medium">Privacy Protection</p>
                    <p>All processing happens securely. Your images are processed and immediately deleted from our servers. We never store your files.</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
    </ToolPageShell>
  );
}

