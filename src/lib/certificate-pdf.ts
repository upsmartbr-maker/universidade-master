import {
  PDFDocument,
  StandardFonts,
  rgb,
  type PDFFont,
  type PDFImage,
} from "pdf-lib";
import QRCode from "qrcode";
import {
  formatDatePtBr,
  type CertificateTemplateRecord,
} from "@/lib/certificate-config";
import type { CertificatePdfPayload } from "@/lib/certificates-repo";
import { extractMediaIdFromUrl, getMediaAssetById } from "@/lib/media-repo";
import { siteConfig } from "@/config/site.config";

const A4_LANDSCAPE_WIDTH = 841.89;
const A4_LANDSCAPE_HEIGHT = 595.28;

function hexToRgb(hex: string) {
  const clean = hex.replace("#", "").trim();
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) {
    return rgb(11 / 255, 20 / 255, 55 / 255);
  }
  const r = Number.parseInt(clean.slice(0, 2), 16) / 255;
  const g = Number.parseInt(clean.slice(2, 4), 16) / 255;
  const b = Number.parseInt(clean.slice(4, 6), 16) / 255;
  return rgb(r, g, b);
}

/**
 * Normalizes characters not covered by StandardFonts WinAnsi encoding
 * while preserving Portuguese accents and punctuation.
 */
function sanitizeWinAnsi(text: string): string {
  return text
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/\u2026/g, "...")
    .replace(/\r\n/g, "\n")
    .replace(/[^\x09\x0A\x20-\x7E\xA0-\xFF]/g, " ");
}

function wrapText(
  text: string,
  font: PDFFont,
  fontSize: number,
  maxWidth: number
): string[] {
  const clean = sanitizeWinAnsi(text);
  const paragraphs = clean.split("\n");
  const lines: string[] = [];

  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push("");
      continue;
    }

    let current = "";
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);
  }

  return lines;
}

function drawCenteredText(
  page: ReturnType<PDFDocument["addPage"]>,
  text: string,
  y: number,
  font: PDFFont,
  size: number,
  color: ReturnType<typeof rgb>,
  pageWidth = A4_LANDSCAPE_WIDTH
) {
  const safe = sanitizeWinAnsi(text);
  const width = font.widthOfTextAtSize(safe, size);
  page.drawText(safe, {
    x: (pageWidth - width) / 2,
    y,
    size,
    font,
    color,
  });
}

async function fetchImageBytes(url: string): Promise<Uint8Array | null> {
  const mediaId = extractMediaIdFromUrl(url);
  if (mediaId) {
    const asset = await getMediaAssetById(mediaId);
    return asset ? new Uint8Array(asset.data) : null;
  }

  if (!/^https?:\/\//i.test(url)) return null;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) return null;
    const arr = await res.arrayBuffer();
    return new Uint8Array(arr);
  } catch {
    return null;
  }
}

async function embedImageSafely(
  pdfDoc: PDFDocument,
  url: string | null
): Promise<PDFImage | null> {
  if (!url?.trim()) return null;
  const bytes = await fetchImageBytes(url.trim());
  if (!bytes || bytes.length < 8) return null;

  const isPng =
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47;
  const isJpg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;

  try {
    if (isPng) return await pdfDoc.embedPng(bytes);
    if (isJpg) return await pdfDoc.embedJpg(bytes);
  } catch {
    return null;
  }
  return null;
}

function interpolateBody(
  template: CertificateTemplateRecord,
  cert: CertificatePdfPayload["certificate"]
): string {
  const cpfFormatted = cert.studentCpf?.trim() || "";
  const cpfTrecho = cpfFormatted
    ? `, inscrito(a) no CPF nº ${cpfFormatted},`
    : "";
  const issuedDate = formatDatePtBr(cert.issuedAt.slice(0, 10));

  return template.bodyTemplate
    .replace(/\{\{nome\}\}/gi, cert.studentName)
    .replace(/\{\{cpf_trecho\}\}/gi, cpfTrecho)
    .replace(/\{\{cpf\}\}/gi, cpfFormatted || "não informado")
    .replace(/\{\{curso\}\}/gi, cert.courseName)
    .replace(/\{\{carga_horaria\}\}/gi, cert.workload)
    .replace(/\{\{data_inicio\}\}/gi, formatDatePtBr(cert.startDate))
    .replace(/\{\{data_termino\}\}/gi, formatDatePtBr(cert.endDate))
    .replace(/\{\{data_emissao\}\}/gi, issuedDate)
    .replace(/\{\{codigo\}\}/gi, cert.validationCode);
}

export async function generateCertificatePdf(
  payload: CertificatePdfPayload,
  siteOrigin: string
): Promise<Uint8Array> {
  const { certificate, template } = payload;
  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(`${template.title} - ${certificate.studentName}`);
  pdfDoc.setAuthor(siteConfig.name);
  pdfDoc.setCreator("Universidade Master Educação");

  const fontSerifBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
  const fontSerif = await pdfDoc.embedFont(StandardFonts.TimesRoman);
  const fontSans = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontSansBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontSansItalic = await pdfDoc.embedFont(
    StandardFonts.HelveticaOblique
  );

  const primary = hexToRgb(template.accentColor);
  const gold = rgb(224 / 255, 163 / 255, 38 / 255);
  const darkText = rgb(15 / 255, 23 / 255, 42 / 255);
  const mutedText = rgb(71 / 255, 85 / 255, 105 / 255);
  const softSurface = rgb(248 / 255, 250 / 255, 252 / 255);
  const borderLight = rgb(226 / 255, 232 / 255, 240 / 255);

  const page = pdfDoc.addPage([A4_LANDSCAPE_WIDTH, A4_LANDSCAPE_HEIGHT]);

  const bgImage = await embedImageSafely(pdfDoc, template.backgroundImageUrl);
  if (bgImage) {
    page.drawImage(bgImage, {
      x: 0,
      y: 0,
      width: A4_LANDSCAPE_WIDTH,
      height: A4_LANDSCAPE_HEIGHT,
    });
  } else {
    // Built-in system default A4 certificate frame
    page.drawRectangle({
      x: 0,
      y: 0,
      width: A4_LANDSCAPE_WIDTH,
      height: A4_LANDSCAPE_HEIGHT,
      color: rgb(1, 1, 1),
    });

    // Outer navy border
    page.drawRectangle({
      x: 22,
      y: 22,
      width: A4_LANDSCAPE_WIDTH - 44,
      height: A4_LANDSCAPE_HEIGHT - 44,
      borderColor: primary,
      borderWidth: 4,
    });

    // Inner gold border
    page.drawRectangle({
      x: 32,
      y: 32,
      width: A4_LANDSCAPE_WIDTH - 64,
      height: A4_LANDSCAPE_HEIGHT - 64,
      borderColor: gold,
      borderWidth: 1.5,
    });

    // Top accent bar
    page.drawRectangle({
      x: 22,
      y: A4_LANDSCAPE_HEIGHT - 36,
      width: A4_LANDSCAPE_WIDTH - 44,
      height: 14,
      color: primary,
    });

    // Institution header pill
    const instLabel = sanitizeWinAnsi(siteConfig.name.toUpperCase());
    const pillWidth = Math.max(290, fontSansBold.widthOfTextAtSize(instLabel, 11) + 48);
    page.drawRectangle({
      x: (A4_LANDSCAPE_WIDTH - pillWidth) / 2,
      y: 518,
      width: pillWidth,
      height: 26,
      color: primary,
    });
    drawCenteredText(
      page,
      instLabel,
      527,
      fontSansBold,
      11,
      rgb(1, 1, 1)
    );
  }

  // Title & Subtitle
  drawCenteredText(
    page,
    template.title.toUpperCase(),
    468,
    fontSerifBold,
    25,
    primary
  );

  if (template.subtitle.trim()) {
    drawCenteredText(
      page,
      template.subtitle,
      444,
      fontSansItalic,
      11.5,
      mutedText
    );
  }

  // Gold horizontal rule
  page.drawLine({
    start: { x: A4_LANDSCAPE_WIDTH / 2 - 120, y: 429 },
    end: { x: A4_LANDSCAPE_WIDTH / 2 + 120, y: 429 },
    thickness: 1.5,
    color: gold,
  });

  // Student name highlight
  const studentDisplay = sanitizeWinAnsi(certificate.studentName);
  const nameSize = studentDisplay.length > 36 ? 21 : 26;
  drawCenteredText(page, studentDisplay, 384, fontSerifBold, nameSize, primary);

  page.drawLine({
    start: { x: 180, y: 372 },
    end: { x: A4_LANDSCAPE_WIDTH - 180, y: 372 },
    thickness: 0.75,
    color: borderLight,
  });

  // Interpolated body text
  const bodyText = interpolateBody(template, certificate);
  const bodyLines = wrapText(bodyText, fontSerif, 13.5, 650).slice(0, 5);
  let textY = 342;
  for (const line of bodyLines) {
    drawCenteredText(page, line, textY, fontSerif, 13.5, darkText);
    textY -= 21;
  }

  // Metadata summary cards (Carga Horaria | Periodo | Codigo)
  const cardsY = 188;
  const cardH = 46;
  const cardGap = 14;
  const totalCardsW = 660;
  const cardW = (totalCardsW - cardGap * 2) / 3;
  const startX = (A4_LANDSCAPE_WIDTH - totalCardsW) / 2;

  const metaBoxes = [
    { label: "CARGA HORÁRIA", value: certificate.workload },
    {
      label: "PERÍODO DO CURSO",
      value: `${formatDatePtBr(certificate.startDate)} a ${formatDatePtBr(
        certificate.endDate
      )}`,
    },
    { label: "CÓDIGO DE REGISTRO", value: certificate.validationCode },
  ];

  metaBoxes.forEach((box, idx) => {
    const bx = startX + idx * (cardW + cardGap);
    page.drawRectangle({
      x: bx,
      y: cardsY,
      width: cardW,
      height: cardH,
      color: softSurface,
      borderColor: borderLight,
      borderWidth: 1,
    });
    const labelSafe = sanitizeWinAnsi(box.label);
    const lw = fontSansBold.widthOfTextAtSize(labelSafe, 7.5);
    page.drawText(labelSafe, {
      x: bx + (cardW - lw) / 2,
      y: cardsY + 29,
      size: 7.5,
      font: fontSansBold,
      color: mutedText,
    });

    const valSafe = sanitizeWinAnsi(box.value);
    const valSize = fontSansBold.widthOfTextAtSize(valSafe, 10.5) > cardW - 14 ? 9 : 10.5;
    const vw = fontSansBold.widthOfTextAtSize(valSafe, valSize);
    page.drawText(valSafe, {
      x: bx + (cardW - vw) / 2,
      y: cardsY + 12,
      size: valSize,
      font: fontSansBold,
      color: primary,
    });
  });

  // Footer Left: Issued Date & Institution info
  const issuedBr = formatDatePtBr(certificate.issuedAt.slice(0, 10));
  page.drawText(sanitizeWinAnsi(`Emitido em ${issuedBr}`), {
    x: 68,
    y: 106,
    size: 9.5,
    font: fontSansBold,
    color: darkText,
  });
  page.drawText(sanitizeWinAnsi(siteConfig.name), {
    x: 68,
    y: 91,
    size: 8.5,
    font: fontSans,
    color: mutedText,
  });
  page.drawText(sanitizeWinAnsi(template.segmentLabel), {
    x: 68,
    y: 78,
    size: 8,
    font: fontSans,
    color: mutedText,
  });

  // Footer Center: Signature image + Signer Name & Role
  const sigImage = await embedImageSafely(pdfDoc, template.signatureImageUrl);
  const sigCenterX = A4_LANDSCAPE_WIDTH / 2;
  if (sigImage) {
    const dims = sigImage.scaleToFit(140, 44);
    page.drawImage(sigImage, {
      x: sigCenterX - dims.width / 2,
      y: 106,
      width: dims.width,
      height: dims.height,
    });
  }
  page.drawLine({
    start: { x: sigCenterX - 110, y: 102 },
    end: { x: sigCenterX + 110, y: 102 },
    thickness: 0.9,
    color: darkText,
  });
  drawCenteredText(page, template.signerName, 88, fontSansBold, 10, primary);
  drawCenteredText(page, template.signerRole, 75, fontSans, 8.5, mutedText);

  // Footer Right: QR Code + Validation URL
  const cleanOrigin = siteOrigin.replace(/\/$/, "");
  const validationUrl = `${cleanOrigin}/validar/${encodeURIComponent(
    certificate.validationCode
  )}`;
  const qrBuffer = await QRCode.toBuffer(validationUrl, {
    type: "png",
    width: 240,
    margin: 1,
    color: {
      dark: "#0B1437",
      light: "#FFFFFF",
    },
  });
  const qrImage = await pdfDoc.embedPng(qrBuffer);
  const qrSize = 84;
  const qrX = A4_LANDSCAPE_WIDTH - 68 - qrSize;
  const qrY = 74;

  page.drawRectangle({
    x: qrX - 4,
    y: qrY - 4,
    width: qrSize + 8,
    height: qrSize + 8,
    color: rgb(1, 1, 1),
    borderColor: borderLight,
    borderWidth: 1,
  });
  page.drawImage(qrImage, {
    x: qrX,
    y: qrY,
    width: qrSize,
    height: qrSize,
  });

  const qrLabel = sanitizeWinAnsi("Validar autenticidade");
  const qlw = fontSans.widthOfTextAtSize(qrLabel, 7.5);
  page.drawText(qrLabel, {
    x: qrX + (qrSize - qlw) / 2,
    y: 60,
    size: 7.5,
    font: fontSans,
    color: mutedText,
  });

  const codeText = sanitizeWinAnsi(certificate.validationCode);
  const cw = fontSansBold.widthOfTextAtSize(codeText, 8);
  page.drawText(codeText, {
    x: qrX + (qrSize - cw) / 2,
    y: 49,
    size: 8,
    font: fontSansBold,
    color: primary,
  });

  // Optional Page 2 (Back of certificate with syllabus)
  if (template.includeBackPage && certificate.courseSyllabus.trim()) {
    const backPage = pdfDoc.addPage([A4_LANDSCAPE_WIDTH, A4_LANDSCAPE_HEIGHT]);
    backPage.drawRectangle({
      x: 22,
      y: 22,
      width: A4_LANDSCAPE_WIDTH - 44,
      height: A4_LANDSCAPE_HEIGHT - 44,
      borderColor: primary,
      borderWidth: 2,
    });
    backPage.drawRectangle({
      x: 30,
      y: 30,
      width: A4_LANDSCAPE_WIDTH - 60,
      height: A4_LANDSCAPE_HEIGHT - 60,
      borderColor: gold,
      borderWidth: 1,
    });

    backPage.drawText(
      sanitizeWinAnsi("REGISTRO E CONTEÚDO PROGRAMÁTICO"),
      {
        x: 64,
        y: 525,
        size: 16,
        font: fontSerifBold,
        color: primary,
      }
    );
    backPage.drawLine({
      start: { x: 64, y: 514 },
      end: { x: A4_LANDSCAPE_WIDTH - 64, y: 514 },
      thickness: 1.5,
      color: gold,
    });

    backPage.drawText(
      sanitizeWinAnsi(
        `Curso: ${certificate.courseName}  |  Carga Horária: ${certificate.workload}`
      ),
      {
        x: 64,
        y: 492,
        size: 10.5,
        font: fontSansBold,
        color: darkText,
      }
    );
    backPage.drawText(
      sanitizeWinAnsi(
        `Aluno(a): ${certificate.studentName}  |  Período: ${formatDatePtBr(
          certificate.startDate
        )} a ${formatDatePtBr(certificate.endDate)}`
      ),
      {
        x: 64,
        y: 476,
        size: 9.5,
        font: fontSans,
        color: mutedText,
      }
    );

    const syllabusLines = wrapText(
      certificate.courseSyllabus,
      fontSans,
      10,
      A4_LANDSCAPE_WIDTH - 128
    ).slice(0, 22);

    let sy = 442;
    for (const line of syllabusLines) {
      backPage.drawText(line, {
        x: 64,
        y: sy,
        size: 10,
        font: fontSans,
        color: darkText,
      });
      sy -= 16;
    }

    backPage.drawText(
      sanitizeWinAnsi(
        `Código de Validação: ${certificate.validationCode}  •  Consulte em: ${validationUrl}`
      ),
      {
        x: 64,
        y: 48,
        size: 8.5,
        font: fontSansBold,
        color: primary,
      }
    );
  }

  return pdfDoc.save();
}
