"use client";

import React, { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { StudioHeader } from "@/components/layout/StudioHeader";
import { Input, Label, Select, Textarea } from "@/components/ui/form-controls";
import { validateImageUpload } from "@/lib/security/upload";
import { toast } from "sonner";

type ResumeTheme = "modern-blue" | "classic-bw" | "sidebar-dark";

interface EduRow {
  id: string;
  degree: string;
  institute: string;
  year: string;
  score: string;
}

interface ExpRow {
  id: string;
  role: string;
  company: string;
  period: string;
  details: string;
}

export function ResumeStudio({ isAuthenticated }: { isAuthenticated: boolean }) {
  const [theme, setTheme] = useState<ResumeTheme>("modern-blue");
  const [lang, setLang] = useState<"en" | "hi">("en");
  const [accentColor, setAccentColor] = useState("#1e3a8a");
  const [certifications, setCertifications] = useState("DCA (Diploma in Computer Applications) — 2023");
  const [hobbies, setHobbies] = useState("Reading, Computer Learning, Music");
  const [fullName, setFullName] = useState("ROHIT KUMAR");
  const [headline, setHeadline] = useState("Computer Operator & Office Assistant");
  const [phone, setPhone] = useState("+91 98XXXXXX01");
  const [email, setEmail] = useState("name@example.com");
  const [address, setAddress] = useState("Bhawanathpur, Garhwa, Jharkhand");
  const [summary, setSummary] = useState(
    "Dedicated and detail-oriented professional with strong skills in computer operations, MS Office, Hindi/English typing, and customer service."
  );
  const [skills, setSkills] = useState("MS Word, Excel, Hindi Typing, CorelDRAW, Internet & Email, Data Entry");
  const [languages, setLanguages] = useState("Hindi, English");
  const [personalDetails, setPersonalDetails] = useState("Father's Name: —\nDOB: —\nMarital Status: Single\nNationality: Indian");
  const [photoUrl, setPhotoUrl] = useState("");
  const [education, setEducation] = useState<EduRow[]>([
    { id: "e-1", degree: "12th (Intermediate)", institute: "State Board", year: "2022", score: "72%" },
    { id: "e-2", degree: "10th (Matriculation)", institute: "State Board", year: "2020", score: "78%" },
  ]);
  const [experience, setExperience] = useState<ExpRow[]>([
    { id: "x-1", role: "Computer Operator", company: "Digital Print Center", period: "2023 – Present", details: "Document typing, A4 card layout printing, online form submissions." },
  ]);

  const handlePhoto = (file: File | null) => {
    if (!file) return;
    const c = validateImageUpload(file);
    if (!c.valid) return toast.error(c.error ?? "Invalid image");
    const r = new FileReader();
    r.onload = () => typeof r.result === "string" && setPhotoUrl(r.result);
    r.readAsDataURL(file);
  };

  const accent = theme === "classic-bw" ? "#111827" : accentColor;
  const labels =
    lang === "hi"
      ? {
          objective: "उद्देश्य (Objective)",
          education: "शैक्षणिक योग्यता",
          experience: "कार्य अनुभव",
          skills: "तकनीकी कौशल",
          languages: "भाषाएँ",
          certs: "प्रमाण-पत्र / उपलब्धियाँ",
          personal: "व्यक्तिगत विवरण",
          hobbies: "रुचि (Hobbies)",
          declaration: "घोषणा",
          declText: "मैं घोषणा करता/करती हूँ कि ऊपर दी गई सभी जानकारी मेरी जानकारी के अनुसार पूर्णतः सत्य है।",
        }
      : {
          objective: "Career Objective",
          education: "Educational Qualification",
          experience: "Work Experience",
          skills: "Technical Skills",
          languages: "Languages Known",
          certs: "Certifications & Achievements",
          personal: "Personal Details",
          hobbies: "Hobbies & Interests",
          declaration: "Declaration",
          declText: "I hereby declare that the above information is true and correct to the best of my knowledge.",
        };

  const renderResume = () => (
    <div
      className="a4-print-sheet font-hindi bg-white box-border text-slate-900"
      style={{ width: "210mm", height: "297mm", padding: theme === "sidebar-dark" ? "0mm" : "12mm 14mm", overflow: "hidden" }}
    >
      {theme === "sidebar-dark" ? (
        <div className="grid grid-cols-[68mm_1fr] h-full">
          <div className="bg-slate-900 text-slate-100 p-6 flex flex-col gap-5">
            {photoUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photoUrl} alt={fullName} className="w-28 h-32 object-cover rounded-lg border-2 border-white/30 mx-auto" />
            )}
            <div>
              <h1 className="text-xl font-bold leading-tight">{fullName}</h1>
              <p className="text-xs text-blue-300 mt-1">{headline}</p>
            </div>
            <div className="space-y-1.5 text-[10px]">
              <h2 className="text-[11px] font-bold uppercase tracking-wider text-blue-300 border-b border-slate-700 pb-1">Contact</h2>
              <div>{phone}</div>
              <div className="break-all">{email}</div>
              <div>{address}</div>
            </div>
            <div className="space-y-1.5 text-[10px]">
              <h2 className="text-[11px] font-bold uppercase tracking-wider text-blue-300 border-b border-slate-700 pb-1">Skills</h2>
              <div className="flex flex-wrap gap-1">
                {skills.split(",").map((s) => s.trim()).filter(Boolean).map((s) => (
                  <span key={s} className="bg-slate-800 px-2 py-0.5 rounded text-[9px]">{s}</span>
                ))}
              </div>
            </div>
            <div className="space-y-1 text-[10px]">
              <h2 className="text-[11px] font-bold uppercase tracking-wider text-blue-300 border-b border-slate-700 pb-1">Languages</h2>
              <div>{languages}</div>
            </div>
            <div className="space-y-1 text-[10px]">
              <h2 className="text-[11px] font-bold uppercase tracking-wider text-blue-300 border-b border-slate-700 pb-1">Personal</h2>
              <div className="whitespace-pre-line leading-relaxed">{personalDetails}</div>
            </div>
          </div>

          <div className="p-7 space-y-5">
            <section>
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b-2 border-blue-700 pb-1 mb-2">Career Objective</h2>
              <p className="text-[11px] leading-relaxed text-slate-700">{summary}</p>
            </section>
            <section>
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b-2 border-blue-700 pb-1 mb-2">Education</h2>
              <div className="space-y-2">
                {education.map((e) => (
                  <div key={e.id} className="flex justify-between text-[11px]">
                    <div><strong>{e.degree}</strong> — {e.institute}</div>
                    <div className="text-slate-600 shrink-0">{e.year} {e.score ? `(${e.score})` : ""}</div>
                  </div>
                ))}
              </div>
            </section>
            <section>
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b-2 border-blue-700 pb-1 mb-2">Experience</h2>
              <div className="space-y-3">
                {experience.map((x) => (
                  <div key={x.id} className="text-[11px]">
                    <div className="flex justify-between">
                      <strong>{x.role} — {x.company}</strong>
                      <span className="text-slate-500">{x.period}</span>
                    </div>
                    <p className="text-slate-700 mt-0.5 leading-relaxed">{x.details}</p>
                  </div>
                ))}
              </div>
            </section>
            <section className="pt-8">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b-2 border-blue-700 pb-1 mb-2">Declaration</h2>
              <p className="text-[10.5px] text-slate-700">I hereby declare that all the information stated above is true to the best of my knowledge.</p>
              <div className="flex justify-between mt-8 text-[11px] font-semibold">
                <span>Date: ____________</span>
                <span>({fullName})</span>
              </div>
            </section>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 border-b-2 pb-4" style={{ borderColor: accent }}>
            <div>
              <h1 className="text-3xl font-bold tracking-tight" style={{ color: accent }}>{fullName}</h1>
              <p className="text-sm font-medium text-slate-600 mt-0.5">{headline}</p>
              <p className="text-xs text-slate-700 mt-2">{phone} &nbsp;|&nbsp; {email}</p>
              <p className="text-xs text-slate-600">{address}</p>
            </div>
            {photoUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photoUrl} alt={fullName} className="w-24 h-28 object-cover rounded border border-slate-300 shrink-0" />
            )}
          </div>

          <section>
            <h2 className="text-xs font-bold uppercase tracking-wider pb-1 border-b mb-2" style={{ color: accent, borderColor: `${accent}44` }}>
              {labels.objective}
            </h2>
            <p className="text-xs leading-relaxed text-slate-700">{summary}</p>
          </section>

          <section>
            <h2 className="text-xs font-bold uppercase tracking-wider pb-1 border-b mb-2" style={{ color: accent, borderColor: `${accent}44` }}>
              {labels.education}
            </h2>
            <table className="w-full text-xs border-collapse border border-slate-300">
              <thead className="bg-slate-100">
                <tr>
                  <th className="border border-slate-300 px-2.5 py-1.5 text-left">Qualification</th>
                  <th className="border border-slate-300 px-2.5 py-1.5 text-left">Board / University</th>
                  <th className="border border-slate-300 px-2.5 py-1.5 text-center">Year</th>
                  <th className="border border-slate-300 px-2.5 py-1.5 text-center">% / Grade</th>
                </tr>
              </thead>
              <tbody>
                {education.map((e) => (
                  <tr key={e.id}>
                    <td className="border border-slate-300 px-2.5 py-1.5 font-medium">{e.degree}</td>
                    <td className="border border-slate-300 px-2.5 py-1.5">{e.institute}</td>
                    <td className="border border-slate-300 px-2.5 py-1.5 text-center">{e.year}</td>
                    <td className="border border-slate-300 px-2.5 py-1.5 text-center">{e.score}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          {experience.length > 0 && (
            <section>
              <h2 className="text-xs font-bold uppercase tracking-wider pb-1 border-b mb-2" style={{ color: accent, borderColor: `${accent}44` }}>
                Work Experience
              </h2>
              <div className="space-y-2.5">
                {experience.map((x) => (
                  <div key={x.id} className="text-xs">
                    <div className="flex justify-between font-semibold">
                      <span>{x.role} — {x.company}</span>
                      <span className="text-slate-500">{x.period}</span>
                    </div>
                    <p className="text-slate-700 mt-0.5 leading-relaxed">{x.details}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          <div className="grid grid-cols-2 gap-6">
            <section>
              <h2 className="text-xs font-bold uppercase tracking-wider pb-1 border-b mb-2" style={{ color: accent, borderColor: `${accent}44` }}>
                Technical Skills
              </h2>
              <p className="text-xs text-slate-700 leading-relaxed">{skills}</p>
            </section>
            <section>
              <h2 className="text-xs font-bold uppercase tracking-wider pb-1 border-b mb-2" style={{ color: accent, borderColor: `${accent}44` }}>
                Languages Known
              </h2>
              <p className="text-xs text-slate-700">{languages}</p>
            </section>
          </div>

          {certifications.trim() && (
            <section>
              <h2 className="text-xs font-bold uppercase tracking-wider pb-1 border-b mb-2" style={{ color: accent, borderColor: `${accent}44` }}>
                {labels.certs}
              </h2>
              <p className="text-xs text-slate-700 whitespace-pre-line">{certifications}</p>
            </section>
          )}

          <div className="grid grid-cols-2 gap-6">
            <section>
              <h2 className="text-xs font-bold uppercase tracking-wider pb-1 border-b mb-2" style={{ color: accent, borderColor: `${accent}44` }}>
                {labels.personal}
              </h2>
              <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">{personalDetails}</p>
            </section>
            {hobbies.trim() && (
              <section>
                <h2 className="text-xs font-bold uppercase tracking-wider pb-1 border-b mb-2" style={{ color: accent, borderColor: `${accent}44` }}>
                  {labels.hobbies}
                </h2>
                <p className="text-xs text-slate-700">{hobbies}</p>
              </section>
            )}
          </div>

          <section className="pt-4">
            <h2 className="text-xs font-bold uppercase tracking-wider pb-1 border-b mb-2" style={{ color: accent, borderColor: `${accent}44` }}>
              {labels.declaration}
            </h2>
            <p className="text-xs text-slate-700">{labels.declText}</p>
            <div className="flex justify-between mt-10 text-xs font-bold">
              <span>Place: ___________ &nbsp;&nbsp; Date: ___________</span>
              <span>({fullName})</span>
            </div>
          </section>
        </div>
      )}
    </div>
  );

  return (
    <>
      <style media="print">{`
        @page { size: A4 portrait !important; margin: 0mm !important; }
        html, body, .print-only-root, .a4-print-sheet { width: 210mm !important; height: 297mm !important; }
      `}</style>
      <div className="no-print min-h-screen bg-slate-100 flex flex-col">
        <StudioHeader title="Resume & Bio-Data Maker" subtitle="ATS-Friendly A4 Portrait PDF" isAuthenticated={isAuthenticated} onPrint={() => window.print()} />

        <div className="flex-1 grid grid-cols-1 lg:grid-cols-[400px_1fr]">
          <aside className="bg-white border-r border-slate-200 p-4 space-y-3 overflow-y-auto lg:h-[calc(100vh-3.5rem)] lg:sticky lg:top-14">
            <div className="grid grid-cols-2 gap-2">
              <Select className="h-8 text-xs" value={theme} onChange={(e) => setTheme(e.target.value as ResumeTheme)}>
                <option value="modern-blue">Modern Header</option>
                <option value="classic-bw">Classic B&W (ATS)</option>
                <option value="sidebar-dark">Dark Sidebar Pro</option>
              </Select>
              <Select className="h-8 text-xs" value={lang} onChange={(e) => setLang(e.target.value as "en" | "hi")}>
                <option value="en">English Headings</option>
                <option value="hi">हिंदी Headings</option>
              </Select>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-600">Accent Color</span>
              <input type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="h-7 w-10 rounded border border-slate-200 cursor-pointer" />
            </div>
            <div><Label className="text-xs">Full Name</Label><Input className="font-hindi h-8 text-xs mt-1" value={fullName} onChange={(e) => setFullName(e.target.value)} /></div>
            <div><Label className="text-xs">Job Title / Headline</Label><Input className="h-8 text-xs mt-1" value={headline} onChange={(e) => setHeadline(e.target.value)} /></div>
            <div className="grid grid-cols-2 gap-2">
              <div><Label className="text-xs">Phone</Label><Input className="h-8 text-xs mt-1" value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
              <div><Label className="text-xs">Email</Label><Input className="h-8 text-xs mt-1" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
            </div>
            <div><Label className="text-xs">Address</Label><Input className="font-hindi h-8 text-xs mt-1" value={address} onChange={(e) => setAddress(e.target.value)} /></div>
            <div><Label className="text-xs">Objective / Summary</Label><Textarea rows={3} className="text-xs mt-1" value={summary} onChange={(e) => setSummary(e.target.value)} /></div>
            <div><Label className="text-xs">Skills (comma separated)</Label><Textarea rows={2} className="text-xs mt-1" value={skills} onChange={(e) => setSkills(e.target.value)} /></div>
            <div><Label className="text-xs">Languages</Label><Input className="h-8 text-xs mt-1" value={languages} onChange={(e) => setLanguages(e.target.value)} /></div>
            <div><Label className="text-xs">Certifications / Achievements</Label><Textarea rows={2} className="text-xs mt-1" value={certifications} onChange={(e) => setCertifications(e.target.value)} /></div>
            <div><Label className="text-xs">Hobbies / Interests</Label><Input className="h-8 text-xs mt-1" value={hobbies} onChange={(e) => setHobbies(e.target.value)} /></div>
            <div><Label className="text-xs">Personal Details</Label><Textarea rows={3} className="text-xs mt-1" value={personalDetails} onChange={(e) => setPersonalDetails(e.target.value)} /></div>
            <div><Label className="text-xs">Photo (Optional)</Label><input type="file" accept="image/*" onChange={(e) => handlePhoto(e.target.files?.[0] ?? null)} className="block w-full text-[11px] mt-1" /></div>

            <div className="pt-2 border-t border-slate-200 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-slate-700">Education</span>
                <button type="button" onClick={() => setEducation([...education, { id: `e-${Date.now()}`, degree: "", institute: "", year: "", score: "" }])} className="text-xs text-blue-600 inline-flex items-center gap-0.5 cursor-pointer">
                  <Plus className="h-3 w-3" /> Add
                </button>
              </div>
              {education.map((row) => (
                <div key={row.id} className="p-2 border border-slate-200 rounded-lg bg-slate-50 space-y-1.5">
                  <div className="flex gap-1">
                    <Input className="h-7 text-xs bg-white" placeholder="Degree" value={row.degree} onChange={(e) => setEducation(education.map((x) => x.id === row.id ? { ...x, degree: e.target.value } : x))} />
                    <button type="button" onClick={() => setEducation(education.filter((x) => x.id !== row.id))} className="text-slate-400 hover:text-red-600 cursor-pointer"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    <Input className="h-7 text-xs bg-white" placeholder="Board" value={row.institute} onChange={(e) => setEducation(education.map((x) => x.id === row.id ? { ...x, institute: e.target.value } : x))} />
                    <Input className="h-7 text-xs bg-white" placeholder="Year" value={row.year} onChange={(e) => setEducation(education.map((x) => x.id === row.id ? { ...x, year: e.target.value } : x))} />
                    <Input className="h-7 text-xs bg-white" placeholder="%" value={row.score} onChange={(e) => setEducation(education.map((x) => x.id === row.id ? { ...x, score: e.target.value } : x))} />
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-slate-200 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-slate-700">Experience</span>
                <button type="button" onClick={() => setExperience([...experience, { id: `x-${Date.now()}`, role: "", company: "", period: "", details: "" }])} className="text-xs text-blue-600 inline-flex items-center gap-0.5 cursor-pointer">
                  <Plus className="h-3 w-3" /> Add
                </button>
              </div>
              {experience.map((row) => (
                <div key={row.id} className="p-2 border border-slate-200 rounded-lg bg-slate-50 space-y-1.5">
                  <div className="flex gap-1">
                    <Input className="h-7 text-xs bg-white" placeholder="Role" value={row.role} onChange={(e) => setExperience(experience.map((x) => x.id === row.id ? { ...x, role: e.target.value } : x))} />
                    <button type="button" onClick={() => setExperience(experience.filter((x) => x.id !== row.id))} className="text-slate-400 hover:text-red-600 cursor-pointer"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                  <div className="grid grid-cols-2 gap-1">
                    <Input className="h-7 text-xs bg-white" placeholder="Company" value={row.company} onChange={(e) => setExperience(experience.map((x) => x.id === row.id ? { ...x, company: e.target.value } : x))} />
                    <Input className="h-7 text-xs bg-white" placeholder="Period" value={row.period} onChange={(e) => setExperience(experience.map((x) => x.id === row.id ? { ...x, period: e.target.value } : x))} />
                  </div>
                  <Textarea rows={2} className="text-xs bg-white" placeholder="Key work..." value={row.details} onChange={(e) => setExperience(experience.map((x) => x.id === row.id ? { ...x, details: e.target.value } : x))} />
                </div>
              ))}
            </div>
          </aside>

          <main className="p-6 flex justify-center overflow-auto">
            <div style={{ width: "calc(210mm * 0.65)", height: "calc(297mm * 0.65)", flexShrink: 0 }}>
              <div style={{ transform: "scale(0.65)", transformOrigin: "top left", boxShadow: "0 18px 45px rgba(15,23,42,0.14)" }}>
                {renderResume()}
              </div>
            </div>
          </main>
        </div>
      </div>

      <div className="hidden print:block print-only-root">{renderResume()}</div>
    </>
  );
}
