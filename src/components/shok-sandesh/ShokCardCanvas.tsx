"use client";

import React from "react";
import { formatHindiDate, getHindiWeekday } from "@/lib/shok-sandesh/dates";
import { getTemplateMeta } from "@/lib/shok-sandesh/templates";
import type { CardsPerPage, ShokSandeshData, ShokSandeshStyle } from "@/lib/shok-sandesh/types";

function FloralCorner({
  color,
  flipX = false,
  flipY = false,
}: {
  color: string;
  flipX?: boolean;
  flipY?: boolean;
}) {
  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{
        display: "block",
        transform: `scale(${flipX ? -1 : 1}, ${flipY ? -1 : 1})`,
      }}
      aria-hidden="true"
    >
      <path d="M2 2H18C12 5 6 11 2 18V2Z" fill={color} fillOpacity="0.16" />
      <path d="M2 2H26C17 2 10 9 2 26V2" stroke={color} strokeWidth="1.4" />
      <path
        d="M8 8C13 6 16 10 14 14C10 16 6 13 8 8Z"
        fill={color}
        fillOpacity="0.72"
      />
      <circle cx="20" cy="6" r="1.8" fill={color} />
      <circle cx="6" cy="20" r="1.8" fill={color} />
      <path d="M14 14C20 14 24 10 28 4" stroke={color} strokeWidth="0.9" strokeLinecap="round" />
      <path d="M14 14C14 20 10 24 4 28" stroke={color} strokeWidth="0.9" strokeLinecap="round" />
    </svg>
  );
}

function GarlandTop({ color }: { color: string }) {
  return (
    <svg
      width="100%"
      height="14"
      viewBox="0 0 280 18"
      preserveAspectRatio="xMidYMid meet"
      xmlns="http://www.w3.org/2000/svg"
      className="block mx-auto"
      aria-hidden="true"
    >
      <path d="M8 4Q40 16 72 4Q106 16 140 4Q174 16 208 4Q240 16 272 4" fill="none" stroke={color} strokeWidth="1.1" />
      <circle cx="40" cy="11" r="2.2" fill={color} fillOpacity="0.75" />
      <circle cx="72" cy="4" r="1.8" fill={color} />
      <circle cx="106" cy="11" r="2.2" fill={color} fillOpacity="0.75" />
      <circle cx="140" cy="6" r="3" fill={color} />
      <circle cx="174" cy="11" r="2.2" fill={color} fillOpacity="0.75" />
      <circle cx="208" cy="4" r="1.8" fill={color} />
      <circle cx="240" cy="11" r="2.2" fill={color} fillOpacity="0.75" />
    </svg>
  );
}

function OrnateDivider({ color }: { color: string }) {
  return (
    <svg
      width="120"
      height="10"
      viewBox="0 0 120 12"
      xmlns="http://www.w3.org/2000/svg"
      style={{ display: "block", margin: "2mm auto" }}
      aria-hidden="true"
    >
      <line x1="2" y1="6" x2="46" y2="6" stroke={color} strokeWidth="0.8" />
      <polygon points="60,1 65,6 60,11 55,6" fill={color} />
      <circle cx="49" cy="6" r="1.4" fill={color} />
      <circle cx="71" cy="6" r="1.4" fill={color} />
      <line x1="74" y1="6" x2="118" y2="6" stroke={color} strokeWidth="0.8" />
    </svg>
  );
}

export function ShokCardUnit({
  data,
  style,
  cardsPerPage,
}: {
  data: ShokSandeshData;
  style: ShokSandeshStyle;
  cardsPerPage: CardsPerPage;
}) {
  const tpl = getTemplateMeta(style.templateSlug);
  const density = cardsPerPage === 1 ? 1.18 : cardsPerPage === 2 ? 0.96 : 0.72;
  const fs = (basePt: number) => `${(basePt * style.fontScale * density).toFixed(2)}pt`;
  const color = style.accentColor;

  const fontClass = style.fontFamily === "mangal" ? "font-mangal" : "font-hindi";
  const showInnerBorder =
    style.borderStyle === "double" ||
    style.borderStyle === "floral" ||
    style.borderStyle === "ornate";
  const showCorners =
    tpl.hasFloralCorners || style.borderStyle === "floral" || style.borderStyle === "ornate";

  const outerBorderStyle: React.CSSProperties =
    style.borderStyle === "none"
      ? { border: "none" }
      : style.borderStyle === "solid"
        ? { border: `${Math.max(1, style.borderWidth * 0.5)}mm solid ${color}` }
        : style.borderStyle === "ornate"
          ? { border: `${Math.max(1.2, style.borderWidth * 0.65)}mm double ${color}` }
          : { border: `${Math.max(1, style.borderWidth * 0.55)}mm solid ${color}` };

  const validPrograms = data.programs.filter(
    (p) => p.name.trim() || p.date.trim() || p.time.trim() || p.venue.trim()
  );

  const deathDay = data.deathDay?.trim() || getHindiWeekday(data.deathDate);
  const deathDateLabel = formatHindiDate(data.deathDate);
  const innerPad = Math.max(
    2.5,
    style.paddingMm * (cardsPerPage === 4 ? 0.55 : cardsPerPage === 2 ? 0.8 : 1.1)
  );

  return (
    <div
      className={fontClass}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        boxSizing: "border-box",
        backgroundColor: style.backgroundColor,
        color: "#0f172a",
        padding: cardsPerPage === 4 ? "1.6mm" : "2.2mm",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        ...outerBorderStyle,
      }}
    >
      <div
        style={{
          position: "relative",
          flex: 1,
          boxSizing: "border-box",
          border: showInnerBorder ? `0.35mm solid ${color}` : "none",
          padding: `${innerPad}mm`,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          textAlign: style.textAlign,
          lineHeight: style.lineHeight,
          overflow: "hidden",
        }}
      >
        {showCorners && (
          <>
            <div style={{ position: "absolute", top: "0.5mm", left: "0.5mm", pointerEvents: "none" }}>
              <FloralCorner color={color} />
            </div>
            <div style={{ position: "absolute", top: "0.5mm", right: "0.5mm", pointerEvents: "none" }}>
              <FloralCorner color={color} flipX />
            </div>
            <div style={{ position: "absolute", bottom: "0.5mm", left: "0.5mm", pointerEvents: "none" }}>
              <FloralCorner color={color} flipY />
            </div>
            <div style={{ position: "absolute", bottom: "0.5mm", right: "0.5mm", pointerEvents: "none" }}>
              <FloralCorner color={color} flipX flipY />
            </div>
          </>
        )}

        {/* Header */}
        <div style={{ position: "relative", zIndex: 1 }}>
          {tpl.hasGarlandTop && <GarlandTop color={color} />}
          {data.showOmSymbol && (
            <div
              style={{
                textAlign: "center",
                fontSize: fs(14),
                fontWeight: 700,
                color,
                lineHeight: 1.1,
                marginBottom: "0.8mm",
              }}
            >
              ॐ
            </div>
          )}
          {data.decorationImageUrl && (
            <div style={{ textAlign: "center", marginBottom: "1.2mm" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={data.decorationImageUrl}
                alt="Decoration"
                style={{
                  maxHeight: cardsPerPage === 4 ? "9mm" : "15mm",
                  maxWidth: "45mm",
                  objectFit: "contain",
                  display: "inline-block",
                }}
              />
            </div>
          )}
          <div style={{ textAlign: "center" }}>
            <div
              style={{
                display: tpl.hasArchHeader ? "inline-block" : "block",
                padding: tpl.hasArchHeader ? "1.2mm 6mm" : 0,
                borderRadius: tpl.hasArchHeader ? "999px 999px 6px 6px" : 0,
                backgroundColor: tpl.hasArchHeader ? color : "transparent",
                color: tpl.hasArchHeader ? "#ffffff" : color,
                fontSize: fs(18),
                fontWeight: 700,
                letterSpacing: "0.3px",
              }}
            >
              {data.topHeading}
            </div>
          </div>
          {data.subHeading && (
            <div
              style={{
                textAlign: "center",
                fontSize: fs(10.2),
                color: "#334155",
                marginTop: "1mm",
                fontWeight: 500,
              }}
            >
              {data.subHeading}
            </div>
          )}
          {data.showDivider && <OrnateDivider color={color} />}
        </div>

        {/* Main Body */}
        <div
          style={{
            position: "relative",
            zIndex: 1,
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: cardsPerPage === 4 ? "1.6mm" : "2.8mm",
            minHeight: 0,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "3.5mm",
              textAlign: data.portraitImageUrl ? "left" : "center",
            }}
          >
            {data.portraitImageUrl && (
              <div
                style={{
                  width: cardsPerPage === 4 ? "16mm" : cardsPerPage === 2 ? "22mm" : "30mm",
                  height: cardsPerPage === 4 ? "20mm" : cardsPerPage === 2 ? "27mm" : "36mm",
                  border: `0.45mm solid ${color}`,
                  padding: "0.6mm",
                  backgroundColor: "#ffffff",
                  flexShrink: 0,
                  overflow: "hidden",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={data.portraitImageUrl}
                  alt={data.deceasedName}
                  style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                />
              </div>
            )}
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontSize: fs(16.5),
                  fontWeight: 700,
                  color: "#0f172a",
                  lineHeight: 1.25,
                }}
              >
                {data.deceasedName}
              </div>
              <div style={{ fontSize: fs(9.8), color: "#334155", marginTop: "0.6mm" }}>
                {data.deceasedRelationLabel}: <strong>{data.guardianName}</strong>
                {data.age ? (
                  <>
                    {" "}
                    &nbsp;|&nbsp; उम्र: <strong>{data.age}</strong>
                  </>
                ) : null}
              </div>
              {data.villageAddress && (
                <div style={{ fontSize: fs(9.4), color: "#475569", marginTop: "0.5mm" }}>
                  पता: {data.villageAddress}
                </div>
              )}
              {deathDateLabel && (
                <div
                  style={{
                    fontSize: fs(9.4),
                    color,
                    fontWeight: 600,
                    marginTop: "0.5mm",
                  }}
                >
                  स्वर्गवास: {deathDateLabel}
                  {deathDay ? ` (${deathDay})` : ""}
                </div>
              )}
            </div>
          </div>

          <div
            style={{
              fontSize: fs(10.3),
              color: "#1e293b",
              textAlign: style.textAlign,
              whiteSpace: "pre-line",
              wordBreak: "break-word",
            }}
          >
            {data.mainMessage}
          </div>

          {validPrograms.length > 0 && (
            <div style={{ width: "100%", marginTop: "0.6mm" }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  fontSize: fs(8.8),
                  textAlign: "center",
                  color: "#0f172a",
                }}
              >
                <thead>
                  <tr style={{ backgroundColor: `${color}14` }}>
                    <th
                      style={{
                        border: `0.25mm solid ${color}88`,
                        padding: cardsPerPage === 4 ? "0.9mm 1.2mm" : "1.5mm 2mm",
                        color,
                        fontWeight: 700,
                      }}
                    >
                      कार्यक्रम
                    </th>
                    <th
                      style={{
                        border: `0.25mm solid ${color}88`,
                        padding: cardsPerPage === 4 ? "0.9mm 1.2mm" : "1.5mm 2mm",
                        color,
                        fontWeight: 700,
                      }}
                    >
                      तिथि एवं दिन
                    </th>
                    <th
                      style={{
                        border: `0.25mm solid ${color}88`,
                        padding: cardsPerPage === 4 ? "0.9mm 1.2mm" : "1.5mm 2mm",
                        color,
                        fontWeight: 700,
                      }}
                    >
                      समय / स्थान
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {validPrograms.map((p) => {
                    const dayLabel = p.day?.trim() || getHindiWeekday(p.date);
                    return (
                      <tr key={p.id}>
                        <td
                          style={{
                            border: `0.25mm solid ${color}66`,
                            padding: cardsPerPage === 4 ? "1mm 1.5mm" : "1.8mm 2.5mm",
                            fontWeight: 600,
                          }}
                        >
                          {p.name}
                        </td>
                        <td
                          style={{
                            border: `0.25mm solid ${color}66`,
                            padding: cardsPerPage === 4 ? "1mm 1.5mm" : "1.8mm 2.5mm",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {formatHindiDate(p.date)}
                          {dayLabel ? ` (${dayLabel})` : ""}
                        </td>
                        <td
                          style={{
                            border: `0.25mm solid ${color}66`,
                            padding: cardsPerPage === 4 ? "1mm 1.5mm" : "1.8mm 2.5mm",
                          }}
                        >
                          {p.time}
                          {p.venue ? (
                            <>
                              <br />
                              <span style={{ opacity: 0.85 }}>{p.venue}</span>
                            </>
                          ) : null}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {data.closingBlessing && (
            <div
              style={{
                fontSize: fs(9.2),
                color,
                fontWeight: 600,
                textAlign: "center",
              }}
            >
              {data.closingBlessing}
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          style={{
            position: "relative",
            zIndex: 1,
            borderTop: `0.25mm solid ${color}44`,
            paddingTop: cardsPerPage === 4 ? "1.2mm" : "2mm",
            marginTop: cardsPerPage === 4 ? "1.2mm" : "2mm",
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: fs(9.6), fontWeight: 700, color }}>{data.grievingFamilyTitle}</div>
          <div
            style={{
              fontSize: fs(8.8),
              color: "#1e293b",
              marginTop: "0.4mm",
              whiteSpace: "pre-line",
              wordBreak: "break-word",
            }}
          >
            {data.grievingFamilyNames}
          </div>
          {data.contactNumbers && (
            <div style={{ fontSize: fs(8.7), color: "#334155", marginTop: "0.8mm", fontWeight: 600 }}>
              संपर्क सूत्र: {data.contactNumbers}
            </div>
          )}
          {data.showPrintedBy && data.printedBy && (
            <div
              style={{
                fontSize: fs(7.2),
                color: "#64748b",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                marginTop: "0.8mm",
              }}
            >
              {data.printedBy}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function ShokA4Sheet({
  data,
  style,
  cardsPerPage,
  className = "",
}: {
  data: ShokSandeshData;
  style: ShokSandeshStyle;
  cardsPerPage: CardsPerPage;
  className?: string;
}) {
  const gridStyle: React.CSSProperties =
    cardsPerPage === 1
      ? { gridTemplateColumns: "1fr", gridTemplateRows: "1fr", padding: "6mm", gap: "0mm" }
      : cardsPerPage === 2
        ? { gridTemplateColumns: "1fr", gridTemplateRows: "1fr 1fr", padding: "5mm", gap: "5mm" }
        : { gridTemplateColumns: "1fr 1fr", gridTemplateRows: "1fr 1fr", padding: "4mm", gap: "4mm" };

  return (
    <div
      className={`a4-print-sheet ${className}`}
      style={{
        position: "relative",
        width: "210mm",
        height: "297mm",
        display: "grid",
        backgroundColor: "#ffffff",
        boxSizing: "border-box",
        overflow: "hidden",
        ...gridStyle,
      }}
    >
      {Array.from({ length: cardsPerPage }).map((_, idx) => (
        <div
          key={idx}
          style={{ minWidth: 0, minHeight: 0, width: "100%", height: "100%", position: "relative" }}
        >
          <ShokCardUnit data={data} style={style} cardsPerPage={cardsPerPage} />
        </div>
      ))}

      {style.showCutMarks && cardsPerPage >= 2 && (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: "148.5mm",
            borderTop: "0.25mm dashed #94a3b8",
            pointerEvents: "none",
            zIndex: 20,
          }}
        />
      )}
      {style.showCutMarks && cardsPerPage === 4 && (
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: "105mm",
            borderLeft: "0.25mm dashed #94a3b8",
            pointerEvents: "none",
            zIndex: 20,
          }}
        />
      )}
    </div>
  );
}
