"use client";

import React, { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { StudioHeader } from "@/components/layout/StudioHeader";
import { Input, Label, Select, Textarea } from "@/components/ui/form-controls";
import { validateImageUpload } from "@/lib/security/upload";

interface BillItem {
  id: string;
  name: string;
  qty: number;
  rate: number;
}

export function InvoiceBillStudio({ isAuthenticated }: { isAuthenticated: boolean }) {
  const [billTitle, setBillTitle] = useState("TAX INVOICE / CASH MEMO");
  const [shopName, setShopName] = useState("ROHIT DIGITAL CENTER");
  const [shopAddress, setShopAddress] = useState("Main Road, Bhawanathpur, Jharkhand");
  const [shopPhone, setShopPhone] = useState("98XXXXXX01");
  const [gstin, setGstin] = useState("");
  const [invoiceNo, setInvoiceNo] = useState("INV-2026-001");
  const [invoiceDate, setInvoiceDate] = useState("29/12/2026");
  const [customerName, setCustomerName] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [gstRate, setGstRate] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [notes, setNotes] = useState("Goods/Services once delivered will not be taken back. Thank you for your business!");
  const [logoUrl, setLogoUrl] = useState("");
  const [items, setItems] = useState<BillItem[]>([
    { id: "i-1", name: "Shok Sandesh Printing (50 pcs)", qty: 1, rate: 250 },
    { id: "i-2", name: "Passport Photo Sheet (12 pcs)", qty: 1, rate: 60 },
  ]);

  const subtotal = items.reduce((sum, it) => sum + (Number(it.qty) || 0) * (Number(it.rate) || 0), 0);
  const taxable = Math.max(0, subtotal - (Number(discount) || 0));
  const gstAmt = (taxable * gstRate) / 100;
  const grandTotal = taxable + gstAmt;

  const handleLogo = (file: File | null) => {
    if (!file) return;
    const chk = validateImageUpload(file);
    if (!chk.valid) return toast.error(chk.error ?? "Invalid file");
    const r = new FileReader();
    r.onload = () => typeof r.result === "string" && setLogoUrl(r.result);
    r.readAsDataURL(file);
  };

  const renderInvoice = () => (
    <div
      className="a4-print-sheet font-hindi bg-white box-border text-slate-900 flex flex-col justify-between"
      style={{ width: "210mm", height: "297mm", padding: "12mm 14mm" }}
    >
      <div className="space-y-4">
        <div className="flex items-start justify-between border-b-2 border-blue-900 pb-3">
          <div className="flex items-center gap-3">
            {logoUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logoUrl} alt="logo" style={{ height: "16mm", objectFit: "contain" }} />
            )}
            <div>
              <div className="text-2xl font-extrabold text-blue-900">{shopName}</div>
              <div className="text-xs text-slate-600">{shopAddress}</div>
              <div className="text-xs font-semibold text-slate-800">Phone: {shopPhone} {gstin ? `| GSTIN: ${gstin}` : ""}</div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm font-extrabold uppercase text-blue-900 bg-blue-50 border border-blue-200 px-3 py-1 rounded">
              {billTitle}
            </div>
            <div className="text-xs mt-1.5"><strong>Invoice No.:</strong> {invoiceNo}</div>
            <div className="text-xs"><strong>Date:</strong> {invoiceDate}</div>
          </div>
        </div>

        <div className="rounded-lg border border-slate-300 p-3 text-xs bg-slate-50/50">
          <div className="font-bold text-slate-700 mb-1">BILL TO:</div>
          <div className="font-semibold text-slate-900">{customerName || "_____________________________________"}</div>
          {customerAddress && <div>{customerAddress}</div>}
          {customerPhone && <div>Ph: {customerPhone}</div>}
        </div>

        <table className="w-full border-collapse border border-slate-400 text-xs">
          <thead className="bg-blue-900 text-white">
            <tr>
              <th className="border border-blue-900 px-2 py-2 w-10 text-center">#</th>
              <th className="border border-blue-900 px-3 py-2 text-left">Item / Service Description</th>
              <th className="border border-blue-900 px-2 py-2 w-16 text-center">Qty</th>
              <th className="border border-blue-900 px-2 py-2 w-24 text-right">Rate (₹)</th>
              <th className="border border-blue-900 px-3 py-2 w-28 text-right">Amount (₹)</th>
            </tr>
          </thead>
          <tbody>
            {items.map((it, idx) => (
              <tr key={it.id}>
                <td className="border border-slate-300 px-2 py-2 text-center">{idx + 1}</td>
                <td className="border border-slate-300 px-3 py-2 font-medium">{it.name}</td>
                <td className="border border-slate-300 px-2 py-2 text-center">{it.qty}</td>
                <td className="border border-slate-300 px-2 py-2 text-right">{Number(it.rate).toFixed(2)}</td>
                <td className="border border-slate-300 px-3 py-2 text-right font-semibold">
                  {(Number(it.qty) * Number(it.rate)).toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex justify-end">
          <table className="w-72 text-xs border-collapse border border-slate-300">
            <tbody>
              <tr>
                <td className="px-3 py-1.5 border border-slate-300">Subtotal</td>
                <td className="px-3 py-1.5 border border-slate-300 text-right font-semibold">₹ {subtotal.toFixed(2)}</td>
              </tr>
              {discount > 0 && (
                <tr>
                  <td className="px-3 py-1.5 border border-slate-300">Discount</td>
                  <td className="px-3 py-1.5 border border-slate-300 text-right text-emerald-700">- ₹ {Number(discount).toFixed(2)}</td>
                </tr>
              )}
              {gstRate > 0 && (
                <>
                  <tr>
                    <td className="px-3 py-1.5 border border-slate-300">CGST ({gstRate / 2}%)</td>
                    <td className="px-3 py-1.5 border border-slate-300 text-right">₹ {(gstAmt / 2).toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-1.5 border border-slate-300">SGST ({gstRate / 2}%)</td>
                    <td className="px-3 py-1.5 border border-slate-300 text-right">₹ {(gstAmt / 2).toFixed(2)}</td>
                  </tr>
                </>
              )}
              <tr className="bg-blue-50 font-extrabold text-sm text-blue-900">
                <td className="px-3 py-2 border border-slate-400">Grand Total</td>
                <td className="px-3 py-2 border border-slate-400 text-right">₹ {grandTotal.toFixed(2)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="space-y-8 pt-4 border-t border-slate-200">
        <div className="text-[11px] text-slate-600">
          <strong>Terms & Notes:</strong> {notes}
        </div>
        <div className="flex justify-between text-xs font-bold pt-6">
          <span>Customer Signature</span>
          <span>For {shopName} (Authorised Signatory)</span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <style media="print">{`
        @page { size: A4 portrait !important; margin: 0mm !important; }
        html, body, .print-only-root, .a4-print-sheet { width: 210mm !important; height: 297mm !important; }
      `}</style>
      <div className="no-print min-h-screen bg-slate-100 flex flex-col">
        <StudioHeader title="Invoice & GST Bill Maker" subtitle="Auto CGST/SGST • Discount • Cash Memo • A4 Print/PDF" isAuthenticated={isAuthenticated} onPrint={() => window.print()} />

        <div className="flex-1 grid grid-cols-1 lg:grid-cols-[400px_1fr]">
          <aside className="bg-white border-r border-slate-200 p-4 space-y-2.5 overflow-y-auto lg:h-[calc(100vh-3.5rem)] lg:sticky lg:top-14">
            <Input className="h-8 text-xs font-semibold" value={billTitle} onChange={(e) => setBillTitle(e.target.value)} />
            <div><Label className="text-xs">Shop / Business Name</Label><Input className="font-hindi h-8 text-xs mt-0.5" value={shopName} onChange={(e) => setShopName(e.target.value)} /></div>
            <div><Label className="text-xs">Shop Address</Label><Input className="font-hindi h-8 text-xs mt-0.5" value={shopAddress} onChange={(e) => setShopAddress(e.target.value)} /></div>
            <div className="grid grid-cols-2 gap-2">
              <div><Label className="text-[11px]">Phone</Label><Input className="h-8 text-xs" value={shopPhone} onChange={(e) => setShopPhone(e.target.value)} /></div>
              <div><Label className="text-[11px]">GSTIN (Optional)</Label><Input className="h-8 text-xs uppercase" value={gstin} onChange={(e) => setGstin(e.target.value)} /></div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div><Label className="text-[11px]">Invoice No.</Label><Input className="h-8 text-xs" value={invoiceNo} onChange={(e) => setInvoiceNo(e.target.value)} /></div>
              <div><Label className="text-[11px]">Date</Label><Input className="h-8 text-xs" value={invoiceDate} onChange={(e) => setInvoiceDate(e.target.value)} /></div>
            </div>
            <div className="pt-2 border-t border-slate-100 space-y-1.5">
              <Label className="text-xs font-bold">Customer Details</Label>
              <Input className="font-hindi h-8 text-xs" placeholder="Customer Name" value={customerName} onChange={(e) => setCustomerName(e.target.value)} />
              <div className="grid grid-cols-2 gap-2">
                <Input className="font-hindi h-8 text-xs" placeholder="Address" value={customerAddress} onChange={(e) => setCustomerAddress(e.target.value)} />
                <Input className="h-8 text-xs" placeholder="Phone" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} />
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 space-y-1.5">
              <div className="flex justify-between items-center">
                <Label className="text-xs font-bold">Items / Services</Label>
                <button type="button" onClick={() => setItems([...items, { id: `i-${Date.now()}`, name: "", qty: 1, rate: 0 }])} className="text-xs text-blue-600 inline-flex items-center gap-0.5 cursor-pointer"><Plus className="h-3 w-3" /> Add</button>
              </div>
              {items.map((it) => (
                <div key={it.id} className="flex gap-1 items-center">
                  <Input className="font-hindi h-8 text-xs flex-1" placeholder="Item" value={it.name} onChange={(e) => setItems(items.map((x) => x.id === it.id ? { ...x, name: e.target.value } : x))} />
                  <Input type="number" className="h-8 text-xs w-14" value={it.qty} onChange={(e) => setItems(items.map((x) => x.id === it.id ? { ...x, qty: Number(e.target.value) } : x))} />
                  <Input type="number" className="h-8 text-xs w-20" value={it.rate} onChange={(e) => setItems(items.map((x) => x.id === it.id ? { ...x, rate: Number(e.target.value) } : x))} />
                  <button type="button" onClick={() => setItems(items.filter((x) => x.id !== it.id))} className="text-slate-400 hover:text-red-600 cursor-pointer"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
              <div>
                <Label className="text-[11px]">GST %</Label>
                <Select className="h-8 text-xs mt-0.5" value={String(gstRate)} onChange={(e) => setGstRate(Number(e.target.value))}>
                  {[0, 5, 12, 18, 28].map((g) => <option key={g} value={g}>{g === 0 ? "No GST (0%)" : `${g}% GST`}</option>)}
                </Select>
              </div>
              <div>
                <Label className="text-[11px]">Discount (₹)</Label>
                <Input type="number" min={0} className="h-8 text-xs mt-0.5" value={discount} onChange={(e) => setDiscount(Number(e.target.value))} />
              </div>
            </div>
            <div><Label className="text-xs">Terms / Notes</Label><Textarea rows={2} className="text-xs mt-0.5" value={notes} onChange={(e) => setNotes(e.target.value)} /></div>
            <div><Label className="text-xs">Logo (Optional)</Label><input type="file" accept="image/*" onChange={(e) => handleLogo(e.target.files?.[0] ?? null)} className="block w-full text-[11px] mt-1" /></div>
          </aside>

          <main className="p-6 flex justify-center overflow-auto">
            <div style={{ width: "calc(210mm * 0.65)", height: "calc(297mm * 0.65)", flexShrink: 0 }}>
              <div style={{ transform: "scale(0.65)", transformOrigin: "top left", boxShadow: "0 18px 45px rgba(15,23,42,0.14)" }}>
                {renderInvoice()}
              </div>
            </div>
          </main>
        </div>
      </div>

      <div className="hidden print:block print-only-root">{renderInvoice()}</div>
    </>
  );
}
