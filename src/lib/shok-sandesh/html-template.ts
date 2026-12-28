import { formatNumericDate, getHindiWeekday } from "./dates";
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

// Vintage engraved floral corner (matches CorelDRAW reference Image 2!)
function vintageFloralCornerSvg(flipX = false, flipY = false, sizeMm = 17): string {
  const sx = flipX ? -1 : 1;
  const sy = flipY ? -1 : 1;
  return `<svg viewBox="0 0 80 80" width="${sizeMm}mm" height="${sizeMm}mm" style="display:block;transform:scale(${sx},${sy});" xmlns="http://www.w3.org/2000/svg">
    <path d="M1 1 L76 1 Q50 8 42 20 Q28 14 20 42 Q8 50 1 76 Z" fill="#000" fill-opacity="0.06" stroke="#000" stroke-width="1.8"/>
    <path d="M4 4 Q28 6 44 4 Q24 18 18 44 Q6 28 4 4 Z" fill="none" stroke="#000" stroke-width="1.4"/>
    <path d="M10 10 C18 8 28 12 30 20 C22 18 18 22 20 30 C12 28 8 18 10 10 Z" fill="#fff" stroke="#000" stroke-width="1.5"/>
    <path d="M14 14 C22 14 26 20 26 26 C20 26 14 22 14 14 Z" fill="#000"/>
    <circle cx="15" cy="15" r="2.2" fill="#fff"/>
    <path d="M32 6 Q48 4 62 12 Q48 16 38 14 Z" fill="#fff" stroke="#000" stroke-width="1.3"/>
    <path d="M6 32 Q4 48 12 62 Q16 48 14 38 Z" fill="#fff" stroke="#000" stroke-width="1.3"/>
    <path d="M26 26 Q38 18 46 24 Q34 30 26 26 Z" fill="none" stroke="#000" stroke-width="1.2"/>
    <path d="M26 26 Q18 38 24 46 Q30 34 26 26 Z" fill="none" stroke="#000" stroke-width="1.2"/>
    <circle cx="48" cy="10" r="1.8" fill="#000"/>
    <circle cx="10" cy="48" r="1.8" fill="#000"/>
    <circle cx="66" cy="5" r="1.5" fill="#000"/>
    <circle cx="5" cy="66" r="1.5" fill="#000"/>
  </svg>`;
}

// Bold geometric ornamental cut-out corner (matches CorelDRAW reference Images 3 & 4!)
function boldBadgeCornerSvg(flipX = false, flipY = false, sizeMm = 17): string {
  const sx = flipX ? -1 : 1;
  const sy = flipY ? -1 : 1;
  return `<svg viewBox="0 0 80 80" width="${sizeMm}mm" height="${sizeMm}mm" style="display:block;transform:scale(${sx},${sy});" xmlns="http://www.w3.org/2000/svg">
    <path d="M0 0 L74 0 C54 14 40 28 32 32 C28 40 14 54 0 74 Z" fill="#000"/>
    <path d="M7 7 L46 7 C34 15 26 23 22 28 C14 32 7 40 7 50 Z" fill="#fff"/>
    <path d="M10 10 C22 10 30 14 34 18 C24 22 18 26 14 36 C11 26 10 18 10 10 Z" fill="#000"/>
    <circle cx="19" cy="19" r="3" fill="#fff"/>
    <path d="M40 7 C52 7 58 8 62 11 C50 15 44 19 39 24 C39 18 39 12 40 7 Z" fill="#fff"/>
    <path d="M7 40 C7 52 8 58 11 62 C15 50 19 44 24 39 C18 39 12 39 7 40 Z" fill="#fff"/>
    <path d="M27 27 Q42 22 48 30 Q36 36 27 27 Z" fill="#fff"/>
    <path d="M27 27 Q22 42 30 48 Q36 36 27 27 Z" fill="#fff"/>
  </svg>`;
}

// Ornamental floral vine arrow flanking "कार्यक्रम" box (matches Image 2!)
function floralVineLineSvg(flip = false): string {
  return `<svg viewBox="0 0 110 20" style="width:100%;height:5mm;display:block;transform:scaleX(${flip ? -1 : 1});" xmlns="http://www.w3.org/2000/svg">
    <line x1="2" y1="10" x2="72" y2="10" stroke="#000" stroke-width="1.2"/>
    <polygon points="108,10 101,7 103,10 101,13" fill="#000"/>
    <line x1="88" y1="10" x2="102" y2="10" stroke="#000" stroke-width="1"/>
    <path d="M48 10 C52 4 58 4 58 10 C58 16 52 16 48 10 Z" fill="#fff" stroke="#000" stroke-width="1.1"/>
    <path d="M58 10 C62 4 68 4 68 10 C68 16 62 16 58 10 Z" fill="#fff" stroke="#000" stroke-width="1.1"/>
    <ellipse cx="38" cy="10" rx="5.5" ry="2.8" fill="#fff" stroke="#000" stroke-width="1.1"/>
    <path d="M68 10 C74 3 82 3 86 10 C82 17 74 17 68 10 Z" fill="#000" fill-opacity="0.14" stroke="#000" stroke-width="1.2"/>
    <circle cx="77" cy="10" r="2.2" fill="#000"/>
    <path d="M18 6 Q24 10 18 14 Q28 11 32 10 Q28 9 18 6 Z" fill="#000"/>
    <path d="M2 10 C6 7 10 7 12 10 C10 13 6 13 2 10 Z" fill="#000"/>
  </svg>`;
}

function buildClassicPillCard(
  data: ShokSandeshData,
  style: ShokSandeshStyle,
  cardsPerPage: CardsPerPage,
  variant: "pill-rows" | "simple-rows" | "floral-rows"
): string {
  const scale = (cardsPerPage === 1 ? 1.85 : cardsPerPage === 2 ? 1.28 : 1.0) * style.fontScale;
  const pt = (v: number) => `${(v * scale).toFixed(2)}pt`;
  const fontStack =
    style.fontFamily === "mangal"
      ? `'Mangal', 'Nirmala UI', 'Noto Sans Devanagari', sans-serif`
      : `'Noto Sans Devanagari', 'Mangal', 'Nirmala UI', sans-serif`;

  const cornerSize = cardsPerPage === 1 ? 30 : cardsPerPage === 2 ? 22 : 16;
  const showCorners = variant === "pill-rows" || variant === "floral-rows";
  const deathDay = data.deathDay?.trim() || getHindiWeekday(data.deathDate);
  const deathDateStr = formatNumericDate(data.deathDate).replace(/\//g, ".");
  const validPrograms = data.programs.filter((p) => p.name.trim() || p.date.trim());
  const portrait = sanitizeImageSrc(data.portraitImageUrl);

  const openingHtml = data.customOpening?.trim()
    ? escapeHtml(data.customOpening)
    : `बड़े दुःख के साथ कहना पड़ रहा है कि मेरे ${escapeHtml(data.relation || "पिता")} <strong style="font-weight:700;">${escapeHtml(data.deceasedName)}</strong> का दिनांक &ndash; <strong>${escapeHtml(deathDateStr)}</strong>, दिन&ndash; <strong>${escapeHtml(deathDay)}</strong> को स्वर्गवास हो गया है।`;

  const closingHtml = data.customClosing?.trim()
    ? escapeHtml(data.customClosing)
    : `अतः आप सभी महानुभावों से आग्रह है कि मृत आत्मा की शांति के लिए निम्नलिखित कार्यक्रम में सम्मिलित होकर हमें कृतार्थ करें।`;

  const rowsHtml = validPrograms
    .map((p) => {
      const d = formatNumericDate(p.date).replace(/\//g, " / ");
      const day = p.day?.trim() || getHindiWeekday(p.date);
      const timePart = p.time?.trim() ? ` <span style="font-size:${pt(7.2)};font-weight:500;">(${escapeHtml(p.time)})</span>` : "";
      return `<tr>
        <td style="text-align:left;white-space:nowrap;padding:0.2mm 1.6mm 0.2mm 0;">दिनांक &ndash; <strong>${escapeHtml(d)}</strong></td>
        <td style="text-align:left;white-space:nowrap;padding:0.2mm 1.6mm;">&ndash; दिन&ndash;${escapeHtml(day)}</td>
        <td style="text-align:left;white-space:nowrap;padding:0.2mm 0 0.2mm 1.6mm;font-weight:700;">&ndash; ${escapeHtml(p.name)}${timePart}</td>
      </tr>`;
    })
    .join("");

  return `
  <div style="
    position:relative;width:100%;height:100%;box-sizing:border-box;
    background:#ffffff;color:#000000;font-family:${fontStack};
    border:${cardsPerPage === 1 ? "1.3mm" : "0.75mm"} solid #000000;
    padding:${cardsPerPage === 1 ? "1.6mm" : "0.9mm"};
    overflow:hidden;display:flex;flex-direction:column;
  ">
    <div style="
      position:relative;flex:1;box-sizing:border-box;
      border:${cardsPerPage === 1 ? "0.45mm" : "0.3mm"} solid #000000;
      padding:${cardsPerPage === 1 ? "7mm 11mm 5mm" : "3.2mm 5.5mm 2.2mm"};
      display:flex;flex-direction:column;justify-content:space-between;
      overflow:hidden;
    ">
      ${
        showCorners
          ? `<div style="position:absolute;top:0;left:0;pointer-events:none;">${vintageFloralCornerSvg(false, false, cornerSize)}</div>
             <div style="position:absolute;top:0;right:0;pointer-events:none;">${vintageFloralCornerSvg(true, false, cornerSize)}</div>
             <div style="position:absolute;bottom:0;left:0;pointer-events:none;">${vintageFloralCornerSvg(false, true, cornerSize)}</div>
             <div style="position:absolute;bottom:0;right:0;pointer-events:none;">${vintageFloralCornerSvg(true, true, cornerSize)}</div>`
          : ""
      }

      <!-- Top Pill Header -->
      <div style="position:relative;z-index:2;text-align:center;">
        <div style="
          display:inline-flex;align-items:center;justify-content:center;
          border:${cardsPerPage === 1 ? "2.4mm" : "1.2mm"} solid #000000;
          border-left-width:${cardsPerPage === 1 ? "6mm" : "3.4mm"};
          border-right-width:${cardsPerPage === 1 ? "6mm" : "3.4mm"};
          border-radius:999px;
          background:#ffffff;
          padding:${cardsPerPage === 1 ? "1.8mm 10mm" : "0.8mm 5.5mm"};
          font-size:${pt(13.5)};font-weight:700;line-height:1.15;color:#000000;
        ">शोक संदेश</div>
      </div>

      <!-- Addressee & Message -->
      <div style="position:relative;z-index:2;margin-top:${cardsPerPage === 1 ? "2mm" : "1mm"};">
        ${
          data.showAddressBlank
            ? `<div style="font-size:${pt(8.6)};line-height:1.3;margin-bottom:${cardsPerPage === 1 ? "2.2mm" : "1mm"};">
                <div style="padding-left:${cardsPerPage === 1 ? "4mm" : "2.5mm"};">मान्यवर,</div>
                <div style="display:flex;align-items:baseline;gap:1.5mm;padding-left:${cardsPerPage === 1 ? "16mm" : "8mm"};">
                  <span style="white-space:nowrap;">श्री / श्रीमती</span>
                  <span style="flex:1.6;border-bottom:0.3mm dotted #000;min-width:10mm;"></span>
                  <span style="white-space:nowrap;">पता</span>
                  <span style="flex:1;border-bottom:0.3mm dotted #000;min-width:8mm;"></span>
                </div>
              </div>`
            : ""
        }
        <div style="display:flex;align-items:center;gap:3mm;">
          ${
            portrait
              ? `<div style="width:${cardsPerPage === 1 ? "28mm" : "16mm"};height:${cardsPerPage === 1 ? "34mm" : "20mm"};border:0.35mm solid #000;padding:0.4mm;flex-shrink:0;">
                  <img src="${portrait}" alt="" style="width:100%;height:100%;object-fit:cover;display:block;"/>
                </div>`
              : ""
          }
          <div style="font-size:${pt(8.7)};line-height:1.48;text-align:left;flex:1;">
            <div style="text-indent:${cardsPerPage === 1 ? "14mm" : "8mm"};">${openingHtml}</div>
            <div style="text-indent:${cardsPerPage === 1 ? "24mm" : "14mm"};margin-top:0.5mm;">${closingHtml}</div>
          </div>
        </div>
      </div>

      <!-- Ornamental Program Divider -->
      <div style="position:relative;z-index:2;display:flex;align-items:center;gap:2mm;margin:${cardsPerPage === 1 ? "1.5mm 4mm" : "0.6mm 2mm"};">
        <div style="flex:1;">${floralVineLineSvg(true)}</div>
        <div style="
          border:0.4mm solid #000;border-radius:999px;
          padding:${cardsPerPage === 1 ? "0.6mm 7mm" : "0.3mm 3.5mm"};
          font-size:${pt(9.6)};font-weight:700;line-height:1.15;white-space:nowrap;
        ">कार्यक्रम</div>
        <div style="flex:1;">${floralVineLineSvg(false)}</div>
      </div>

      <!-- Program Rows (laser-aligned borderless table) -->
      <div style="position:relative;z-index:2;margin:${cardsPerPage === 1 ? "1mm 0" : "0.3mm 0"};display:flex;justify-content:center;">
        <table style="border-collapse:collapse;font-size:${pt(8.5)};line-height:1.4;">
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>

      <!-- Bottom Split Footer: शोकाकुल | प्रेषक -->
      <div style="position:relative;z-index:2;display:flex;justify-content:space-between;align-items:flex-end;gap:4mm;padding:0 ${cardsPerPage === 1 ? "8mm" : "4.5mm"};margin-top:${cardsPerPage === 1 ? "2mm" : "0.8mm"};">
        <div style="text-align:left;font-size:${pt(8.2)};line-height:1.38;max-width:52%;">
          <div style="font-weight:700;text-decoration:underline;text-underline-offset:1.5px;margin-bottom:0.4mm;">शोकाकुल</div>
          <div style="white-space:pre-line;">${escapeHtml(data.shokakulNames)}</div>
        </div>
        <div style="text-align:right;font-size:${pt(8.2)};line-height:1.38;max-width:46%;">
          <div style="font-weight:700;text-decoration:underline;text-underline-offset:1.5px;margin-bottom:0.4mm;">प्रेषक</div>
          <div style="font-weight:700;font-size:${pt(9.2)};">${escapeHtml(data.senderName)}</div>
          ${data.senderAddress ? `<div>${escapeHtml(data.senderAddress)}</div>` : ""}
          ${data.senderMobile ? `<div style="font-weight:700;">मो0: ${escapeHtml(data.senderMobile)}</div>` : ""}
        </div>
      </div>

      ${
        style.showPrintedBy && data.printedBy
          ? `<div style="position:relative;z-index:2;text-align:center;font-size:${pt(5.8)};font-weight:600;color:#111;margin-top:0.6mm;line-height:1;">
              ${escapeHtml(data.printedBy)}
            </div>`
          : ""
      }
    </div>
  </div>`;
}

// Vertical pill label (शो/का/कु/ल and भ/व/दी/य — matches CorelDRAW Images 3 & 4!)
function verticalPillHtml(chars: string[], ptFn: (v: number) => string): string {
  return `<div style="
    border:0.35mm solid #000;border-radius:1.4mm;
    padding:0.8mm 1.1mm;display:flex;flex-direction:column;
    align-items:center;justify-content:center;
    font-size:${ptFn(6.6)};font-weight:700;line-height:1.18;
    background:#fff;flex-shrink:0;
  ">${chars.map((c) => `<span>${c}</span>`).join("")}</div>`;
}

function buildBadgeColsCard(
  data: ShokSandeshData,
  style: ShokSandeshStyle,
  cardsPerPage: CardsPerPage,
  maxCols: 3 | 4
): string {
  const scale = (cardsPerPage === 1 ? 1.85 : cardsPerPage === 2 ? 1.28 : 1.0) * style.fontScale;
  const pt = (v: number) => `${(v * scale).toFixed(2)}pt`;
  const fontStack =
    style.fontFamily === "mangal"
      ? `'Mangal', 'Nirmala UI', 'Noto Sans Devanagari', sans-serif`
      : `'Noto Sans Devanagari', 'Mangal', 'Nirmala UI', sans-serif`;

  const cornerSize = cardsPerPage === 1 ? 30 : cardsPerPage === 2 ? 22 : 16;
  const deathDay = data.deathDay?.trim() || getHindiWeekday(data.deathDate);
  const deathDateStr = formatNumericDate(data.deathDate);
  const validPrograms = data.programs
    .filter((p) => p.name.trim() || p.date.trim())
    .slice(0, maxCols);

  const openingHtml = data.customOpening?.trim()
    ? escapeHtml(data.customOpening)
    : `बड़े ही दुःख के साथ सूचित करना पड़ रहा है कि हमारे ${escapeHtml(data.relation || "पिता")} <strong>${escapeHtml(data.deceasedName)}</strong> का स्वर्गवास दिनांक <strong>${escapeHtml(deathDateStr)}</strong> दिन&ndash;<strong>${escapeHtml(deathDay)}</strong> को हो गया है, जिनकी दिवंगत आत्मा की शांति हेतु`;

  const closingHtml = data.customClosing?.trim()
    ? escapeHtml(data.customClosing)
    : `अतः आप महानुभाव से निवेदन है कि उक्त तिथि पर पधार कर उनकी दिवंगत आत्मा की शांति हेतु ईश्वर से प्रार्थना करें।`;

  const colsHtml = validPrograms
    .map((p) => {
      const d = formatNumericDate(p.date);
      const day = p.day?.trim() || getHindiWeekday(p.date);
      return `<div style="flex:1;text-align:center;min-width:0;padding:0 1mm;">
        <div style="font-size:${pt(8.8)};font-weight:700;text-decoration:underline;text-underline-offset:1.8px;white-space:nowrap;">
          !! ${escapeHtml(p.name)} !!
        </div>
        <div style="font-size:${pt(7.6)};margin-top:0.9mm;font-weight:600;white-space:nowrap;">${escapeHtml(d)}</div>
        <div style="font-size:${pt(7.4)};margin-top:0.3mm;">दिन&ndash;${escapeHtml(day)}</div>
        ${p.time?.trim() ? `<div style="font-size:${pt(6.6)};margin-top:0.3mm;">${escapeHtml(p.time)}</div>` : ""}
      </div>`;
    })
    .join("");

  return `
  <div style="
    position:relative;width:100%;height:100%;box-sizing:border-box;
    background:#ffffff;color:#000000;font-family:${fontStack};
    padding-top:${cardsPerPage === 1 ? "4mm" : "2.2mm"};
    overflow:hidden;display:flex;flex-direction:column;
  ">
    <!-- Black Notched Top Badge sitting ON the border -->
    <div style="
      position:absolute;top:0;left:50%;transform:translateX(-50%);z-index:10;
      background:#000000;color:#ffffff;
      border:0.5mm solid #000000;
      outline:0.35mm solid #ffffff;outline-offset:-1.1mm;
      border-radius:1.6mm;
      padding:${cardsPerPage === 1 ? "1.6mm 10mm" : "0.7mm 5.2mm"};
      font-size:${pt(11.8)};font-weight:700;line-height:1.1;white-space:nowrap;
    ">शोक सन्देश</div>

    <div style="
      position:relative;flex:1;box-sizing:border-box;
      border:${cardsPerPage === 1 ? "1.6mm" : "0.9mm"} solid #000000;
      padding:${cardsPerPage === 1 ? "1.6mm" : "0.9mm"};
      display:flex;flex-direction:column;overflow:hidden;
    ">
      <div style="
        position:relative;flex:1;box-sizing:border-box;
        border:${cardsPerPage === 1 ? "0.45mm" : "0.3mm"} solid #000000;
        padding:${cardsPerPage === 1 ? "7mm 9mm 4mm" : "3.6mm 4.8mm 1.8mm"};
        display:flex;flex-direction:column;justify-content:space-between;
        overflow:hidden;
      ">
        <div style="position:absolute;top:0;left:0;pointer-events:none;">${boldBadgeCornerSvg(false, false, cornerSize)}</div>
        <div style="position:absolute;top:0;right:0;pointer-events:none;">${boldBadgeCornerSvg(true, false, cornerSize)}</div>
        <div style="position:absolute;bottom:0;left:0;pointer-events:none;">${boldBadgeCornerSvg(false, true, cornerSize)}</div>
        <div style="position:absolute;bottom:0;right:0;pointer-events:none;">${boldBadgeCornerSvg(true, true, cornerSize)}</div>

        <!-- Rounded Addressee Box -->
        ${
          data.showAddressBlank
            ? `<div style="
                position:relative;z-index:2;margin:0 ${cardsPerPage === 1 ? "22mm" : "12mm"};
                border:0.38mm solid #000;border-radius:3mm;
                padding:${cardsPerPage === 1 ? "2mm 5mm" : "1mm 3mm"};
                display:flex;align-items:baseline;gap:1.5mm;font-size:${pt(8.6)};
              ">
                <span style="white-space:nowrap;">श्री/श्रीमती</span>
                <span style="flex:1;border-bottom:0.35mm dotted #000;"></span>
              </div>`
            : `<div style="height:2mm;"></div>`
        }

        <!-- Message Body -->
        <div style="position:relative;z-index:2;font-size:${pt(8.5)};line-height:1.45;margin-top:${cardsPerPage === 1 ? "1.5mm" : "0.8mm"};">
          <div style="padding-left:${cardsPerPage === 1 ? "8mm" : "4.5mm"};">मान्यवर,</div>
          <div style="text-align:center;padding:0 ${cardsPerPage === 1 ? "6mm" : "2mm"};">${openingHtml}</div>
        </div>

        <!-- 3 or 4 Side-by-Side Ceremony Columns -->
        <div style="position:relative;z-index:2;display:flex;justify-content:space-around;align-items:flex-start;gap:1.2mm;margin:${cardsPerPage === 1 ? "2mm 2mm" : "0.8mm 1mm"};">
          ${colsHtml}
        </div>

        <!-- Closing Lines -->
        <div style="position:relative;z-index:2;text-align:center;font-size:${pt(8.3)};line-height:1.42;padding:0 ${cardsPerPage === 1 ? "8mm" : "3mm"};">
          <div>को होना सुनिश्चित किया गया है।</div>
          <div style="margin-top:0.5mm;">${closingHtml}</div>
        </div>

        <!-- Footer with Vertical Pills & 3-Line Center Divider -->
        <div style="position:relative;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:2.5mm;padding:0 ${cardsPerPage === 1 ? "14mm" : "7.5mm"};margin-top:${cardsPerPage === 1 ? "2mm" : "0.8mm"};">
          <div style="display:flex;align-items:center;gap:2mm;flex:1.2;min-width:0;">
            ${verticalPillHtml(["शो", "का", "कु", "ल"], pt)}
            <div style="font-size:${pt(7.2)};line-height:1.35;text-align:left;min-width:0;">
              <div style="white-space:pre-line;">${escapeHtml(data.shokakulNames)}</div>
              ${
                style.showPrintedBy && data.printedBy
                  ? `<div style="font-size:${pt(5.5)};font-weight:600;margin-top:0.8mm;opacity:0.9;">प्रिन्टेड:- ${escapeHtml(data.printedBy)}</div>`
                  : ""
              }
            </div>
          </div>

          <!-- Triple Vertical Divider Lines -->
          <div style="display:flex;align-items:center;gap:0.8mm;height:${cardsPerPage === 1 ? "20mm" : "12mm"};flex-shrink:0;">
            <span style="display:block;width:0.25mm;height:75%;background:#000;"></span>
            <span style="display:block;width:0.35mm;height:100%;background:#000;"></span>
            <span style="display:block;width:0.25mm;height:75%;background:#000;"></span>
          </div>

          <div style="display:flex;align-items:center;justify-content:flex-end;gap:2mm;flex:1;min-width:0;">
            <div style="text-align:right;font-size:${pt(7.6)};line-height:1.35;min-width:0;">
              <div style="font-weight:700;font-size:${pt(9.8)};">${escapeHtml(data.senderName)}</div>
              ${data.senderAddress ? `<div>${escapeHtml(data.senderAddress)}</div>` : ""}
              ${data.senderMobile ? `<div style="font-weight:700;">मो0: ${escapeHtml(data.senderMobile)}</div>` : ""}
            </div>
            ${verticalPillHtml(["भ", "व", "दी", "य"], pt)}
          </div>
        </div>
      </div>
    </div>
  </div>`;
}

export function buildShokSandeshA4Html(
  data: ShokSandeshData,
  style: ShokSandeshStyle,
  cardsPerPage: CardsPerPage
): string {
  const tpl = getTemplateMeta(style.templateSlug);
  const cardMarkup =
    tpl.layoutKind === "badge-cols"
      ? buildBadgeColsCard(
          data,
          style,
          cardsPerPage,
          style.templateSlug === "badge-three-col" ? 3 : 4
        )
      : buildClassicPillCard(data, style, cardsPerPage, tpl.layoutKind);

  const gridCss =
    cardsPerPage === 1
      ? "grid-template-columns:1fr;grid-template-rows:1fr;padding:6mm;gap:0;"
      : cardsPerPage === 2
        ? "grid-template-columns:1fr;grid-template-rows:1fr 1fr;padding:5mm;gap:5mm;"
        : "grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;padding:4mm;gap:5mm;";

  const cells = Array.from({ length: cardsPerPage })
    .map(() => `<div style="min-width:0;min-height:0;width:100%;height:100%;position:relative;">${cardMarkup}</div>`)
    .join("");

  const cutMarksCss =
    style.showCutMarks && cardsPerPage >= 2
      ? cardsPerPage === 2
        ? `<div style="position:absolute;left:0;right:0;top:105mm;border-top:0.25mm dashed #94a3b8;pointer-events:none;z-index:20;"></div>`
        : `<div style="position:absolute;left:0;right:0;top:105mm;border-top:0.25mm dashed #94a3b8;pointer-events:none;z-index:20;"></div>
           <div style="position:absolute;top:0;bottom:0;left:148.5mm;border-left:0.25mm dashed #94a3b8;pointer-events:none;z-index:20;"></div>`
      : "";

  return `<!DOCTYPE html>
<html lang="hi">
<head>
  <meta charset="UTF-8" />
  <title>ROHIT TOOLS — Shok Sandesh A4 Landscape</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    @page { size: A4 landscape; margin: 0mm; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    html, body {
      width: 297mm;
      height: 210mm;
      margin: 0;
      padding: 0;
      background: #ffffff;
      overflow: hidden;
    }
    .sheet {
      position: relative;
      width: 297mm;
      height: 210mm;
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
