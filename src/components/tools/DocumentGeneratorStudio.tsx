"use client";

import React, { useState } from "react";
import { toast } from "sonner";
import { Copy } from "lucide-react";
import { StudioHeader } from "@/components/layout/StudioHeader";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/form-controls";
import { Switch } from "@/components/ui/switch";

const DOC_TEMPLATES = {
  "leave-hi": {
    label: "छुट्टी का आवेदन पत्र (हिंदी)",
    heading: "अवकाश हेतु आवेदन पत्र",
    toBlock: "सेवा में,\nश्रीमान प्रधानाध्यापक महोदय,\n[विद्यालय का नाम],\n[पता]",
    subject: "तीन दिन के अवकाश के संबंध में।",
    body: "महाशय,\n\nसविनय निवेदन है कि मुझे आवश्यक घरेलू कार्य होने के कारण दिनांक [तिथि] से [तिथि] तक विद्यालय में उपस्थित रहने में असमर्थ हूँ।\n\nअतः श्रीमान से विनम्र अनुरोध है कि मुझे उक्त तिथि तक अवकाश प्रदान करने की कृपा करें। इसके लिए मैं आपका सदा आभारी रहूँगा।",
    signBlock: "आपका आज्ञाकारी छात्र/छात्रा,\nनाम: [आपका नाम]\nकक्षा: [कक्षा]  रोल नं.: [रोल]\nदिनांक: 29/12/2026",
  },
  "tc-hi": {
    label: "स्थानांतरण प्रमाण-पत्र (TC) आवेदन",
    heading: "स्थानांतरण प्रमाण-पत्र हेतु आवेदन",
    toBlock: "सेवा में,\nश्रीमान प्रधानाध्यापक महोदय,\n[विद्यालय का नाम]",
    subject: "विद्यालय परित्याग प्रमाण-पत्र (TC) निर्गत करने के संबंध में।",
    body: "महाशय,\n\nसविनय निवेदन है कि मैंने आपके विद्यालय से सत्र [सत्र] में कक्षा [कक्षा] की परीक्षा उत्तीर्ण की है। अब मुझे आगे की पढ़ाई के लिए दूसरे विद्यालय में नामांकन कराना है।\n\nअतः कृपया मेरा स्थानांतरण प्रमाण-पत्र (TC) एवं चरित्र प्रमाण-पत्र निर्गत करने की कृपा करें।",
    signBlock: "भवदीय,\nनाम: [छात्र का नाम]\nपिता का नाम: [पिता का नाम]\nमोबाइल: [मोबाइल नंबर]",
  },
  "character-hi": {
    label: "चरित्र प्रमाण-पत्र आवेदन (हिंदी)",
    heading: "चरित्र प्रमाण-पत्र हेतु आवेदन",
    toBlock: "सेवा में,\nश्रीमान थाना प्रभारी / प्रधानाध्यापक महोदय,\n[कार्यालय का नाम एवं पता]",
    subject: "चरित्र प्रमाण-पत्र निर्गत करने के संबंध में।",
    body: "महाशय,\n\nसविनय निवेदन है कि मैं [पूरा नाम], पिता [पिता का नाम], ग्राम [गांव], पोस्ट [पोस्ट] का स्थायी निवासी हूँ। मुझे [नौकरी / नामांकन] के लिए चरित्र प्रमाण-पत्र की आवश्यकता है।\n\nअतः श्रीमान से निवेदन है कि जांचोपरांत मुझे चरित्र प्रमाण-पत्र निर्गत करने की कृपा करें।",
    signBlock: "प्रार्थी,\nनाम: [पूरा नाम]\nमोबाइल: [मोबाइल नंबर]\nदिनांक: 29/12/2026",
  },
  "income-affidavit-hi": {
    label: "स्व-घोषणा पत्र / आय घोषणा (हिंदी)",
    heading: "स्व-घोषणा पत्र",
    toBlock: "",
    subject: "",
    body: "मैं [पूरा नाम], पिता/पति [पिता का नाम], निवासी ग्राम–[गांव], पोस्ट–[पोस्ट], जिला–[जिला] यह सत्यनिष्ठा से घोषणा करता/करती हूँ कि:\n\n1. मेरे परिवार की सभी स्रोतों से वार्षिक कुल आय लगभग ₹ [राशि] है।\n2. उपरोक्त दी गई सभी जानकारी मेरी जानकारी एवं विश्वास के अनुसार सत्य एवं सही है।\n3. भविष्य में किसी भी जानकारी के असत्य पाए जाने पर मैं स्वयं उत्तरदायी रहूँगा/रहूँगी।",
    signBlock: "घोषणाकर्ता के हस्ताक्षर\nनाम: [पूरा नाम]\nदिनांक: 29/12/2026",
  },
  "bank-en": {
    label: "Bank Application (English)",
    heading: "APPLICATION TO BRANCH MANAGER",
    toBlock: "To,\nThe Branch Manager,\n[Bank Name],\n[Branch Name]",
    subject: "Request for [Account Update / ATM Card / Passbook / KYC].",
    body: "Respected Sir/Madam,\n\nI humbly request you to kindly process my request regarding [describe request] for my savings account number [Account Number] held in your branch.\n\nI have attached the required self-attested copies of my ID proof for your verification. Kindly do the needful at the earliest.",
    signBlock: "Yours faithfully,\nName: [Full Name]\nAccount No.: [Account Number]\nMobile: [Mobile Number]\nDate: 29/12/2026",
  },
  "affidavit-en": {
    label: "Self-Declaration / Affidavit (EN)",
    heading: "SELF DECLARATION",
    toBlock: "",
    subject: "",
    body: "I, [Full Name], S/o / D/o / W/o [Father/Husband Name], resident of [Full Address], do hereby solemnly affirm and declare as under:\n\n1. That I am a permanent resident of the address mentioned above.\n2. That all documents and details submitted by me are true and correct to the best of my knowledge.\n3. That I shall be solely responsible if any information is found incorrect in the future.",
    signBlock: "DEPONENT\nName: [Full Name]\nPlace: [Place]\nDate: 29/12/2026",
  },
  "rent-en": {
    label: "Rent / Room Agreement Draft",
    heading: "RENT AGREEMENT (DRAFT)",
    toBlock: "",
    subject: "",
    body: "This Rent Agreement is made on [Date] between:\n\nLANDLORD: [Owner Full Name], S/o [Father Name], Address: [Address].\nTENANT: [Tenant Full Name], S/o [Father Name], Address: [Address].\n\nTERMS:\n1. Monthly Rent shall be ₹ [Amount] payable on or before the 5th of every month.\n2. Security Deposit: ₹ [Deposit Amount] (refundable at vacation).\n3. Electricity/Water charges shall be paid as per actual usage.\n4. Either party shall give 1 month prior notice before vacating.",
    signBlock: "Landlord Signature: ___________\nTenant Signature: _____________\nWitness 1: ___________________\nWitness 2: ___________________",
  },
  "noc-en": {
    label: "No Objection Certificate (NOC)",
    heading: "NO OBJECTION CERTIFICATE (NOC)",
    toBlock: "To Whomsoever It May Concern,",
    subject: "No Objection Certificate",
    body: "This is to certify that I, [Full Name], S/o [Father Name], resident of [Full Address], have NO OBJECTION if [Person / Purpose Details] is carried out / registered at [Address / Reference].\n\nThis certificate is issued freely and voluntarily upon request.",
    signBlock: "Authorized Signatory\nName: [Full Name]\nMobile: [Mobile Number]\nDate: 29/12/2026",
  },
} as const;

type DocKey = keyof typeof DOC_TEMPLATES;

export function DocumentGeneratorStudio({ isAuthenticated }: { isAuthenticated: boolean }) {
  const [tplKey, setTplKey] = useState<DocKey>("leave-hi");
  const [heading, setHeading] = useState<string>(DOC_TEMPLATES["leave-hi"].heading);
  const [letterhead, setLetterhead] = useState("");
  const [toBlock, setToBlock] = useState<string>(DOC_TEMPLATES["leave-hi"].toBlock);
  const [subject, setSubject] = useState<string>(DOC_TEMPLATES["leave-hi"].subject);
  const [body, setBody] = useState<string>(DOC_TEMPLATES["leave-hi"].body);
  const [signBlock, setSignBlock] = useState<string>(DOC_TEMPLATES["leave-hi"].signBlock);
  const [fontSize, setFontSize] = useState(12.5);
  const [lineHeight, setLineHeight] = useState(1.7);
  const [showBorder, setShowBorder] = useState(false);

  const loadTemplate = (key: DocKey) => {
    const t = DOC_TEMPLATES[key];
    setTplKey(key);
    setHeading(t.heading);
    setToBlock(t.toBlock);
    setSubject(t.subject);
    setBody(t.body);
    setSignBlock(t.signBlock);
  };

  const handleCopyText = async () => {
    const full = [letterhead, heading, toBlock, subject ? `Subject: ${subject}` : "", body, signBlock]
      .filter(Boolean)
      .join("\n\n");
    await navigator.clipboard.writeText(full);
    toast.success("Document text copied!");
  };

  const renderDoc = () => (
    <div
      className="a4-print-sheet font-hindi bg-white box-border text-slate-900"
      style={{
        width: "210mm",
        height: "297mm",
        padding: showBorder ? "10mm" : "20mm 22mm",
        fontSize: `${fontSize}pt`,
        lineHeight,
      }}
    >
      <div
        className="h-full"
        style={showBorder ? { border: "0.7mm double #0f172a", padding: "14mm 15mm" } : undefined}
      >
        {letterhead && (
          <div className="text-center font-bold border-b-2 border-slate-800 pb-2.5 mb-5" style={{ fontSize: `${fontSize + 3}pt` }}>
            {letterhead}
          </div>
        )}
        {heading && (
          <h1 className="text-center font-bold underline underline-offset-4 mb-6" style={{ fontSize: `${fontSize + 4}pt` }}>
            {heading}
          </h1>
        )}
        {toBlock && <div className="whitespace-pre-line mb-5">{toBlock}</div>}
        {subject && (
          <div className="font-bold mb-5">
            विषय / Subject: <span className="underline underline-offset-2">{subject}</span>
          </div>
        )}
        <div className="whitespace-pre-line text-justify mb-10">{body}</div>
        <div className="flex justify-end">
          <div className="whitespace-pre-line text-left min-w-[65mm]">{signBlock}</div>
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
        <StudioHeader title="Document Generator Pro" subtitle="8 Hindi & English Templates • Letterhead • Border • Copy" isAuthenticated={isAuthenticated} onPrint={() => window.print()}>
          <Button variant="outline" size="sm" onClick={handleCopyText}>
            <Copy className="h-3.5 w-3.5" /> Copy Text
          </Button>
        </StudioHeader>

        <div className="flex-1 grid grid-cols-1 lg:grid-cols-[390px_1fr]">
          <aside className="bg-white border-r border-slate-200 p-4 space-y-2.5 overflow-y-auto lg:h-[calc(100vh-3.5rem)] lg:sticky lg:top-14">
            <div>
              <Label className="text-xs font-bold">8 Ready Templates चुनें</Label>
              <Select className="font-hindi h-9 text-xs mt-1" value={tplKey} onChange={(e) => loadTemplate(e.target.value as DocKey)}>
                {(Object.keys(DOC_TEMPLATES) as DocKey[]).map((k) => <option key={k} value={k}>{DOC_TEMPLATES[k].label}</option>)}
              </Select>
            </div>
            <div><Label className="text-xs">Top Letterhead (Optional)</Label><Input className="font-hindi h-8 text-xs mt-0.5" placeholder="Shop / Office / School Name" value={letterhead} onChange={(e) => setLetterhead(e.target.value)} /></div>
            <div><Label className="text-xs">Heading</Label><Input className="font-hindi h-8 text-xs mt-0.5" value={heading} onChange={(e) => setHeading(e.target.value)} /></div>
            <div><Label className="text-xs">To / सेवा में</Label><Textarea rows={3} className="font-hindi text-xs mt-0.5" value={toBlock} onChange={(e) => setToBlock(e.target.value)} /></div>
            <div><Label className="text-xs">Subject / विषय</Label><Input className="font-hindi h-8 text-xs mt-0.5" value={subject} onChange={(e) => setSubject(e.target.value)} /></div>
            <div><Label className="text-xs">Body / मुख्य संदेश</Label><Textarea rows={7} className="font-hindi text-xs mt-0.5" value={body} onChange={(e) => setBody(e.target.value)} /></div>
            <div><Label className="text-xs">Signature Block</Label><Textarea rows={4} className="font-hindi text-xs mt-0.5" value={signBlock} onChange={(e) => setSignBlock(e.target.value)} /></div>
            <div className="grid grid-cols-2 gap-2">
              <div><Label className="text-[11px]">Font ({fontSize}pt)</Label><input type="range" min={10} max={16} step={0.5} value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} className="w-full accent-blue-600" /></div>
              <div><Label className="text-[11px]">Spacing ({lineHeight})</Label><input type="range" min={1.3} max={2.1} step={0.1} value={lineHeight} onChange={(e) => setLineHeight(Number(e.target.value))} className="w-full accent-blue-600" /></div>
            </div>
            <div className="flex items-center justify-between pt-1">
              <span className="text-xs text-slate-700">Official Double Border Frame</span>
              <Switch checked={showBorder} onCheckedChange={setShowBorder} />
            </div>
          </aside>

          <main className="p-6 flex justify-center overflow-auto">
            <div style={{ width: "calc(210mm * 0.65)", height: "calc(297mm * 0.65)", flexShrink: 0 }}>
              <div style={{ transform: "scale(0.65)", transformOrigin: "top left", boxShadow: "0 18px 45px rgba(15,23,42,0.14)" }}>
                {renderDoc()}
              </div>
            </div>
          </main>
        </div>
      </div>

      <div className="hidden print:block print-only-root">{renderDoc()}</div>
    </>
  );
}
