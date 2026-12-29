"use client";

import React, { useState } from "react";
import { StudioHeader } from "@/components/layout/StudioHeader";
import { Input, Label, Select, Textarea } from "@/components/ui/form-controls";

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
  "bank-en": {
    label: "Bank Application (English)",
    heading: "APPLICATION TO BRANCH MANAGER",
    toBlock: "To,\nThe Branch Manager,\n[Bank Name],\n[Branch Name]",
    subject: "Request for [Account Update / ATM Card / Passbook / KYC].",
    body: "Respected Sir/Madam,\n\nI humbly request you to kindly process my request regarding [describe request] for my savings account number [Account Number] held in your branch.\n\nI have attached the required self-attested copies of my ID proof for your verification. Kindly do the needful at the earliest.",
    signBlock: "Yours faithfully,\nName: [Full Name]\nAccount No.: [Account Number]\nMobile: [Mobile Number]\nDate: 29/12/2026",
  },
  "affidavit-en": {
    label: "Self-Declaration / Affidavit",
    heading: "SELF DECLARATION",
    toBlock: "",
    subject: "",
    body: "I, [Full Name], S/o / D/o / W/o [Father/Husband Name], resident of [Full Address], do hereby solemnly affirm and declare as under:\n\n1. That I am a permanent resident of the address mentioned above.\n2. That all documents and details submitted by me are true and correct to the best of my knowledge.\n3. That I shall be solely responsible if any information is found incorrect in the future.",
    signBlock: "DEPONENT\nName: [Full Name]\nPlace: [Place]\nDate: 29/12/2026",
  },
} as const;

type DocKey = keyof typeof DOC_TEMPLATES;

export function DocumentGeneratorStudio({ isAuthenticated }: { isAuthenticated: boolean }) {
  const [tplKey, setTplKey] = useState<DocKey>("leave-hi");
  const [heading, setHeading] = useState<string>(DOC_TEMPLATES["leave-hi"].heading);
  const [toBlock, setToBlock] = useState<string>(DOC_TEMPLATES["leave-hi"].toBlock);
  const [subject, setSubject] = useState<string>(DOC_TEMPLATES["leave-hi"].subject);
  const [body, setBody] = useState<string>(DOC_TEMPLATES["leave-hi"].body);
  const [signBlock, setSignBlock] = useState<string>(DOC_TEMPLATES["leave-hi"].signBlock);
  const [fontSize, setFontSize] = useState(13);

  const loadTemplate = (key: DocKey) => {
    const t = DOC_TEMPLATES[key];
    setTplKey(key);
    setHeading(t.heading);
    setToBlock(t.toBlock);
    setSubject(t.subject);
    setBody(t.body);
    setSignBlock(t.signBlock);
  };

  const renderDoc = () => (
    <div
      className="a4-print-sheet font-hindi bg-white box-border text-slate-900"
      style={{ width: "210mm", height: "297mm", padding: "22mm 22mm", fontSize: `${fontSize}pt`, lineHeight: 1.7 }}
    >
      {heading && (
        <h1 className="text-center font-bold underline underline-offset-4 mb-7" style={{ fontSize: `${fontSize + 4}pt` }}>
          {heading}
        </h1>
      )}
      {toBlock && <div className="whitespace-pre-line mb-6">{toBlock}</div>}
      {subject && (
        <div className="font-bold mb-6">
          विषय / Subject: <span className="underline underline-offset-2">{subject}</span>
        </div>
      )}
      <div className="whitespace-pre-line text-justify mb-12">{body}</div>
      <div className="flex justify-end">
        <div className="whitespace-pre-line text-left min-w-[65mm]">{signBlock}</div>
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
        <StudioHeader title="Document Generator" subtitle="Hindi & English Applications, Letters & Declarations • A4 PDF" isAuthenticated={isAuthenticated} onPrint={() => window.print()} />

        <div className="flex-1 grid grid-cols-1 lg:grid-cols-[390px_1fr]">
          <aside className="bg-white border-r border-slate-200 p-4 space-y-3 overflow-y-auto lg:h-[calc(100vh-3.5rem)] lg:sticky lg:top-14">
            <div>
              <Label className="text-xs">Ready Template चुनें</Label>
              <Select className="font-hindi h-9 text-xs mt-1" value={tplKey} onChange={(e) => loadTemplate(e.target.value as DocKey)}>
                {(Object.keys(DOC_TEMPLATES) as DocKey[]).map((k) => (
                  <option key={k} value={k}>{DOC_TEMPLATES[k].label}</option>
                ))}
              </Select>
            </div>
            <div><Label className="text-xs">Heading</Label><Input className="font-hindi h-8 text-xs mt-1" value={heading} onChange={(e) => setHeading(e.target.value)} /></div>
            <div><Label className="text-xs">To / सेवा में</Label><Textarea rows={3} className="font-hindi text-xs mt-1" value={toBlock} onChange={(e) => setToBlock(e.target.value)} /></div>
            <div><Label className="text-xs">Subject / विषय</Label><Input className="font-hindi h-8 text-xs mt-1" value={subject} onChange={(e) => setSubject(e.target.value)} /></div>
            <div><Label className="text-xs">Body / मुख्य संदेश</Label><Textarea rows={8} className="font-hindi text-xs mt-1" value={body} onChange={(e) => setBody(e.target.value)} /></div>
            <div><Label className="text-xs">Signature Block</Label><Textarea rows={4} className="font-hindi text-xs mt-1" value={signBlock} onChange={(e) => setSignBlock(e.target.value)} /></div>
            <div>
              <Label className="text-xs">Font Size ({fontSize}pt)</Label>
              <input type="range" min={10} max={16} step={0.5} value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} className="w-full accent-blue-600 mt-1" />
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
