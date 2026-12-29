"use client";

import React from "react";
import {
  ACADEMIC_MONTHS,
  THEME_COLORS,
  type SchoolCardsPerPage,
  type SchoolFeeData,
  type SchoolFeeTheme,
  type SchoolPageOrientation,
} from "@/lib/school-fee/types";

function DefaultSchoolCrest({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 80 80" className="w-full h-full" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="40" cy="40" r="36" fill="#fff" stroke={color} strokeWidth="4" />
      <circle cx="40" cy="40" r="29" fill="#fef3c7" stroke={color} strokeWidth="1.8" />
      <path d="M40 16 L45 28 H35 Z" fill="#dc2626" />
      <rect x="37" y="28" width="6" height="16" rx="1" fill={color} />
      <path d="M22 46 Q31 41 40 46 Q49 41 58 46 V54 Q49 49 40 54 Q31 49 22 54 Z" fill="#fff" stroke={color} strokeWidth="1.8" />
      <path d="M16 58 Q40 66 64 58 L60 66 Q40 73 20 66 Z" fill={color} />
      <circle cx="19" cy="36" r="2.2" fill={color} />
      <circle cx="61" cy="36" r="2.2" fill={color} />
    </svg>
  );
}

function FeeCardUnit({
  data,
  theme,
  cardsPerPage,
  orientation,
}: {
  data: SchoolFeeData;
  theme: SchoolFeeTheme;
  cardsPerPage: SchoolCardsPerPage;
  orientation: SchoolPageOrientation;
}) {
  const c = THEME_COLORS[theme];
  const scale =
    orientation === "landscape"
      ? cardsPerPage === 1
        ? 0.72
        : cardsPerPage === 2
          ? 0.66
          : 0.43
      : cardsPerPage === 1
        ? 1.0
        : cardsPerPage === 2
          ? 0.68
          : 0.49;
  const pt = (v: number) => `${(v * scale).toFixed(2)}pt`;
  const mm = (v: number) => `${(v * scale).toFixed(2)}mm`;

  const noteLines = data.importantNotes
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 4);

  return (
    <div
      className="font-hindi"
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        background: "#ffffff",
        color: c.primary,
        border: `${cardsPerPage === 1 ? "0.9mm" : "0.55mm"} solid ${c.border}`,
        borderRadius: mm(4.5),
        overflow: "hidden",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      {/* Top School Header */}
      <div style={{ padding: `${mm(5)} ${mm(5)} ${mm(1.5)}`, position: "relative", zIndex: 2 }}>
        <div style={{ display: "flex", alignItems: "center", gap: mm(4) }}>
          <div style={{ width: mm(32), height: mm(32), flexShrink: 0 }}>
            {data.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={data.logoUrl}
                alt="School Logo"
                style={{ width: "100%", height: "100%", objectFit: "contain" }}
              />
            ) : (
              <DefaultSchoolCrest color={c.primary} />
            )}
          </div>
          <div style={{ flex: 1, textAlign: "center", minWidth: 0 }}>
            <div
              style={{
                fontSize: pt(26),
                fontWeight: 800,
                lineHeight: 1.08,
                color: c.primary,
              }}
            >
              {data.schoolName || "आदर्श पब्लिक स्कूल"}
            </div>
            {data.schoolLocation && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: mm(2.5),
                  marginTop: mm(1.5),
                }}
              >
                <span style={{ flex: 1, height: mm(1.4), borderTop: `0.5mm solid ${c.secondary}`, borderBottom: `0.5mm solid ${c.secondary}` }} />
                <span
                  style={{
                    background: c.primary,
                    color: "#fff",
                    borderRadius: "999px",
                    padding: `${mm(0.8)} ${mm(7)}`,
                    fontSize: pt(12.5),
                    fontWeight: 700,
                    lineHeight: 1.15,
                    whiteSpace: "nowrap",
                  }}
                >
                  {data.schoolLocation}
                </span>
                <span style={{ flex: 1, height: mm(1.4), borderTop: `0.5mm solid ${c.secondary}`, borderBottom: `0.5mm solid ${c.secondary}` }} />
              </div>
            )}
            {data.schoolAddress && (
              <div style={{ fontSize: pt(10.5), fontWeight: 700, marginTop: mm(1.4), color: c.primary }}>
                {data.schoolAddress}
              </div>
            )}
            {data.schoolContact && (
              <div style={{ fontSize: pt(10.5), fontWeight: 700, marginTop: mm(0.6), color: c.primary }}>
                ☎ संपर्क:- {data.schoolContact}
              </div>
            )}
          </div>
        </div>

        {/* FEE CARD Pill Banner */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: mm(2),
            marginTop: mm(3),
          }}
        >
          <span style={{ flex: 1, height: mm(2.2), borderTop: `0.9mm solid ${c.secondary}`, borderBottom: `0.6mm solid ${c.secondary}` }} />
          <div
            style={{
              background: c.primary,
              color: "#fff",
              borderRadius: "999px",
              padding: `${mm(1.5)} ${mm(14)}`,
              fontSize: pt(20),
              fontWeight: 800,
              letterSpacing: "0.08em",
              lineHeight: 1.05,
              border: `0.5mm solid #fff`,
              outline: `0.45mm solid ${c.primary}`,
            }}
          >
            FEE CARD
          </div>
          <span style={{ flex: 1, height: mm(2.2), borderTop: `0.9mm solid ${c.secondary}`, borderBottom: `0.6mm solid ${c.secondary}` }} />
        </div>
      </div>

      {/* Student Details Rounded Box */}
      <div style={{ padding: `0 ${mm(5)}`, position: "relative", zIndex: 2 }}>
        <div
          style={{
            border: `0.55mm solid ${c.border}`,
            borderRadius: mm(3.5),
            padding: `${mm(3)} ${mm(4.5)}`,
            fontSize: pt(11.5),
            fontWeight: 700,
            lineHeight: 1.75,
            color: c.primary,
          }}
        >
          <div style={{ display: "flex", alignItems: "baseline", gap: mm(2) }}>
            <span style={{ whiteSpace: "nowrap" }}>Student Name :</span>
            <span style={{ flex: 1, borderBottom: `0.4mm solid ${c.primary}`, minHeight: mm(4.2), paddingLeft: mm(1.5), color: "#0f172a" }}>
              {data.studentName}
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: mm(2) }}>
            <span style={{ whiteSpace: "nowrap" }}>Father&apos;s Name :</span>
            <span style={{ flex: 1, borderBottom: `0.4mm solid ${c.primary}`, minHeight: mm(4.2), paddingLeft: mm(1.5), color: "#0f172a" }}>
              {data.fatherName}
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: mm(4) }}>
            <div style={{ flex: 1, display: "flex", alignItems: "baseline", gap: mm(1.5) }}>
              <span style={{ whiteSpace: "nowrap" }}>Class :</span>
              <span style={{ flex: 1, borderBottom: `0.4mm solid ${c.primary}`, minHeight: mm(4.2), paddingLeft: mm(1.5), color: "#0f172a" }}>
                {data.studentClass}
              </span>
            </div>
            <div style={{ flex: 1, display: "flex", alignItems: "baseline", gap: mm(1.5) }}>
              <span style={{ whiteSpace: "nowrap" }}>Section :</span>
              <span style={{ flex: 1, borderBottom: `0.4mm solid ${c.primary}`, minHeight: mm(4.2), paddingLeft: mm(1.5), color: "#0f172a" }}>
                {data.section}
              </span>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: mm(4) }}>
            <div style={{ flex: 1, display: "flex", alignItems: "baseline", gap: mm(1.5) }}>
              <span style={{ whiteSpace: "nowrap" }}>Roll No. :</span>
              <span style={{ flex: 1, borderBottom: `0.4mm solid ${c.primary}`, minHeight: mm(4.2), paddingLeft: mm(1.5), color: "#0f172a" }}>
                {data.rollNo}
              </span>
            </div>
            <div style={{ flex: 1, display: "flex", alignItems: "baseline", gap: mm(1.5) }}>
              <span style={{ whiteSpace: "nowrap" }}>Admission No. :</span>
              <span style={{ flex: 1, borderBottom: `0.4mm solid ${c.primary}`, minHeight: mm(4.2), paddingLeft: mm(1.5), color: "#0f172a" }}>
                {data.admissionNo}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 12-Month Fee Ledger Table with Watermark */}
      <div style={{ padding: `${mm(2.8)} ${mm(5)}`, position: "relative", flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
        <div
          style={{
            position: "relative",
            flex: 1,
            border: `0.55mm solid ${c.border}`,
            borderRadius: mm(3),
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {data.showWatermark && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                pointerEvents: "none",
                opacity: 0.12,
                zIndex: 1,
              }}
            >
              <div style={{ width: mm(78), height: mm(78) }}>
                {data.logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={data.logoUrl}
                    alt=""
                    style={{ width: "100%", height: "100%", objectFit: "contain" }}
                  />
                ) : (
                  <DefaultSchoolCrest color={c.primary} />
                )}
              </div>
            </div>
          )}

          <table
            style={{
              width: "100%",
              height: "100%",
              borderCollapse: "collapse",
              fontSize: pt(10.8),
              position: "relative",
              zIndex: 2,
              color: c.primary,
            }}
          >
            <thead>
              <tr style={{ background: c.primary, color: "#fff" }}>
                <th style={{ width: "22%", padding: `${mm(1.8)} ${mm(2)}`, borderRight: "0.35mm solid #fff", fontWeight: 700, textAlign: "center" }}>
                  Month
                </th>
                <th style={{ width: "23%", padding: `${mm(1.8)} ${mm(2)}`, borderRight: "0.35mm solid #fff", fontWeight: 700, textAlign: "center" }}>
                  Fee Amount (₹)
                </th>
                <th style={{ width: "21%", padding: `${mm(1.8)} ${mm(2)}`, borderRight: "0.35mm solid #fff", fontWeight: 700, textAlign: "center" }}>
                  Receipt No.
                </th>
                <th style={{ width: "17%", padding: `${mm(1.8)} ${mm(2)}`, borderRight: "0.35mm solid #fff", fontWeight: 700, textAlign: "center" }}>
                  Date
                </th>
                <th style={{ width: "17%", padding: `${mm(1.8)} ${mm(2)}`, fontWeight: 700, textAlign: "center" }}>
                  Signature
                </th>
              </tr>
            </thead>
            <tbody>
              {ACADEMIC_MONTHS.map((month) => (
                <tr key={month}>
                  <td style={{ borderTop: `0.35mm solid ${c.border}`, borderRight: `0.35mm solid ${c.border}`, padding: `0 ${mm(2.8)}`, fontWeight: 700 }}>
                    {month}
                  </td>
                  <td style={{ borderTop: `0.35mm solid ${c.border}`, borderRight: `0.35mm solid ${c.border}` }} />
                  <td style={{ borderTop: `0.35mm solid ${c.border}`, borderRight: `0.35mm solid ${c.border}` }} />
                  <td style={{ borderTop: `0.35mm solid ${c.border}`, borderRight: `0.35mm solid ${c.border}` }} />
                  <td style={{ borderTop: `0.35mm solid ${c.border}` }} />
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom Note & Motto Boxes */}
      <div style={{ padding: `0 ${mm(5)} ${mm(1.5)}`, display: "flex", gap: mm(3), alignItems: "stretch", position: "relative", zIndex: 2 }}>
        <div
          style={{
            flex: 1.55,
            position: "relative",
            border: `0.4mm solid ${c.border}`,
            borderRadius: mm(3),
            padding: `${mm(3.8)} ${mm(3.5)} ${mm(2)}`,
            fontSize: pt(8.5),
            lineHeight: 1.38,
            color: c.primary,
          }}
        >
          <span
            style={{
              position: "absolute",
              top: mm(-2.6),
              left: mm(2.5),
              background: c.primary,
              color: "#fff",
              borderRadius: "999px",
              padding: `${mm(0.5)} ${mm(3.5)}`,
              fontSize: pt(8.5),
              fontWeight: 700,
              lineHeight: 1.2,
            }}
          >
            Important Note :
          </span>
          <ul style={{ margin: 0, paddingLeft: mm(3.5), fontWeight: 600 }}>
            {noteLines.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ul>
        </div>
        <div
          style={{
            flex: 1,
            border: `0.4mm solid ${c.secondary}`,
            background: c.softBg,
            borderRadius: mm(3),
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: mm(2.5),
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: pt(14.5), fontWeight: 800, color: c.primary, fontStyle: "italic" }}>
            {data.motto || "विद्या ही सर्वोत्तम धन है"}
          </div>
          <svg viewBox="0 0 120 12" style={{ width: "80%", height: mm(2.6), marginTop: mm(0.8) }} xmlns="http://www.w3.org/2000/svg">
            <path d="M4 10 Q60 0 116 7 Q62 5 4 10 Z" fill={c.primary} />
          </svg>
        </div>
      </div>

      {/* Signatures + Bottom Decorative Wave */}
      <div style={{ position: "relative", paddingTop: mm(7), paddingBottom: mm(7) }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            padding: `0 ${mm(10)}`,
            fontSize: pt(10.5),
            fontWeight: 800,
            position: "relative",
            zIndex: 3,
          }}
        >
          <div style={{ width: mm(44), borderTop: `0.45mm solid ${c.primary}`, textAlign: "center", paddingTop: mm(1) }}>
            {data.leftSignLabel || "Principal Sign."}
          </div>
          <div style={{ width: mm(44), borderTop: `0.45mm solid ${c.primary}`, textAlign: "center", paddingTop: mm(1) }}>
            {data.rightSignLabel || "Accountant Sign."}
          </div>
        </div>

        <svg
          viewBox="0 0 400 44"
          preserveAspectRatio="none"
          style={{ position: "absolute", bottom: 0, left: 0, width: "100%", height: mm(11), zIndex: 1 }}
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M0 16 Q110 44 220 20 T400 10 L400 44 L0 44 Z" fill={c.secondary} />
          <path d="M0 24 Q120 48 240 24 T400 16 L400 44 L0 44 Z" fill={c.primary} />
        </svg>
      </div>
    </div>
  );
}

function FeeReceiptUnit({
  data,
  theme,
  cardsPerPage,
  orientation,
}: {
  data: SchoolFeeData;
  theme: SchoolFeeTheme;
  cardsPerPage: SchoolCardsPerPage;
  orientation: SchoolPageOrientation;
}) {
  const c = THEME_COLORS[theme];
  const scale =
    orientation === "landscape"
      ? cardsPerPage === 1
        ? 0.72
        : cardsPerPage === 2
          ? 0.66
          : 0.43
      : cardsPerPage === 1
        ? 1.0
        : cardsPerPage === 2
          ? 0.68
          : 0.49;
  const pt = (v: number) => `${(v * scale).toFixed(2)}pt`;
  const mm = (v: number) => `${(v * scale).toFixed(2)}mm`;

  const numericAmounts = data.particulars
    .map((p) => Number(String(p.amount).replace(/[^0-9.]/g, "")))
    .filter((n) => !Number.isNaN(n) && n > 0);
  const totalAmount = numericAmounts.length > 0 ? numericAmounts.reduce((a, b) => a + b, 0) : null;

  return (
    <div
      className="font-hindi"
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        background: "#ffffff",
        color: theme === "bw" ? "#000000" : c.primary,
        border: `${cardsPerPage === 1 ? "0.7mm" : "0.45mm"} solid ${c.border}`,
        borderRadius: mm(2),
        padding: `${mm(4.5)} ${mm(5.5)}`,
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        overflow: "hidden",
      }}
    >
      {/* Header */}
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: mm(3.5) }}>
          <div style={{ width: mm(30), height: mm(30), flexShrink: 0 }}>
            {data.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={data.logoUrl} alt="School Logo" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
            ) : (
              <DefaultSchoolCrest color={c.primary} />
            )}
          </div>
          <div style={{ flex: 1, textAlign: "center" }}>
            <div style={{ fontSize: pt(22), fontWeight: 800, lineHeight: 1.15 }}>
              {data.schoolName || "आदर्श पब्लिक स्कूल"} {data.schoolLocation || ""}
            </div>
            {data.schoolAddress && (
              <div style={{ fontSize: pt(12), fontWeight: 700, marginTop: mm(1) }}>
                {data.schoolAddress}
              </div>
            )}
            {data.schoolContact && (
              <div style={{ fontSize: pt(12.5), fontWeight: 800, marginTop: mm(1) }}>
                संपर्क:- {data.schoolContact}
              </div>
            )}
          </div>
        </div>

        <div
          style={{
            textAlign: "center",
            fontSize: pt(16),
            fontWeight: 800,
            textDecoration: "underline",
            textUnderlineOffset: "3px",
            marginTop: mm(2.5),
            letterSpacing: "0.04em",
          }}
        >
          FEE RECEIPT
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: mm(8),
            marginTop: mm(3),
            fontSize: pt(12),
            fontWeight: 600,
          }}
        >
          <div style={{ flex: 1.2, display: "flex", alignItems: "baseline", gap: mm(1.5) }}>
            <span style={{ whiteSpace: "nowrap" }}>Receipt No.:</span>
            <span style={{ flex: 1, borderBottom: `0.4mm solid ${c.border}`, minHeight: mm(4.2), paddingLeft: mm(1) }}>
              {data.receiptNo}
            </span>
          </div>
          <div style={{ flex: 1, display: "flex", alignItems: "baseline", gap: mm(1.5) }}>
            <span style={{ whiteSpace: "nowrap" }}>Date:</span>
            <span style={{ flex: 1, borderBottom: `0.4mm solid ${c.border}`, minHeight: mm(4.2), paddingLeft: mm(1) }}>
              {data.receiptDate}
            </span>
          </div>
        </div>
      </div>

      {/* Student Details Box */}
      <div
        style={{
          border: `0.55mm solid ${c.border}`,
          borderRadius: mm(4.5),
          padding: `${mm(3.5)} ${mm(4.5)}`,
          fontSize: pt(12.5),
          lineHeight: 1.85,
          marginTop: mm(2.5),
        }}
      >
        <div style={{ display: "flex", alignItems: "baseline", gap: mm(1.5) }}>
          <span style={{ whiteSpace: "nowrap", fontWeight: 600 }}>Student Name:</span>
          <span style={{ flex: 1, borderBottom: `0.38mm solid ${c.border}`, minHeight: mm(4.5), paddingLeft: mm(1.5) }}>
            {data.studentName}
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "baseline", gap: mm(1.5) }}>
          <span style={{ whiteSpace: "nowrap", fontWeight: 600 }}>Father&apos;s Name:</span>
          <span style={{ flex: 1, borderBottom: `0.38mm solid ${c.border}`, minHeight: mm(4.5), paddingLeft: mm(1.5) }}>
            {data.fatherName}
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "baseline", gap: mm(5) }}>
          <div style={{ flex: 1, display: "flex", alignItems: "baseline", gap: mm(1.5) }}>
            <span style={{ whiteSpace: "nowrap", fontWeight: 600 }}>Class:</span>
            <span style={{ flex: 1, borderBottom: `0.38mm solid ${c.border}`, minHeight: mm(4.5), paddingLeft: mm(1.5) }}>
              {data.studentClass}
            </span>
          </div>
          <div style={{ flex: 1, display: "flex", alignItems: "baseline", gap: mm(1.5) }}>
            <span style={{ whiteSpace: "nowrap", fontWeight: 600 }}>Section:</span>
            <span style={{ flex: 1, borderBottom: `0.38mm solid ${c.border}`, minHeight: mm(4.5), paddingLeft: mm(1.5) }}>
              {data.section}
            </span>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "baseline", gap: mm(5) }}>
          <div style={{ flex: 1, display: "flex", alignItems: "baseline", gap: mm(1.5) }}>
            <span style={{ whiteSpace: "nowrap", fontWeight: 600 }}>Roll No.:</span>
            <span style={{ flex: 1, borderBottom: `0.38mm solid ${c.border}`, minHeight: mm(4.5), paddingLeft: mm(1.5) }}>
              {data.rollNo}
            </span>
          </div>
          <div style={{ flex: 1.2, display: "flex", alignItems: "baseline", gap: mm(1.5) }}>
            <span style={{ whiteSpace: "nowrap", fontWeight: 600 }}>For Month.:</span>
            <span style={{ flex: 1, borderBottom: `0.38mm solid ${c.border}`, minHeight: mm(4.5), paddingLeft: mm(1.5) }}>
              {data.forMonth}
            </span>
          </div>
        </div>
      </div>

      {/* Particulars Table */}
      <div style={{ flex: 1, marginTop: mm(3), display: "flex", flexDirection: "column", minHeight: 0 }}>
        <table
          style={{
            width: "100%",
            height: "100%",
            borderCollapse: "collapse",
            border: `0.55mm solid ${c.border}`,
            fontSize: pt(12),
          }}
        >
          <thead>
            <tr style={{ background: theme === "bw" ? "#fff" : c.primary, color: theme === "bw" ? "#000" : "#fff" }}>
              <th style={{ width: "56%", padding: `${mm(2)} ${mm(3)}`, border: `0.45mm solid ${c.border}`, fontWeight: 800, fontSize: pt(13.5), textAlign: "center" }}>
                Fee Particulars
              </th>
              <th style={{ width: "44%", padding: `${mm(2)} ${mm(3)}`, border: `0.45mm solid ${c.border}`, fontWeight: 800, fontSize: pt(13.5), textAlign: "center" }}>
                Amount
              </th>
            </tr>
          </thead>
          <tbody>
            {data.particulars.map((row) => (
              <tr key={row.id}>
                <td style={{ border: `0.35mm solid ${c.border}`, padding: `${mm(1.5)} ${mm(3)}`, fontWeight: 500 }}>
                  {row.label}
                </td>
                <td style={{ border: `0.35mm solid ${c.border}`, padding: `${mm(1.5)} ${mm(3)}`, textAlign: "right", fontWeight: 600 }}>
                  {row.amount ? `₹ ${row.amount}` : ""}
                </td>
              </tr>
            ))}
            <tr>
              <td
                style={{
                  borderTop: `0.55mm solid ${c.border}`,
                  borderLeft: "none",
                  borderBottom: "none",
                  borderRight: `0.55mm solid ${c.border}`,
                  padding: `${mm(2.8)} ${mm(5)}`,
                  textAlign: "right",
                  fontWeight: 800,
                  fontSize: pt(14.5),
                  textDecoration: "underline",
                  textUnderlineOffset: "2px",
                }}
              >
                Total Amount.
              </td>
              <td
                style={{
                  border: `0.9mm solid ${c.border}`,
                  padding: `${mm(2.8)} ${mm(3)}`,
                  textAlign: "right",
                  fontWeight: 800,
                  fontSize: pt(14.5),
                }}
              >
                {totalAmount !== null ? `₹ ${totalAmount.toFixed(0)}` : ""}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Footer Signatures */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          paddingTop: mm(14),
          fontSize: pt(14.5),
          fontWeight: 800,
        }}
      >
        <span>{data.leftSignLabel || "Principal Sign."}</span>
        <span>{data.rightSignLabel || "Recipient Sign."}</span>
      </div>
    </div>
  );
}

export function SchoolFeeA4Sheet({
  data,
  theme,
  cardsPerPage,
  orientation = "portrait",
  className = "",
}: {
  data: SchoolFeeData;
  theme: SchoolFeeTheme;
  cardsPerPage: SchoolCardsPerPage;
  orientation?: SchoolPageOrientation;
  className?: string;
}) {
  const isLandscape = orientation === "landscape";
  const sheetWidth = isLandscape ? "297mm" : "210mm";
  const sheetHeight = isLandscape ? "210mm" : "297mm";

  const gridStyle: React.CSSProperties =
    cardsPerPage === 1
      ? { gridTemplateColumns: "1fr", gridTemplateRows: "1fr", padding: "5mm", gap: "0mm" }
      : cardsPerPage === 2
        ? isLandscape
          ? { gridTemplateColumns: "1fr 1fr", gridTemplateRows: "1fr", padding: "5mm", gap: "6mm" }
          : { gridTemplateColumns: "1fr", gridTemplateRows: "1fr 1fr", padding: "5mm", gap: "6mm" }
        : { gridTemplateColumns: "1fr 1fr", gridTemplateRows: "1fr 1fr", padding: "4mm", gap: "5mm" };

  return (
    <div
      className={`a4-print-sheet ${className}`}
      style={{
        position: "relative",
        width: sheetWidth,
        height: sheetHeight,
        display: "grid",
        backgroundColor: "#ffffff",
        boxSizing: "border-box",
        overflow: "hidden",
        ...gridStyle,
      }}
    >
      {Array.from({ length: cardsPerPage }).map((_, i) => (
        <div key={i} style={{ minWidth: 0, minHeight: 0, width: "100%", height: "100%" }}>
          {data.mode === "fee-card" ? (
            <FeeCardUnit
              data={data}
              theme={theme}
              cardsPerPage={cardsPerPage}
              orientation={orientation}
            />
          ) : (
            <FeeReceiptUnit
              data={data}
              theme={theme}
              cardsPerPage={cardsPerPage}
              orientation={orientation}
            />
          )}
        </div>
      ))}

      {data.showCutMarks &&
        ((cardsPerPage === 2 && !isLandscape) || cardsPerPage === 4) && (
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: isLandscape ? "105mm" : "148.5mm",
              borderTop: "0.25mm dashed #94a3b8",
              pointerEvents: "none",
              zIndex: 20,
            }}
          />
        )}
      {data.showCutMarks &&
        ((cardsPerPage === 2 && isLandscape) || cardsPerPage === 4) && (
          <div
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              left: isLandscape ? "148.5mm" : "105mm",
              borderLeft: "0.25mm dashed #94a3b8",
              pointerEvents: "none",
              zIndex: 20,
            }}
          />
        )}
    </div>
  );
}
