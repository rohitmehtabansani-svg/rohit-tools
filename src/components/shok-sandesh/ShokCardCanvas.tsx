"use client";

import React from "react";
import { formatNumericDate, getHindiWeekday } from "@/lib/shok-sandesh/dates";
import { getTemplateMeta } from "@/lib/shok-sandesh/templates";
import type { CardsPerPage, ShokSandeshData, ShokSandeshStyle } from "@/lib/shok-sandesh/types";

function VintageFloralCorner({
  flipX = false,
  flipY = false,
  sizeMm = 17,
}: {
  flipX?: boolean;
  flipY?: boolean;
  sizeMm?: number;
}) {
  return (
    <svg
      viewBox="0 0 80 80"
      style={{
        width: `${sizeMm}mm`,
        height: `${sizeMm}mm`,
        display: "block",
        transform: `scale(${flipX ? -1 : 1}, ${flipY ? -1 : 1})`,
      }}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M1 1 L76 1 Q50 8 42 20 Q28 14 20 42 Q8 50 1 76 Z"
        fill="#000"
        fillOpacity="0.06"
        stroke="#000"
        strokeWidth="1.8"
      />
      <path
        d="M4 4 Q28 6 44 4 Q24 18 18 44 Q6 28 4 4 Z"
        fill="none"
        stroke="#000"
        strokeWidth="1.4"
      />
      <path
        d="M10 10 C18 8 28 12 30 20 C22 18 18 22 20 30 C12 28 8 18 10 10 Z"
        fill="#fff"
        stroke="#000"
        strokeWidth="1.5"
      />
      <path d="M14 14 C22 14 26 20 26 26 C20 26 14 22 14 14 Z" fill="#000" />
      <circle cx="15" cy="15" r="2.2" fill="#fff" />
      <path d="M32 6 Q48 4 62 12 Q48 16 38 14 Z" fill="#fff" stroke="#000" strokeWidth="1.3" />
      <path d="M6 32 Q4 48 12 62 Q16 48 14 38 Z" fill="#fff" stroke="#000" strokeWidth="1.3" />
      <path d="M26 26 Q38 18 46 24 Q34 30 26 26 Z" fill="none" stroke="#000" strokeWidth="1.2" />
      <path d="M26 26 Q18 38 24 46 Q30 34 26 26 Z" fill="none" stroke="#000" strokeWidth="1.2" />
      <circle cx="48" cy="10" r="1.8" fill="#000" />
      <circle cx="10" cy="48" r="1.8" fill="#000" />
      <circle cx="66" cy="5" r="1.5" fill="#000" />
      <circle cx="5" cy="66" r="1.5" fill="#000" />
    </svg>
  );
}

function BoldBadgeCorner({
  flipX = false,
  flipY = false,
  sizeMm = 17,
}: {
  flipX?: boolean;
  flipY?: boolean;
  sizeMm?: number;
}) {
  return (
    <svg
      viewBox="0 0 80 80"
      style={{
        width: `${sizeMm}mm`,
        height: `${sizeMm}mm`,
        display: "block",
        transform: `scale(${flipX ? -1 : 1}, ${flipY ? -1 : 1})`,
      }}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path d="M0 0 L74 0 C54 14 40 28 32 32 C28 40 14 54 0 74 Z" fill="#000" />
      <path d="M7 7 L46 7 C34 15 26 23 22 28 C14 32 7 40 7 50 Z" fill="#fff" />
      <path d="M10 10 C22 10 30 14 34 18 C24 22 18 26 14 36 C11 26 10 18 10 10 Z" fill="#000" />
      <circle cx="19" cy="19" r="3" fill="#fff" />
      <path d="M40 7 C52 7 58 8 62 11 C50 15 44 19 39 24 C39 18 39 12 40 7 Z" fill="#fff" />
      <path d="M7 40 C7 52 8 58 11 62 C15 50 19 44 24 39 C18 39 12 39 7 40 Z" fill="#fff" />
      <path d="M27 27 Q42 22 48 30 Q36 36 27 27 Z" fill="#fff" />
      <path d="M27 27 Q22 42 30 48 Q36 36 27 27 Z" fill="#fff" />
    </svg>
  );
}

function FloralVineLine({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 110 20"
      style={{
        width: "100%",
        height: "5mm",
        display: "block",
        transform: `scaleX(${flip ? -1 : 1})`,
      }}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <line x1="2" y1="10" x2="72" y2="10" stroke="#000" strokeWidth="1.2" />
      <polygon points="108,10 101,7 103,10 101,13" fill="#000" />
      <line x1="88" y1="10" x2="102" y2="10" stroke="#000" strokeWidth="1" />
      <path
        d="M48 10 C52 4 58 4 58 10 C58 16 52 16 48 10 Z"
        fill="#fff"
        stroke="#000"
        strokeWidth="1.1"
      />
      <path
        d="M58 10 C62 4 68 4 68 10 C68 16 62 16 58 10 Z"
        fill="#fff"
        stroke="#000"
        strokeWidth="1.1"
      />
      <ellipse cx="38" cy="10" rx="5.5" ry="2.8" fill="#fff" stroke="#000" strokeWidth="1.1" />
      <path
        d="M68 10 C74 3 82 3 86 10 C82 17 74 17 68 10 Z"
        fill="#000"
        fillOpacity="0.14"
        stroke="#000"
        strokeWidth="1.2"
      />
      <circle cx="77" cy="10" r="2.2" fill="#000" />
      <path d="M18 6 Q24 10 18 14 Q28 11 32 10 Q28 9 18 6 Z" fill="#000" />
      <path d="M2 10 C6 7 10 7 12 10 C10 13 6 13 2 10 Z" fill="#000" />
    </svg>
  );
}

function VerticalPill({ chars, pt }: { chars: string[]; pt: (v: number) => string }) {
  return (
    <div
      style={{
        border: "0.35mm solid #000",
        borderRadius: "1.4mm",
        padding: "0.8mm 1.1mm",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontSize: pt(6.6),
        fontWeight: 700,
        lineHeight: 1.18,
        background: "#fff",
        flexShrink: 0,
      }}
    >
      {chars.map((c, i) => (
        <span key={i}>{c}</span>
      ))}
    </div>
  );
}

function ClassicPillCard({
  data,
  style,
  cardsPerPage,
  variant,
}: {
  data: ShokSandeshData;
  style: ShokSandeshStyle;
  cardsPerPage: CardsPerPage;
  variant: "pill-rows" | "simple-rows" | "floral-rows";
}) {
  const scale = (cardsPerPage === 1 ? 1.85 : cardsPerPage === 2 ? 1.28 : 1.0) * style.fontScale;
  const pt = (v: number) => `${(v * scale).toFixed(2)}pt`;
  const fontClass = style.fontFamily === "mangal" ? "font-mangal" : "font-hindi";
  const cornerSize = cardsPerPage === 1 ? 30 : cardsPerPage === 2 ? 22 : 16;
  const showCorners = variant === "pill-rows" || variant === "floral-rows";
  const deathDay = data.deathDay?.trim() || getHindiWeekday(data.deathDate);
  const deathDateStr = formatNumericDate(data.deathDate).replace(/\//g, ".");
  const validPrograms = data.programs.filter((p) => p.name.trim() || p.date.trim());

  return (
    <div
      className={fontClass}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        boxSizing: "border-box",
        background: "#ffffff",
        color: "#000000",
        border: `${cardsPerPage === 1 ? "1.3mm" : "0.75mm"} solid #000000`,
        padding: cardsPerPage === 1 ? "1.6mm" : "0.9mm",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div
        style={{
          position: "relative",
          flex: 1,
          boxSizing: "border-box",
          border: `${cardsPerPage === 1 ? "0.45mm" : "0.3mm"} solid #000000`,
          padding: cardsPerPage === 1 ? "7mm 11mm 5mm" : "3.2mm 5.5mm 2.2mm",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          overflow: "hidden",
        }}
      >
        {showCorners && (
          <>
            <div style={{ position: "absolute", top: 0, left: 0, pointerEvents: "none" }}>
              <VintageFloralCorner sizeMm={cornerSize} />
            </div>
            <div style={{ position: "absolute", top: 0, right: 0, pointerEvents: "none" }}>
              <VintageFloralCorner flipX sizeMm={cornerSize} />
            </div>
            <div style={{ position: "absolute", bottom: 0, left: 0, pointerEvents: "none" }}>
              <VintageFloralCorner flipY sizeMm={cornerSize} />
            </div>
            <div style={{ position: "absolute", bottom: 0, right: 0, pointerEvents: "none" }}>
              <VintageFloralCorner flipX flipY sizeMm={cornerSize} />
            </div>
          </>
        )}

        {/* Top Pill Header */}
        <div style={{ position: "relative", zIndex: 2, textAlign: "center" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              border: `${cardsPerPage === 1 ? "2.4mm" : "1.2mm"} solid #000000`,
              borderLeftWidth: cardsPerPage === 1 ? "6mm" : "3.4mm",
              borderRightWidth: cardsPerPage === 1 ? "6mm" : "3.4mm",
              borderRadius: "999px",
              background: "#ffffff",
              padding: cardsPerPage === 1 ? "1.8mm 10mm" : "0.8mm 5.5mm",
              fontSize: pt(13.5),
              fontWeight: 700,
              lineHeight: 1.15,
              color: "#000000",
            }}
          >
            शोक संदेश
          </div>
        </div>

        {/* Addressee & Message */}
        <div style={{ position: "relative", zIndex: 2, marginTop: cardsPerPage === 1 ? "2mm" : "1mm" }}>
          {data.showAddressBlank && (
            <div
              style={{
                fontSize: pt(8.6),
                lineHeight: 1.3,
                marginBottom: cardsPerPage === 1 ? "2.2mm" : "1mm",
              }}
            >
              <div style={{ paddingLeft: cardsPerPage === 1 ? "4mm" : "2.5mm" }}>मान्यवर,</div>
              <div
                style={{
                  display: "flex",
                  alignItems: "baseline",
                  gap: "1.5mm",
                  paddingLeft: cardsPerPage === 1 ? "16mm" : "8mm",
                }}
              >
                <span style={{ whiteSpace: "nowrap" }}>श्री / श्रीमती</span>
                <span style={{ flex: 1.6, borderBottom: "0.3mm dotted #000", minWidth: "10mm" }} />
                <span style={{ whiteSpace: "nowrap" }}>पता</span>
                <span style={{ flex: 1, borderBottom: "0.3mm dotted #000", minWidth: "8mm" }} />
              </div>
            </div>
          )}

          <div style={{ display: "flex", alignItems: "center", gap: "3mm" }}>
            {data.portraitImageUrl && (
              <div
                style={{
                  width: cardsPerPage === 1 ? "28mm" : "16mm",
                  height: cardsPerPage === 1 ? "34mm" : "20mm",
                  border: "0.35mm solid #000",
                  padding: "0.4mm",
                  flexShrink: 0,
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
            <div style={{ fontSize: pt(8.7), lineHeight: 1.48, textAlign: "left", flex: 1 }}>
              <div style={{ textIndent: cardsPerPage === 1 ? "14mm" : "8mm" }}>
                {data.customOpening?.trim() ? (
                  data.customOpening
                ) : (
                  <>
                    बड़े दुःख के साथ कहना पड़ रहा है कि मेरे {data.relation || "पिता"}{" "}
                    <strong>{data.deceasedName}</strong> का दिनांक &ndash;{" "}
                    <strong>{deathDateStr}</strong>, दिन&ndash; <strong>{deathDay}</strong> को
                    स्वर्गवास हो गया है।
                  </>
                )}
              </div>
              <div
                style={{
                  textIndent: cardsPerPage === 1 ? "24mm" : "14mm",
                  marginTop: "0.5mm",
                }}
              >
                {data.customClosing?.trim() ||
                  "अतः आप सभी महानुभावों से आग्रह है कि मृत आत्मा की शांति के लिए निम्नलिखित कार्यक्रम में सम्मिलित होकर हमें कृतार्थ करें।"}
              </div>
            </div>
          </div>
        </div>

        {/* Ornamental Program Divider */}
        <div
          style={{
            position: "relative",
            zIndex: 2,
            display: "flex",
            alignItems: "center",
            gap: "2mm",
            margin: cardsPerPage === 1 ? "1.5mm 4mm" : "0.6mm 2mm",
          }}
        >
          <div style={{ flex: 1 }}>
            <FloralVineLine flip />
          </div>
          <div
            style={{
              border: "0.4mm solid #000",
              borderRadius: "999px",
              padding: cardsPerPage === 1 ? "0.6mm 7mm" : "0.3mm 3.5mm",
              fontSize: pt(9.6),
              fontWeight: 700,
              lineHeight: 1.15,
              whiteSpace: "nowrap",
            }}
          >
            कार्यक्रम
          </div>
          <div style={{ flex: 1 }}>
            <FloralVineLine />
          </div>
        </div>

        {/* Clean Row-wise Program List (laser-aligned borderless table) */}
        <div
          style={{
            position: "relative",
            zIndex: 2,
            margin: cardsPerPage === 1 ? "1mm 0" : "0.3mm 0",
            display: "flex",
            justifyContent: "center",
          }}
        >
          <table style={{ borderCollapse: "collapse", fontSize: pt(8.5), lineHeight: 1.4 }}>
            <tbody>
              {validPrograms.map((p) => {
                const d = formatNumericDate(p.date).replace(/\//g, " / ");
                const day = p.day?.trim() || getHindiWeekday(p.date);
                return (
                  <tr key={p.id}>
                    <td style={{ textAlign: "left", whiteSpace: "nowrap", padding: "0.2mm 1.6mm 0.2mm 0" }}>
                      दिनांक &ndash; <strong>{d}</strong>
                    </td>
                    <td style={{ textAlign: "left", whiteSpace: "nowrap", padding: "0.2mm 1.6mm" }}>
                      &ndash; दिन&ndash;{day}
                    </td>
                    <td
                      style={{
                        textAlign: "left",
                        whiteSpace: "nowrap",
                        padding: "0.2mm 0 0.2mm 1.6mm",
                        fontWeight: 700,
                      }}
                    >
                      &ndash; {p.name}
                      {p.time?.trim() ? (
                        <span style={{ fontSize: pt(7.2), fontWeight: 500 }}> ({p.time})</span>
                      ) : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Bottom Split Footer */}
        <div
          style={{
            position: "relative",
            zIndex: 2,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            gap: "4mm",
            padding: `0 ${cardsPerPage === 1 ? "8mm" : "4.5mm"}`,
            marginTop: cardsPerPage === 1 ? "2mm" : "0.8mm",
          }}
        >
          <div style={{ textAlign: "left", fontSize: pt(8.2), lineHeight: 1.38, maxWidth: "52%" }}>
            <div style={{ fontWeight: 700, textDecoration: "underline", textUnderlineOffset: "1.5px", marginBottom: "0.4mm" }}>
              शोकाकुल
            </div>
            <div style={{ whiteSpace: "pre-line" }}>{data.shokakulNames}</div>
          </div>
          <div style={{ textAlign: "right", fontSize: pt(8.2), lineHeight: 1.38, maxWidth: "46%" }}>
            <div style={{ fontWeight: 700, textDecoration: "underline", textUnderlineOffset: "1.5px", marginBottom: "0.4mm" }}>
              प्रेषक
            </div>
            <div style={{ fontWeight: 700, fontSize: pt(9.2) }}>{data.senderName}</div>
            {data.senderAddress && <div>{data.senderAddress}</div>}
            {data.senderMobile && <div style={{ fontWeight: 700 }}>मो0: {data.senderMobile}</div>}
          </div>
        </div>

        {style.showPrintedBy && data.printedBy && (
          <div
            style={{
              position: "relative",
              zIndex: 2,
              textAlign: "center",
              fontSize: pt(5.8),
              fontWeight: 600,
              color: "#111",
              marginTop: "0.6mm",
              lineHeight: 1,
            }}
          >
            {data.printedBy}
          </div>
        )}
      </div>
    </div>
  );
}

function BadgeColsCard({
  data,
  style,
  cardsPerPage,
  maxCols,
}: {
  data: ShokSandeshData;
  style: ShokSandeshStyle;
  cardsPerPage: CardsPerPage;
  maxCols: 3 | 4;
}) {
  const scale = (cardsPerPage === 1 ? 1.85 : cardsPerPage === 2 ? 1.28 : 1.0) * style.fontScale;
  const pt = (v: number) => `${(v * scale).toFixed(2)}pt`;
  const fontClass = style.fontFamily === "mangal" ? "font-mangal" : "font-hindi";
  const cornerSize = cardsPerPage === 1 ? 30 : cardsPerPage === 2 ? 22 : 16;
  const deathDay = data.deathDay?.trim() || getHindiWeekday(data.deathDate);
  const deathDateStr = formatNumericDate(data.deathDate);
  const validPrograms = data.programs
    .filter((p) => p.name.trim() || p.date.trim())
    .slice(0, maxCols);

  return (
    <div
      className={fontClass}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        boxSizing: "border-box",
        background: "#ffffff",
        color: "#000000",
        paddingTop: cardsPerPage === 1 ? "4mm" : "2.2mm",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Black Notched Top Badge sitting ON the border */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 10,
          background: "#000000",
          color: "#ffffff",
          border: "0.5mm solid #000000",
          outline: "0.35mm solid #ffffff",
          outlineOffset: "-1.1mm",
          borderRadius: "1.6mm",
          padding: cardsPerPage === 1 ? "1.6mm 10mm" : "0.7mm 5.2mm",
          fontSize: pt(11.8),
          fontWeight: 700,
          lineHeight: 1.1,
          whiteSpace: "nowrap",
        }}
      >
        शोक सन्देश
      </div>

      <div
        style={{
          position: "relative",
          flex: 1,
          boxSizing: "border-box",
          border: `${cardsPerPage === 1 ? "1.6mm" : "0.9mm"} solid #000000`,
          padding: cardsPerPage === 1 ? "1.6mm" : "0.9mm",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "relative",
            flex: 1,
            boxSizing: "border-box",
            border: `${cardsPerPage === 1 ? "0.45mm" : "0.3mm"} solid #000000`,
            padding: cardsPerPage === 1 ? "7mm 9mm 4mm" : "3.6mm 4.8mm 1.8mm",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            overflow: "hidden",
          }}
        >
          <div style={{ position: "absolute", top: 0, left: 0, pointerEvents: "none" }}>
            <BoldBadgeCorner sizeMm={cornerSize} />
          </div>
          <div style={{ position: "absolute", top: 0, right: 0, pointerEvents: "none" }}>
            <BoldBadgeCorner flipX sizeMm={cornerSize} />
          </div>
          <div style={{ position: "absolute", bottom: 0, left: 0, pointerEvents: "none" }}>
            <BoldBadgeCorner flipY sizeMm={cornerSize} />
          </div>
          <div style={{ position: "absolute", bottom: 0, right: 0, pointerEvents: "none" }}>
            <BoldBadgeCorner flipX flipY sizeMm={cornerSize} />
          </div>

          {data.showAddressBlank ? (
            <div
              style={{
                position: "relative",
                zIndex: 2,
                margin: `0 ${cardsPerPage === 1 ? "22mm" : "12mm"}`,
                border: "0.38mm solid #000",
                borderRadius: "3mm",
                padding: cardsPerPage === 1 ? "2mm 5mm" : "1mm 3mm",
                display: "flex",
                alignItems: "baseline",
                gap: "1.5mm",
                fontSize: pt(8.6),
              }}
            >
              <span style={{ whiteSpace: "nowrap" }}>श्री/श्रीमती</span>
              <span style={{ flex: 1, borderBottom: "0.35mm dotted #000" }} />
            </div>
          ) : (
            <div style={{ height: "2mm" }} />
          )}

          <div
            style={{
              position: "relative",
              zIndex: 2,
              fontSize: pt(8.5),
              lineHeight: 1.45,
              marginTop: cardsPerPage === 1 ? "1.5mm" : "0.8mm",
            }}
          >
            <div style={{ paddingLeft: cardsPerPage === 1 ? "8mm" : "4.5mm" }}>मान्यवर,</div>
            <div style={{ textAlign: "center", padding: `0 ${cardsPerPage === 1 ? "6mm" : "2mm"}` }}>
              {data.customOpening?.trim() ? (
                data.customOpening
              ) : (
                <>
                  बड़े ही दुःख के साथ सूचित करना पड़ रहा है कि हमारे {data.relation || "पिता"}{" "}
                  <strong>{data.deceasedName}</strong> का स्वर्गवास दिनांक{" "}
                  <strong>{deathDateStr}</strong> दिन&ndash;<strong>{deathDay}</strong> को हो गया
                  है, जिनकी दिवंगत आत्मा की शांति हेतु
                </>
              )}
            </div>
          </div>

          {/* 3 or 4 Side-by-Side Ceremony Columns */}
          <div
            style={{
              position: "relative",
              zIndex: 2,
              display: "flex",
              justifyContent: "space-around",
              alignItems: "flex-start",
              gap: "1.2mm",
              margin: cardsPerPage === 1 ? "2mm 2mm" : "0.8mm 1mm",
            }}
          >
            {validPrograms.map((p) => {
              const d = formatNumericDate(p.date);
              const day = p.day?.trim() || getHindiWeekday(p.date);
              return (
                <div key={p.id} style={{ flex: 1, textAlign: "center", minWidth: 0, padding: "0 1mm" }}>
                  <div
                    style={{
                      fontSize: pt(8.8),
                      fontWeight: 700,
                      textDecoration: "underline",
                      textUnderlineOffset: "1.8px",
                      whiteSpace: "nowrap",
                    }}
                  >
                    !! {p.name} !!
                  </div>
                  <div style={{ fontSize: pt(7.6), marginTop: "0.9mm", fontWeight: 600, whiteSpace: "nowrap" }}>
                    {d}
                  </div>
                  <div style={{ fontSize: pt(7.4), marginTop: "0.3mm" }}>दिन&ndash;{day}</div>
                  {p.time?.trim() && (
                    <div style={{ fontSize: pt(6.6), marginTop: "0.3mm" }}>{p.time}</div>
                  )}
                </div>
              );
            })}
          </div>

          <div
            style={{
              position: "relative",
              zIndex: 2,
              textAlign: "center",
              fontSize: pt(8.3),
              lineHeight: 1.42,
              padding: `0 ${cardsPerPage === 1 ? "8mm" : "3mm"}`,
            }}
          >
            <div>को होना सुनिश्चित किया गया है।</div>
            <div style={{ marginTop: "0.5mm" }}>
              {data.customClosing?.trim() ||
                "अतः आप महानुभाव से निवेदन है कि उक्त तिथि पर पधार कर उनकी दिवंगत आत्मा की शांति हेतु ईश्वर से प्रार्थना करें।"}
            </div>
          </div>

          {/* Footer with Vertical Pills & Triple Center Lines */}
          <div
            style={{
              position: "relative",
              zIndex: 2,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "2.5mm",
              padding: `0 ${cardsPerPage === 1 ? "14mm" : "7.5mm"}`,
              marginTop: cardsPerPage === 1 ? "2mm" : "0.8mm",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "2mm", flex: 1.2, minWidth: 0 }}>
              <VerticalPill chars={["शो", "का", "कु", "ल"]} pt={pt} />
              <div style={{ fontSize: pt(7.2), lineHeight: 1.35, textAlign: "left", minWidth: 0 }}>
                <div style={{ whiteSpace: "pre-line" }}>{data.shokakulNames}</div>
                {style.showPrintedBy && data.printedBy && (
                  <div style={{ fontSize: pt(5.5), fontWeight: 600, marginTop: "0.8mm", opacity: 0.9 }}>
                    प्रिन्टेड:- {data.printedBy}
                  </div>
                )}
              </div>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.8mm",
                height: cardsPerPage === 1 ? "20mm" : "12mm",
                flexShrink: 0,
              }}
            >
              <span style={{ display: "block", width: "0.25mm", height: "75%", background: "#000" }} />
              <span style={{ display: "block", width: "0.35mm", height: "100%", background: "#000" }} />
              <span style={{ display: "block", width: "0.25mm", height: "75%", background: "#000" }} />
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "flex-end",
                gap: "2mm",
                flex: 1,
                minWidth: 0,
              }}
            >
              <div style={{ textAlign: "right", fontSize: pt(7.6), lineHeight: 1.35, minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: pt(9.8) }}>{data.senderName}</div>
                {data.senderAddress && <div>{data.senderAddress}</div>}
                {data.senderMobile && <div style={{ fontWeight: 700 }}>मो0: {data.senderMobile}</div>}
              </div>
              <VerticalPill chars={["भ", "व", "दी", "य"]} pt={pt} />
            </div>
          </div>
        </div>
      </div>
    </div>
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
  if (tpl.layoutKind === "badge-cols") {
    return (
      <BadgeColsCard
        data={data}
        style={style}
        cardsPerPage={cardsPerPage}
        maxCols={style.templateSlug === "badge-three-col" ? 3 : 4}
      />
    );
  }
  return (
    <ClassicPillCard
      data={data}
      style={style}
      cardsPerPage={cardsPerPage}
      variant={tpl.layoutKind}
    />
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
        : { gridTemplateColumns: "1fr 1fr", gridTemplateRows: "1fr 1fr", padding: "4mm", gap: "5mm" };

  return (
    <div
      className={`a4-print-sheet ${className}`}
      style={{
        position: "relative",
        width: "297mm",
        height: "210mm",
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
            top: "105mm",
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
            left: "148.5mm",
            borderLeft: "0.25mm dashed #94a3b8",
            pointerEvents: "none",
            zIndex: 20,
          }}
        />
      )}
    </div>
  );
}
