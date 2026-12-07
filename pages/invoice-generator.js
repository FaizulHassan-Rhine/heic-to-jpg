"use client";

import { useMemo, useState } from "react";
import { Receipt, Download, Plus, Trash2 } from "lucide-react";
import ToolPageShell, { ToolPageHeader } from "../components/ToolPageShell";
import ToolFormCard from "../components/ToolFormCard";
import { Button } from "../components/ui/button";
import toast from "react-hot-toast";

const emptyItem = () => ({ description: "", qty: 1, rate: 0 });

export default function InvoiceGeneratorPage() {
  const [from, setFrom] = useState({ name: "", email: "", address: "" });
  const [to, setTo] = useState({ name: "", email: "", address: "" });
  const [meta, setMeta] = useState({
    number: `INV-${new Date().getFullYear()}-001`,
    date: new Date().toISOString().slice(0, 10),
    due: "",
    notes: "Thank you for your business.",
    currency: "USD",
    taxPercent: 0,
  });
  const [items, setItems] = useState([emptyItem(), emptyItem()]);
  const [busy, setBusy] = useState(false);

  const subtotal = useMemo(
    () => items.reduce((sum, i) => sum + (Number(i.qty) || 0) * (Number(i.rate) || 0), 0),
    [items]
  );
  const tax = subtotal * ((Number(meta.taxPercent) || 0) / 100);
  const total = subtotal + tax;

  const updateItem = (idx, key, value) => {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, [key]: value } : it)));
  };

  const downloadPdf = async () => {
    if (!from.name || !to.name) {
      toast.error("Fill in From and Bill To names");
      return;
    }
    setBusy(true);
    try {
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF({ unit: "pt", format: "a4" });
      const margin = 48;
      let y = margin;

      doc.setFontSize(22);
      doc.setFont("helvetica", "bold");
      doc.text("INVOICE", margin, y);
      doc.setFontSize(11);
      doc.setFont("helvetica", "normal");
      doc.text(`# ${meta.number}`, 400, y);
      y += 18;
      doc.text(`Date: ${meta.date}`, 400, y);
      if (meta.due) {
        y += 14;
        doc.text(`Due: ${meta.due}`, 400, y);
      }

      y = 110;
      doc.setFont("helvetica", "bold");
      doc.text("From", margin, y);
      doc.text("Bill To", 300, y);
      doc.setFont("helvetica", "normal");
      y += 16;
      const fromLines = [from.name, from.email, from.address].filter(Boolean);
      const toLines = [to.name, to.email, to.address].filter(Boolean);
      const maxLines = Math.max(fromLines.length, toLines.length);
      for (let i = 0; i < maxLines; i++) {
        if (fromLines[i]) doc.text(String(fromLines[i]), margin, y);
        if (toLines[i]) doc.text(String(toLines[i]), 300, y);
        y += 14;
      }

      y += 20;
      doc.setFillColor(240, 244, 248);
      doc.rect(margin, y - 12, 500, 22, "F");
      doc.setFont("helvetica", "bold");
      doc.text("Description", margin + 6, y);
      doc.text("Qty", 340, y);
      doc.text("Rate", 400, y);
      doc.text("Amount", 470, y);
      doc.setFont("helvetica", "normal");
      y += 20;

      items
        .filter((i) => i.description.trim())
        .forEach((item) => {
          const amount = (Number(item.qty) || 0) * (Number(item.rate) || 0);
          doc.text(item.description.slice(0, 48), margin + 6, y);
          doc.text(String(item.qty), 340, y);
          doc.text(Number(item.rate).toFixed(2), 400, y);
          doc.text(amount.toFixed(2), 470, y);
          y += 18;
          if (y > 720) {
            doc.addPage();
            y = margin;
          }
        });

      y += 16;
      doc.text(`Subtotal: ${meta.currency} ${subtotal.toFixed(2)}`, 400, y);
      y += 16;
      doc.text(`Tax (${meta.taxPercent || 0}%): ${meta.currency} ${tax.toFixed(2)}`, 400, y);
      y += 18;
      doc.setFont("helvetica", "bold");
      doc.text(`Total: ${meta.currency} ${total.toFixed(2)}`, 400, y);
      doc.setFont("helvetica", "normal");

      if (meta.notes) {
        y += 36;
        doc.setFont("helvetica", "bold");
        doc.text("Notes", margin, y);
        doc.setFont("helvetica", "normal");
        y += 16;
        const notes = doc.splitTextToSize(meta.notes, 500);
        doc.text(notes, margin, y);
      }

      doc.save(`${meta.number || "invoice"}.pdf`);
      toast.success("Invoice PDF downloaded");
    } catch (err) {
      toast.error(err.message || "Failed to create PDF");
    } finally {
      setBusy(false);
    }
  };

  const field = (label, value, onChange, placeholder = "") => (
    <label className="space-y-1 text-sm block">
      <span className="font-medium">{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg border border-border bg-card px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/40"
      />
    </label>
  );

  return (
    <ToolPageShell containerClassName="max-w-5xl">
      <div className="space-y-8">
        <ToolPageHeader
          icon={Receipt}
          title="Invoice Generator"
          description="Create a professional PDF invoice in seconds. Add line items, tax, and notes — then download instantly."
        />

        <div className="grid md:grid-cols-2 gap-6">
          <ToolFormCard title="From">
            <div className="space-y-3">
              {field("Name / Company", from.name, (v) => setFrom({ ...from, name: v }), "Your business")}
              {field("Email", from.email, (v) => setFrom({ ...from, email: v }))}
              {field("Address", from.address, (v) => setFrom({ ...from, address: v }))}
            </div>
          </ToolFormCard>
          <ToolFormCard title="Bill To">
            <div className="space-y-3">
              {field("Client name", to.name, (v) => setTo({ ...to, name: v }), "Client")}
              {field("Email", to.email, (v) => setTo({ ...to, email: v }))}
              {field("Address", to.address, (v) => setTo({ ...to, address: v }))}
            </div>
          </ToolFormCard>
        </div>

        <ToolFormCard title="Invoice details" icon={Receipt}>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
            {field("Invoice #", meta.number, (v) => setMeta({ ...meta, number: v }))}
            <label className="space-y-1 text-sm block">
              <span className="font-medium">Date</span>
              <input
                type="date"
                value={meta.date}
                onChange={(e) => setMeta({ ...meta, date: e.target.value })}
                className="w-full rounded-lg border border-border bg-card px-3 py-2"
              />
            </label>
            <label className="space-y-1 text-sm block">
              <span className="font-medium">Due date</span>
              <input
                type="date"
                value={meta.due}
                onChange={(e) => setMeta({ ...meta, due: e.target.value })}
                className="w-full rounded-lg border border-border bg-card px-3 py-2"
              />
            </label>
            {field("Currency", meta.currency, (v) => setMeta({ ...meta, currency: v }), "USD")}
            {field("Tax %", meta.taxPercent, (v) => setMeta({ ...meta, taxPercent: v }), "0")}
          </div>
        </ToolFormCard>

        <ToolFormCard title="Line items">
          <div className="space-y-3">
            {items.map((item, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-end">
                <label className="col-span-12 sm:col-span-6 space-y-1 text-sm">
                  <span className="font-medium">Description</span>
                  <input
                    value={item.description}
                    onChange={(e) => updateItem(idx, "description", e.target.value)}
                    className="w-full rounded-lg border border-border bg-card px-3 py-2"
                  />
                </label>
                <label className="col-span-4 sm:col-span-2 space-y-1 text-sm">
                  <span className="font-medium">Qty</span>
                  <input
                    type="number"
                    min={0}
                    value={item.qty}
                    onChange={(e) => updateItem(idx, "qty", e.target.value)}
                    className="w-full rounded-lg border border-border bg-card px-3 py-2"
                  />
                </label>
                <label className="col-span-4 sm:col-span-2 space-y-1 text-sm">
                  <span className="font-medium">Rate</span>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={item.rate}
                    onChange={(e) => updateItem(idx, "rate", e.target.value)}
                    className="w-full rounded-lg border border-border bg-card px-3 py-2"
                  />
                </label>
                <div className="col-span-3 sm:col-span-1 text-sm font-medium pb-2">
                  {((Number(item.qty) || 0) * (Number(item.rate) || 0)).toFixed(2)}
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="col-span-1"
                  onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setItems((p) => [...p, emptyItem()])}>
              <Plus className="w-4 h-4 mr-2" />
              Add item
            </Button>
            <div className="text-sm text-right space-y-1">
              <p>Subtotal: <strong>{meta.currency} {subtotal.toFixed(2)}</strong></p>
              <p>Tax: <strong>{meta.currency} {tax.toFixed(2)}</strong></p>
              <p className="text-base">Total: <strong>{meta.currency} {total.toFixed(2)}</strong></p>
            </div>
          </div>
          <label className="space-y-1 text-sm block">
            <span className="font-medium">Notes</span>
            <textarea
              value={meta.notes}
              onChange={(e) => setMeta({ ...meta, notes: e.target.value })}
              rows={3}
              className="w-full rounded-lg border border-border bg-card px-3 py-2"
            />
          </label>
          <Button onClick={downloadPdf} disabled={busy} className="bg-primary hover:bg-primary-hover text-primary-foreground">
            <Download className="w-4 h-4 mr-2" />
            Download PDF invoice
          </Button>
        </ToolFormCard>
      </div>
    </ToolPageShell>
  );
}
