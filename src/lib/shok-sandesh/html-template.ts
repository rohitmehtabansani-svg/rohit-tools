import { formatHindiDate, getHindiWeekday } from "./dates";
import { getTemplateMeta } from "./templates";
import type { CardsPerPage, ShokSandeshData, ShokSandeshStyle } from "./types";

function escapeHtml(raw: string): string {
  return String(raw ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeImageSrc(src: string | undefined): string {
  if (!src) return "";
  const trimmed = src.trim();
  if (
    trimmed.startsWith("data:image/") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("/")
  ) {
    return escapeHtml(trimmed);
  }
  return "";
}

function floralCornerSvg(color: string, flipX = false, flipY = false): string {
  const sx = flipX ? -1 : 1;
  const sy = flipY ? -1 : 1;
  return `<svg width="26" height="26" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" style="display:block;transform:scale(${sx},${sy});">
    <path d="M2 2H18C12 5 6 11 2 18V2Z" fill="${color}" fill-opacity="0.16"/>
    <path d="M2 2H26C17 2 10 9 2 26V2" stroke="${color}" stroke-width="1.4"/>
    <path d="M8 8C13 6 16 10 14 14C10 16 6 13 8 8Z" fill="${color}" fill-opacity="0.72"/>
    <circle cx="20" cy="6" r="1.8" fill="${color}"/>
    <circle cx="6" cy="20" r="1.8" fill="${color}"/>
    <path d="M14 14C20 14 24 10 28 4" stroke="${color}" stroke-width="0.9" stroke-linecap="round"/>
    <path d="M14 14C14 20 10 24 4 28" stroke="${color}" stroke-width="0.9" stroke-linecap="round"/>
  </svg>`;
}

function garlandSvg(color: string): string {
  return `<svg width="100%" height="14" viewBox="0 0 280 18" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" style="display:block;margin:0 auto;">
    <path d="M8 4Q40 16 72 4Q106 16 140 4Q174 16 208 4Q240 16 272 4" fill="none" stroke="${color}" stroke-width="1.1"/>
    <circle cx="40" cy="11" r="2.2" fill="${color}" fill-opacity="0.75"/>
    <circle cx="72" cy="4" r="1.8" fill="${color}"/>
    <circle cx="106" cy="11" r="2.2" fill="${color}" fill-opacity="0.75"/>
    <circle cx="140" cy="6" r="3" fill="${color}"/>
    <circle cx="174" cy="11" r="2.2" fill="${color}" fill-opacity="0.75"/>
    <circle cx="208" cy="4" r="1.8" fill="${color}"/>
    <circle cx="240" cy="11" r="2.2" fill="${color}" fill-opacity="0.75"/>
  </svg>`;
}

function dividerSvg(color: string): string {
  return `<svg width="120" height="10" viewBox="0 0 120 12" xmlns="http://www.w3.org/2000/svg" style="display:block;margin:2mm auto;">
    <line x1="2" y1="6" x2="46" y2="6" stroke="${color}" stroke-width="0.8"/>
    <polygon points="60,1 65,6 60,11 55,6" fill="${color}"/>
    <circle cx="49" cy="6" r="1.4" fill="${color}"/>
    <circle cx="71" cy="6" r="1.4" fill="${color}"/>
    <line x1="74" y1="6" x2="118" y2="6" stroke="${color}" stroke-width="0.8"/>
  </svg>`;
}

function buildSingleCardHtml(
  data: ShokSandeshData,
  style: ShokSandeshStyle,
  cardsPerPage: CardsPerPage
): string {
  const tpl = getTemplateMeta(style.templateSlug);
  const density = cardsPerPage === 1 ? 1.18 : cardsPerPage === 2 ? 0.96 : 0.72;
  const fs = (basePt: number) => `${(basePt * style.fontScale * density).toFixed(2)}pt`;
  const color = style.accentColor;
  const fontStack =
    style.fontFamily === "mangal"
      ? `'Mangal', 'Nirmala UI', 'Noto Sans Devanagari', sans-serif`
      : `'Noto Sans Devanagari', 'Mangal', 'Nirmala UI', sans-serif`;

  const outerBorderCss = (() => {
    if (style.borderStyle === "none") return "border: none;";
    if (style.borderStyle === "solid") return `border: ${Math.max(1, style.borderWidth * 0.5)}mm solid ${color};`;
    if (style.borderStyle === "ornate") return `border: ${Math.max(1.2, style.borderWidth * 0.65)}mm double ${color};`;
    return `border: ${Math.max(1, style.borderWidth * 0.55)}mm solid ${color};`;
  })();

  const showInnerBorder = style.borderStyle === "double" || style.borderStyle === "floral" || style.borderStyle === "ornate";
  const showCorners = tpl.hasFloralCorners || style.borderStyle === "floral" || style.borderStyle === "ornate";

  const portraitSrc = sanitizeImageSrc(data.portraitImageUrl);
  const decorationSrc = sanitizeImageSrc(data.decorationImageUrl);

  const validPrograms = (data.programs ?? []).filter(
    (p) => p.name.trim() || p.date.trim() || p.time.trim() || p.venue.trim()
  );

  const programRowsHtml = validPrograms
    .map((p) => {
      const dayLabel = p.day?.trim() || getHindiWeekday(p.date);
      const dateLabel = formatHindiDate(p.date);
      return `<tr>
        <td style="border:0.25mm solid ${color}66;padding:${cardsPerPage === 4 ? "1mm 1.5mm" : "1.8mm 2.5mm"};font-weight:600;">${escapeHtml(p.name)}</td>
        <td style="border:0.25mm solid ${color}66;padding:${cardsPerPage === 4 ? "1mm 1.5mm" : "1.8mm 2.5mm"};white-space:nowrap;">${escapeHtml(dateLabel)}${dayLabel ? ` (${escapeHtml(dayLabel)})` : ""}</td>
        <td style="border:0.25mm solid ${color}66;padding:${cardsPerPage === 4 ? "1mm 1.5mm" : "1.8mm 2.5mm"};">${escapeHtml(p.time)}${p.venue ? `<br/><span style="opacity:0.85;">${escapeHtml(p.venue)}</span>` : ""}</td>
      </tr>`;
    })
    .join("");

  const deathDay = data.deathDay?.trim() || getHindiWeekday(data.deathDate);
  const deathDateLabel = formatHindiDate(data.deathDate);
  const innerPad = Math.max(2.5, style.paddingMm * (cardsPerPage === 4 ? 0.55 : cardsPerPage === 2 ? 0.8 : 1.1));

  return `
  <div style="
    position:relative;
    width:100%;
    height:100%;
    box-sizing:border-box;
    background:${escapeHtml(style.backgroundColor)};
    color:#0f172a;
    font-family:${fontStack};
    ${outerBorderCss}
    padding:${cardsPerPage === 4 ? "1.6mm" : "2.2mm"};
    overflow:hidden;
    display:flex;
    flex-direction:column;
  ">
    <div style="
      position:relative;
      flex:1;
      box-sizing:border-box;
      ${showInnerBorder ? `border:0.35mm solid ${color};` : ""}
      padding:${innerPad}mm;
      display:flex;
      flex-direction:column;
      justify-content:space-between;
      text-align:${style.textAlign};
      line-height:${style.lineHeight};
      overflow:hidden;
    ">
      ${
        showCorners
          ? `<div style="position:absolute;top:0.5mm;left:0.5mm;pointer-events:none;">${floralCornerSvg(color, false, false)}</div>
             <div style="position:absolute;top:0.5mm;right:0.5mm;pointer-events:none;">${floralCornerSvg(color, true, false)}</div>
             <div style="position:absolute;bottom:0.5mm;left:0.5mm;pointer-events:none;">${floralCornerSvg(color, false, true)}</div>
             <div style="position:absolute;bottom:0.5mm;right:0.5mm;pointer-events:none;">${floralCornerSvg(color, true, true)}</div>`
          : ""
      }

      <!-- Top Header -->
      <div style="position:relative;z-index:1;">
        ${tpl.hasGarlandTop ? garlandSvg(color) : ""}
        ${
          data.showOmSymbol
            ? `<div style="text-align:center;font-size:${fs(14)};font-weight:700;color:${color};line-height:1.1;margin-bottom:0.8mm;">ॐ</div>`
            : ""
        }
        ${
          decorationSrc
            ? `<div style="text-align:center;margin-bottom:1.2mm;"><img src="${decorationSrc}" alt="" style="max-height:${cardsPerPage === 4 ? "9mm" : "15mm"};max-width:45mm;object-fit:contain;display:inline-block;"/></div>`
            : ""
        }
        <div style="
          text-align:center;
          ${
            tpl.hasArchHeader
              ? `display:inline-block;padding:1.2mm 6mm;border-radius:999px 999px 6px 6px;background:${color};color:#ffffff;`
              : `color:${color};`
          }
          font-size:${fs(18)};
          font-weight:700;
          letter-spacing:0.3px;
          margin:0 auto;
        ">${escapeHtml(data.topHeading)}</div>
        ${
          data.subHeading
            ? `<div style="text-align:center;font-size:${fs(10.2)};color:#334155;margin-top:1mm;font-weight:500;">${escapeHtml(data.subHeading)}</div>`
            : ""
        }
        ${data.showDivider ? dividerSvg(color) : ""}
      </div>

      <!-- Main Body -->
      <div style="position:relative;z-index:1;flex:1;display:flex;flex-direction:column;justify-content:center;gap:${cardsPerPage === 4 ? "1.6mm" : "2.8mm"};min-height:0;">
        <div style="display:flex;align-items:center;justify-content:center;gap:3.5mm;${portraitSrc ? "text-align:left;" : "text-align:center;"}">
          ${
            portraitSrc
              ? `<div style="width:${cardsPerPage === 4 ? "16mm" : cardsPerPage === 2 ? "22mm" : "30mm"};height:${cardsPerPage === 4 ? "20mm" : cardsPerPage === 2 ? "27mm" : "36mm"};border:0.45mm solid ${color};padding:0.6mm;background:#fff;flex-shrink:0;overflow:hidden;">
                  <img src="${portraitSrc}" alt="" style="width:100%;height:100%;object-fit:cover;display:block;"/>
                </div>`
              : ""
          }
          <div style="min-width:0;">
            <div style="font-size:${fs(16.5)};font-weight:700;color:#0f172a;line-height:1.25;">${escapeHtml(data.deceasedName)}</div>
            <div style="font-size:${fs(9.8)};color:#334155;margin-top:0.6mm;">
              ${escapeHtml(data.deceasedRelationLabel)}: <strong>${escapeHtml(data.guardianName)}</strong>
              ${data.age ? ` &nbsp;|&nbsp; उम्र: <strong>${escapeHtml(data.age)}</strong>` : ""}
            </div>
            ${
              data.villageAddress
                ? `<div style="font-size:${fs(9.4)};color:#475569;margin-top:0.5mm;">पता: ${escapeHtml(data.villageAddress)}</div>`
                : ""
            }
            ${
              deathDateLabel
                ? `<div style="font-size:${fs(9.4)};color:${color};font-weight:600;margin-top:0.5mm;">स्वर्गवास: ${escapeHtml(deathDateLabel)}${deathDay ? ` (${escapeHtml(deathDay)})` : ""}</div>`
                : ""
            }
          </div>
        </div>

        <div style="font-size:${fs(10.3)};color:#1e293b;text-align:${style.textAlign};white-space:pre-line;word-break:break-word;">
          ${escapeHtml(data.mainMessage)}
        </div>

        ${
          validPrograms.length > 0
            ? `<div style="width:100%;margin-top:0.6mm;">
                <table style="width:100%;border-collapse:collapse;font-size:${fs(8.8)};text-align:center;color:#0f172a;">
                  <thead>
                    <tr style="background:${color}14;">
                      <th style="border:0.25mm solid ${color}88;padding:${cardsPerPage === 4 ? "0.9mm 1.2mm" : "1.5mm 2mm"};color:${color};font-weight:700;">कार्यक्रम</th>
                      <th style="border:0.25mm solid ${color}88;padding:${cardsPerPage === 4 ? "0.9mm 1.2mm" : "1.5mm 2mm"};color:${color};font-weight:700;">तिथि एवं दिन</th>
                      <th style="border:0.25mm solid ${color}88;padding:${cardsPerPage === 4 ? "0.9mm 1.2mm" : "1.5mm 2mm"};color:${color};font-weight:700;">समय / स्थान</th>
                    </tr>
                  </thead>
                  <tbody>${programRowsHtml}</tbody>
                </table>
              </div>`
            : ""
        }

        ${
          data.closingBlessing
            ? `<div style="font-size:${fs(9.2)};color:${color};font-weight:600;text-align:center;font-style:normal;">${escapeHtml(data.closingBlessing)}</div>`
            : ""
        }
      </div>

      <!-- Footer -->
      <div style="position:relative;z-index:1;border-top:0.25mm solid ${color}44;padding-top:${cardsPerPage === 4 ? "1.2mm" : "2mm"};margin-top:${cardsPerPage === 4 ? "1.2mm" : "2mm"};text-align:center;">
        <div style="font-size:${fs(9.6)};font-weight:700;color:${color};">${escapeHtml(data.grievingFamilyTitle)}</div>
        <div style="font-size:${fs(8.8)};color:#1e293b;margin-top:0.4mm;white-space:pre-line;word-break:break-word;">${escapeHtml(data.grievingFamilyNames)}</div>
        ${
          data.contactNumbers
            ? `<div style="font-size:${fs(8.7)};color:#334155;margin-top:0.8mm;font-weight:600;">संपर्क सूत्र: ${escapeHtml(data.contactNumbers)}</div>`
            : ""
        }
        ${
          data.showPrintedBy && data.printedBy
            ? `<div style="font-size:${fs(7.2)};color:#64748b;letter-spacing:0.08em;text-transform:uppercase;margin-top:0.8mm;">${escapeHtml(data.printedBy)}</div>`
            : ""
        }
      </div>
    </div>
  </div>`;
}

export function buildShokSandeshA4Html(
  data: ShokSandeshData,
  style: ShokSandeshStyle,
  cardsPerPage: CardsPerPage
): string {
  const cardMarkup = buildSingleCardHtml(data, style, cardsPerPage);
  const gridCss =
    cardsPerPage === 1
      ? "grid-template-columns:1fr;grid-template-rows:1fr;padding:6mm;gap:0;"
      : cardsPerPage === 2
        ? "grid-template-columns:1fr;grid-template-rows:1fr 1fr;padding:5mm;gap:5mm;"
        : "grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;padding:4mm;gap:4mm;";

  const cells = Array.from({ length: cardsPerPage })
    .map(() => `<div style="min-width:0;min-height:0;width:100%;height:100%;position:relative;">${cardMarkup}</div>`)
    .join("");

  const cutMarksCss =
    style.showCutMarks && cardsPerPage > 1
      ? cardsPerPage === 2
        ? `<div style="position:absolute;left:0;right:0;top:148.5mm;border-top:0.25mm dashed #94a3b8;pointer-events:none;z-index:20;"></div>`
        : `<div style="position:absolute;left:0;right:0;top:148.5mm;border-top:0.25mm dashed #94a3b8;pointer-events:none;z-index:20;"></div>
           <div style="position:absolute;top:0;bottom:0;left:105mm;border-left:0.25mm dashed #94a3b8;pointer-events:none;z-index:20;"></div>`
      : "";

  return `<!DOCTYPE html>
<html lang="hi">
<head>
  <meta charset="UTF-8" />
  <title>ROHIT TOOLS — Shok Sandesh A4</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    @page { size: A4 portrait; margin: 0mm; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    html, body {
      width: 210mm;
      height: 297mm;
      margin: 0;
      padding: 0;
      background: #ffffff;
      overflow: hidden;
    }
    .sheet {
      position: relative;
      width: 210mm;
      height: 297mm;
      display: grid;
      ${gridCss}
      background: #ffffff;
      overflow: hidden;
    }
  </style>
</head>
<body>
  <div class="sheet">
    ${cells}
    ${cutMarksCss}
  </div>
</body>
</html>`;
}
