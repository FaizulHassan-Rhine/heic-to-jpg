"use client";

import { useEffect, useRef, useState } from "react";
import { FileSignature, Download, Loader2, Upload, Trash2, Eraser } from "lucide-react";
import ToolPageShell, { ToolPageHeader } from "../components/ToolPageShell";
import ToolFormCard from "../components/ToolFormCard";
import { Button } from "../components/ui/button";
import toast from "react-hot-toast";

export default function PdfSignPage() {
  const fileRef = useRef(null);
  const canvasRef = useRef(null);
  const drawing = useRef(false);
  const [pdfBytes, setPdfBytes] = useState(null);
  const [fileName, setFileName] = useState("");
  const [pageCount, setPageCount] = useState(0);
  const [pageIndex, setPageIndex] = useState(0);
  const [busy, setBusy] = useState(false);
  const [sigReady, setSigReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "#111827";
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
  }, []);

  const getPos = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const startDraw = (e) => {
    e.preventDefault();
    drawing.current = true;
    const ctx = canvasRef.current.getContext("2d");
    const { x, y } = getPos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (e) => {
    if (!drawing.current) return;
    e.preventDefault();
    const ctx = canvasRef.current.getContext("2d");
    const { x, y } = getPos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
    setSigReady(true);
  };

  const endDraw = () => {
    drawing.current = false;
  };

  const clearSig = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    setSigReady(false);
  };

  const onPdf = async (file) => {
    if (!file) return;
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      toast.error("Please upload a PDF");
      return;
    }
    setBusy(true);
    try {
      const buffer = await file.arrayBuffer();
      const { PDFDocument } = await import("pdf-lib");
      const doc = await PDFDocument.load(buffer);
      setPdfBytes(buffer);
      setFileName(file.name.replace(/\.pdf$/i, ""));
      setPageCount(doc.getPageCount());
      setPageIndex(0);
      toast.success(`Loaded ${doc.getPageCount()} page PDF`);
    } catch (err) {
      toast.error(err.message || "Could not read PDF");
      setPdfBytes(null);
    } finally {
      setBusy(false);
    }
  };

  const signAndDownload = async () => {
    if (!pdfBytes) {
      toast.error("Upload a PDF first");
      return;
    }
    if (!sigReady) {
      toast.error("Draw your signature first");
      return;
    }
    setBusy(true);
    try {
      const { PDFDocument } = await import("pdf-lib");
      const doc = await PDFDocument.load(pdfBytes);
      const pages = doc.getPages();
      const page = pages[Math.min(pageIndex, pages.length - 1)];
      const { width } = page.getSize();

      const dataUrl = canvasRef.current.toDataURL("image/png");
      const png = await doc.embedPng(dataUrl);
      const sigWidth = Math.min(180, width * 0.35);
      const sigHeight = (png.height / png.width) * sigWidth;
      page.drawImage(png, {
        x: width - sigWidth - 40,
        y: 40,
        width: sigWidth,
        height: sigHeight,
      });

      const out = await doc.save();
      const blob = new Blob([out], { type: "application/pdf" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `${fileName || "document"}-signed.pdf`;
      a.click();
      URL.revokeObjectURL(a.href);
      toast.success("Signed PDF downloaded");
    } catch (err) {
      toast.error(err.message || "Signing failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <ToolPageShell containerClassName="max-w-4xl">
      <div className="space-y-8">
        <ToolPageHeader
          title="PDF Sign / eSign"
          description="Draw your signature and place it on a PDF page. Processing stays in your browser — documents are not uploaded."
          badge="PDF • Signature"
        />

        <ToolFormCard title="Upload PDF" icon={FileSignature}>
          <input
            ref={fileRef}
            type="file"
            accept="application/pdf,.pdf"
            className="hidden"
            onChange={(e) => onPdf(e.target.files?.[0])}
          />
          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={() => fileRef.current?.click()} className="bg-primary hover:bg-primary-hover">
              <Upload className="w-4 h-4 mr-2" />
              Choose PDF
            </Button>
            {pdfBytes && (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setPdfBytes(null);
                  setPageCount(0);
                }}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Clear PDF
              </Button>
            )}
          </div>
          {pageCount > 0 && (
            <label className="block text-sm space-y-1 max-w-xs">
              <span className="font-medium">Page to sign (1–{pageCount})</span>
              <input
                type="number"
                min={1}
                max={pageCount}
                value={pageIndex + 1}
                onChange={(e) => setPageIndex(Math.max(0, Math.min(pageCount - 1, Number(e.target.value) - 1)))}
                className="w-full rounded-lg border border-border bg-card px-3 py-2"
              />
            </label>
          )}
        </ToolFormCard>

        <ToolFormCard title="Draw signature" description="Use mouse or touch to sign below.">
          <canvas
            ref={canvasRef}
            width={600}
            height={200}
            className="w-full max-w-full h-auto rounded-lg border border-border bg-white touch-none cursor-crosshair"
            onMouseDown={startDraw}
            onMouseMove={draw}
            onMouseUp={endDraw}
            onMouseLeave={endDraw}
            onTouchStart={startDraw}
            onTouchMove={draw}
            onTouchEnd={endDraw}
          />
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" onClick={clearSig}>
              <Eraser className="w-4 h-4 mr-2" />
              Clear signature
            </Button>
            <Button onClick={signAndDownload} disabled={busy || !pdfBytes} className="bg-primary hover:bg-primary-hover">
              {busy ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Download className="w-4 h-4 mr-2" />}
              Download signed PDF
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Signature is placed at the bottom-right of the selected page. This is a visual signature, not a cryptographic digital certificate.
          </p>
        </ToolFormCard>
      </div>
    </ToolPageShell>
  );
}
