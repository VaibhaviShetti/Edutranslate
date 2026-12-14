import jsPDF from 'jspdf';
import { ApprovedTranslationItem, TargetLanguage } from '@/types';

const PAGE_WIDTH_MM = 210;
const PAGE_HEIGHT_MM = 297;
const MARGIN_LEFT_MM = 15;
const MARGIN_RIGHT_MM = 15;
const CONTENT_WIDTH_MM = PAGE_WIDTH_MM - MARGIN_LEFT_MM - MARGIN_RIGHT_MM; // 180mm
const CONTINUATION_TOP_MM = 20;
const FOOTER_DIVIDER_Y_MM = 279;
const FOOTER_TEXT_Y_MM = 285;
const MAX_BODY_Y_MM = 273; // Safe bottom boundary well above footer

const PX_PER_MM = 12; // ~305 DPI for crisp high-DPI canvas text rendering
const PT_TO_MM = 0.352778;

const LANGUAGE_FONT_STACK: Record<TargetLanguage, string> = {
  English: '"Noto Sans", "Segoe UI", Arial, sans-serif',
  Kannada: '"Noto Sans Kannada", "Nirmala UI", "Tunga", "Kannada Sangam MN", "Noto Sans", "Segoe UI", sans-serif',
  Hindi: '"Noto Sans Devanagari", "Nirmala UI", "Mangal", "Kohinoor Devanagari", "Noto Sans", "Segoe UI", sans-serif',
  Marathi: '"Noto Sans Devanagari", "Nirmala UI", "Mangal", "Kohinoor Devanagari", "Noto Sans", "Segoe UI", sans-serif',
  Telugu: '"Noto Sans Telugu", "Nirmala UI", "Gautami", "Kohinoor Telugu", "Noto Sans", "Segoe UI", sans-serif',
  Tamil: '"Noto Sans Tamil", "Nirmala UI", "Latha", "Tamil Sangam MN", "Noto Sans", "Segoe UI", sans-serif',
  Malayalam: '"Noto Sans Malayalam", "Nirmala UI", "Kartika", "Malayalam Sangam MN", "Noto Sans", "Segoe UI", sans-serif',
  Bengali: '"Noto Sans Bengali", "Nirmala UI", "Vrinda", "Kohinoor Bangla", "Noto Sans", "Segoe UI", sans-serif',
};

const DEFAULT_UNICODE_FONT_STACK = '"Nirmala UI", "Noto Sans", "Segoe UI", sans-serif';

interface TextBlockOptions {
  x: number;
  y: number;
  widthMm: number;
  fontSizePt: number;
  lineHeightMm: number;
  colorHex: string;
  colorRgb: [number, number, number];
  fontFamily: string;
  fontWeight?: 'normal' | 'bold';
  onNewPage: () => number;
}

/**
 * Checks whether text contains characters outside WinAnsi/ASCII that jsPDF's
 * built-in Helvetica font cannot encode or shape reliably.
 */
function requiresUnicodeCanvas(text: string): boolean {
  // Printable ASCII + standard whitespace + bullet U+2022 are safe in Helvetica;
  // all Indic scripts, Greek/math symbols, and other non-ASCII chars use Canvas.
  return /[^\x09\x0A\x0D\x20-\x7E\u2022]/.test(text);
}

/**
 * Splits a single oversized token into grapheme clusters when Intl.Segmenter is available
 * so complex Indic syllable clusters are never split mid-ligature.
 */
function splitGraphemes(token: string): string[] {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
    return Array.from(segmenter.segment(token), (seg) => seg.segment);
  }
  return Array.from(token);
}

/**
 * Wraps text onto lines fitting within maxWidthPx using Canvas 2D metrics,
 * preserving explicit paragraph newlines.
 */
function wrapCanvasLines(
  text: string,
  ctx: CanvasRenderingContext2D,
  maxWidthPx: number
): string[] {
  const paragraphs = text.split(/\r?\n/);
  const wrapped: string[] = [];

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) {
      wrapped.push('');
      continue;
    }

    const words = trimmed.split(/\s+/);
    let currentLine = '';

    for (const word of words) {
      const candidate = currentLine ? `${currentLine} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidthPx) {
        currentLine = candidate;
        continue;
      }

      if (currentLine) {
        wrapped.push(currentLine);
        currentLine = '';
      }

      if (ctx.measureText(word).width <= maxWidthPx) {
        currentLine = word;
      } else {
        // Hard-wrap long unspaced token (e.g. URL or long formula) by grapheme cluster
        let chunk = '';
        for (const cluster of splitGraphemes(word)) {
          const nextChunk = chunk + cluster;
          if (chunk && ctx.measureText(nextChunk).width > maxWidthPx) {
            wrapped.push(chunk);
            chunk = cluster;
          } else {
            chunk = nextChunk;
          }
        }
        currentLine = chunk;
      }
    }

    if (currentLine) {
      wrapped.push(currentLine);
    }
  }

  return wrapped.length > 0 ? wrapped : [''];
}

/**
 * Renders Unicode text via high-DPI HTML5 Canvas so browser/OS HarfBuzz/DirectWrite
 * shaping renders Indic conjuncts, vowel signs, mixed English, and math symbols accurately.
 * Automatically slices across page boundaries.
 */
function renderCanvasTextBlock(
  doc: jsPDF,
  text: string,
  opts: TextBlockOptions
): number {
  const widthPx = Math.max(1, Math.round(opts.widthMm * PX_PER_MM));
  const fontSizePx = opts.fontSizePt * PT_TO_MM * PX_PER_MM;
  const lineHeightPx = opts.lineHeightMm * PX_PER_MM;
  const weight = opts.fontWeight || 'normal';
  const fontSpec = `${weight} ${fontSizePx.toFixed(2)}px ${opts.fontFamily}`;

  const measureCanvas = document.createElement('canvas');
  measureCanvas.width = widthPx;
  measureCanvas.height = Math.ceil(lineHeightPx * 2);
  const measureCtx = measureCanvas.getContext('2d');
  if (!measureCtx) {
    throw new Error('Canvas 2D context is unavailable for Unicode PDF rendering.');
  }
  measureCtx.font = fontSpec;

  const lines = wrapCanvasLines(text, measureCtx, widthPx);

  const padTopMm = 1.1;
  const padBottomMm = 1.6;
  const padTopPx = Math.round(padTopMm * PX_PER_MM);
  const padBottomPx = Math.round(padBottomMm * PX_PER_MM);
  const baselineOffsetPx =
    padTopPx + Math.round((lineHeightPx - fontSizePx) * 0.35 + fontSizePx * 0.82);

  let y = opts.y;
  let lineIdx = 0;

  while (lineIdx < lines.length) {
    const availableMm = MAX_BODY_Y_MM - y;
    const linesThatFit = Math.floor(availableMm / opts.lineHeightMm);

    if (linesThatFit <= 0) {
      y = opts.onNewPage();
      continue;
    }

    const chunk = lines.slice(lineIdx, lineIdx + linesThatFit);
    const canvasHeightPx = Math.ceil(chunk.length * lineHeightPx + padTopPx + padBottomPx);

    const sliceCanvas = document.createElement('canvas');
    sliceCanvas.width = widthPx;
    sliceCanvas.height = canvasHeightPx;

    const sliceCtx = sliceCanvas.getContext('2d');
    if (!sliceCtx) {
      throw new Error('Canvas 2D context is unavailable for Unicode PDF rendering.');
    }

    sliceCtx.font = fontSpec;
    sliceCtx.fillStyle = opts.colorHex;
    sliceCtx.textBaseline = 'alphabetic';

    for (let i = 0; i < chunk.length; i++) {
      if (chunk[i]) {
        sliceCtx.fillText(chunk[i], 0, baselineOffsetPx + i * lineHeightPx);
      }
    }

    const imgDataUrl = sliceCanvas.toDataURL('image/png');
    const imgHeightMm = canvasHeightPx / PX_PER_MM;

    doc.addImage(
      imgDataUrl,
      'PNG',
      opts.x,
      y - padTopMm,
      opts.widthMm,
      imgHeightMm,
      undefined,
      'FAST'
    );

    y += chunk.length * opts.lineHeightMm;
    lineIdx += chunk.length;

    if (lineIdx < lines.length) {
      y = opts.onNewPage();
    }
  }

  return y;
}

/**
 * Renders pure ASCII/WinAnsi text as crisp jsPDF vector text with automatic pagination.
 */
function renderVectorTextBlock(
  doc: jsPDF,
  text: string,
  opts: TextBlockOptions
): number {
  doc.setFont('helvetica', opts.fontWeight || 'normal');
  doc.setFontSize(opts.fontSizePt);
  doc.setTextColor(opts.colorRgb[0], opts.colorRgb[1], opts.colorRgb[2]);

  const lines: string[] = doc.splitTextToSize(text, opts.widthMm);
  const baselineOffsetMm = opts.fontSizePt * PT_TO_MM * 0.85;

  let y = opts.y;
  let lineIdx = 0;

  while (lineIdx < lines.length) {
    const availableMm = MAX_BODY_Y_MM - y;
    const linesThatFit = Math.floor(availableMm / opts.lineHeightMm);

    if (linesThatFit <= 0) {
      y = opts.onNewPage();
      doc.setFont('helvetica', opts.fontWeight || 'normal');
      doc.setFontSize(opts.fontSizePt);
      doc.setTextColor(opts.colorRgb[0], opts.colorRgb[1], opts.colorRgb[2]);
      continue;
    }

    const chunk = lines.slice(lineIdx, lineIdx + linesThatFit);
    for (let i = 0; i < chunk.length; i++) {
      doc.text(chunk[i], opts.x, y + baselineOffsetMm + i * opts.lineHeightMm);
    }

    y += chunk.length * opts.lineHeightMm;
    lineIdx += chunk.length;

    if (lineIdx < lines.length) {
      y = opts.onNewPage();
      doc.setFont('helvetica', opts.fontWeight || 'normal');
      doc.setFontSize(opts.fontSizePt);
      doc.setTextColor(opts.colorRgb[0], opts.colorRgb[1], opts.colorRgb[2]);
    }
  }

  return y;
}

/**
 * Automatically selects crisp vector text for ASCII English or high-DPI Unicode Canvas
 * for Indian scripts, mathematical notation, and non-ASCII symbols.
 */
function renderSmartTextBlock(
  doc: jsPDF,
  text: string,
  opts: TextBlockOptions
): number {
  if (!text) return opts.y;
  if (requiresUnicodeCanvas(text) && typeof document !== 'undefined') {
    return renderCanvasTextBlock(doc, text, opts);
  }
  return renderVectorTextBlock(doc, text, opts);
}

/**
 * Draws a compact running header on continuation pages (page 2+).
 */
function drawContinuationHeader(doc: jsPDF, item: ApprovedTranslationItem): void {
  doc.setFillColor(2, 112, 199);
  doc.rect(0, 0, PAGE_WIDTH_MM, 11, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('EduTranslate • Verified Academic Translation', MARGIN_LEFT_MM, 7);
  doc.setFont('helvetica', 'normal');
  doc.text(`${item.courseCode} • ${item.targetLanguage}`, PAGE_WIDTH_MM - MARGIN_RIGHT_MM, 7, {
    align: 'right',
  });
}

/**
 * Applies a consistent verification footer and page numbering across all pages.
 */
function applyFootersToAllPages(doc: jsPDF): void {
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setDrawColor(226, 232, 240);
    doc.line(MARGIN_LEFT_MM, FOOTER_DIVIDER_Y_MM, PAGE_WIDTH_MM - MARGIN_RIGHT_MM, FOOTER_DIVIDER_Y_MM);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(140, 140, 140);
    doc.text(
      'Certified by EduTranslate Faculty Verification Board • For Internal Educational Use Only',
      MARGIN_LEFT_MM,
      FOOTER_TEXT_Y_MM
    );
    doc.text(`Page ${p} of ${totalPages}`, PAGE_WIDTH_MM - MARGIN_RIGHT_MM, FOOTER_TEXT_Y_MM, {
      align: 'right',
    });
  }
}

/**
 * Builds the formatted jsPDF document for an approved translation item.
 */
export function buildApprovedTranslationPDF(item: ApprovedTranslationItem): jsPDF {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const fontStack = LANGUAGE_FONT_STACK[item.targetLanguage] || DEFAULT_UNICODE_FONT_STACK;

  const startNewPage = (): number => {
    doc.addPage();
    drawContinuationHeader(doc, item);
    return CONTINUATION_TOP_MM;
  };

  const ensureSpace = (currentY: number, minHeightMm: number): number => {
    if (currentY + minHeightMm > MAX_BODY_Y_MM) {
      return startNewPage();
    }
    return currentY;
  };

  // 1. Page 1 Header Banner
  doc.setFillColor(2, 112, 199); // Academic Blue
  doc.rect(0, 0, PAGE_WIDTH_MM, 28, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('EduTranslate • Verified Academic Translation', MARGIN_LEFT_MM, 14);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  const facultyDisplay = item.facultyName?.trim() || 'Faculty Verification Board';
  doc.text(`Official Academic Study Resource • Verified by ${facultyDisplay}`, MARGIN_LEFT_MM, 22);

  // 2. Metadata Section
  let currentY = 34;
  const verifiedDate = item.verifiedAt
    ? new Date(item.verifiedAt).toLocaleDateString()
    : new Date().toLocaleDateString();

  const metadataLines = [
    `Subject: ${item.subject} (${item.courseCode})`,
    `Source Document: ${item.documentName} (Page ${item.pageNumber})`,
    `Target Language: ${item.targetLanguage} | Date: ${verifiedDate}`,
  ];

  for (const metaLine of metadataLines) {
    currentY = renderSmartTextBlock(doc, metaLine, {
      x: MARGIN_LEFT_MM,
      y: currentY,
      widthMm: CONTENT_WIDTH_MM,
      fontSizePt: 9.5,
      lineHeightMm: 5.2,
      colorHex: '#323232',
      colorRgb: [50, 50, 50],
      fontFamily: DEFAULT_UNICODE_FONT_STACK,
      onNewPage: startNewPage,
    });
  }

  currentY += 2;
  doc.setDrawColor(200, 200, 200);
  doc.line(MARGIN_LEFT_MM, currentY, PAGE_WIDTH_MM - MARGIN_RIGHT_MM, currentY);
  currentY += 6;

  // 3. Original English Textbook Paragraph
  currentY = ensureSpace(currentY, 14);
  currentY = renderVectorTextBlock(doc, 'Original English Textbook Paragraph:', {
    x: MARGIN_LEFT_MM,
    y: currentY,
    widthMm: CONTENT_WIDTH_MM,
    fontSizePt: 11,
    lineHeightMm: 6,
    colorHex: '#0f172a',
    colorRgb: [15, 23, 42],
    fontFamily: LANGUAGE_FONT_STACK.English,
    fontWeight: 'bold',
    onNewPage: startNewPage,
  });
  currentY += 1.5;

  currentY = renderSmartTextBlock(doc, item.originalText, {
    x: MARGIN_LEFT_MM,
    y: currentY,
    widthMm: CONTENT_WIDTH_MM,
    fontSizePt: 9.5,
    lineHeightMm: 5.2,
    colorHex: '#464646',
    colorRgb: [70, 70, 70],
    fontFamily: LANGUAGE_FONT_STACK.English,
    onNewPage: startNewPage,
  });
  currentY += 6;

  // 4. Faculty-Verified Native Translation
  currentY = ensureSpace(currentY, 16);
  currentY = renderVectorTextBlock(
    doc,
    `Faculty-Verified ${item.targetLanguage} Translation:`,
    {
      x: MARGIN_LEFT_MM,
      y: currentY,
      widthMm: CONTENT_WIDTH_MM,
      fontSizePt: 11,
      lineHeightMm: 6,
      colorHex: '#0270c7',
      colorRgb: [2, 112, 199],
      fontFamily: LANGUAGE_FONT_STACK.English,
      fontWeight: 'bold',
      onNewPage: startNewPage,
    }
  );
  currentY += 1.5;

  currentY = renderSmartTextBlock(doc, item.verifiedText, {
    x: MARGIN_LEFT_MM,
    y: currentY,
    widthMm: CONTENT_WIDTH_MM,
    fontSizePt: 10,
    lineHeightMm: 5.8,
    colorHex: '#141414',
    colorRgb: [20, 20, 20],
    fontFamily: fontStack,
    onNewPage: startNewPage,
  });
  currentY += 7;

  // 5. Technical Engineering Glossary (with native-language terms & English definitions)
  if (item.glossary && item.glossary.length > 0) {
    currentY = ensureSpace(currentY, 18);
    currentY = renderVectorTextBlock(doc, 'Technical Engineering Glossary:', {
      x: MARGIN_LEFT_MM,
      y: currentY,
      widthMm: CONTENT_WIDTH_MM,
      fontSizePt: 11,
      lineHeightMm: 6,
      colorHex: '#0f172a',
      colorRgb: [15, 23, 42],
      fontFamily: LANGUAGE_FONT_STACK.English,
      fontWeight: 'bold',
      onNewPage: startNewPage,
    });
    currentY += 2;

    for (const entry of item.glossary) {
      currentY = ensureSpace(currentY, 14);

      const termLabel = `• ${entry.term}`;
      currentY = renderSmartTextBlock(doc, termLabel, {
        x: MARGIN_LEFT_MM + 2,
        y: currentY,
        widthMm: CONTENT_WIDTH_MM - 2,
        fontSizePt: 9.5,
        lineHeightMm: 5,
        colorHex: '#0270c7',
        colorRgb: [2, 112, 199],
        fontFamily: fontStack,
        fontWeight: 'bold',
        onNewPage: startNewPage,
      });

      if (entry.nativeTerm && entry.nativeTerm.trim()) {
        currentY = renderSmartTextBlock(doc, entry.nativeTerm.trim(), {
          x: MARGIN_LEFT_MM + 6,
          y: currentY,
          widthMm: CONTENT_WIDTH_MM - 6,
          fontSizePt: 9.5,
          lineHeightMm: 5.4,
          colorHex: '#1e293b',
          colorRgb: [30, 41, 59],
          fontFamily: fontStack,
          onNewPage: startNewPage,
        });
      }

      if (entry.definition && entry.definition.trim()) {
        currentY = renderSmartTextBlock(doc, entry.definition.trim(), {
          x: MARGIN_LEFT_MM + 6,
          y: currentY,
          widthMm: CONTENT_WIDTH_MM - 6,
          fontSizePt: 9,
          lineHeightMm: 4.8,
          colorHex: '#505050',
          colorRgb: [80, 80, 80],
          fontFamily: LANGUAGE_FONT_STACK.English,
          onNewPage: startNewPage,
        });
      }

      currentY += 2.5;
    }
  }

  // 6. Apply Footer & Page Numbers to every page
  applyFootersToAllPages(doc);

  return doc;
}

/**
 * Generates and downloads the PDF sheet for an approved translation item,
 * preserving the existing filename convention.
 */
export function downloadApprovedTranslationPDF(item: ApprovedTranslationItem): void {
  const doc = buildApprovedTranslationPDF(item);
  doc.save(`EduTranslate_${item.courseCode}_p${item.pageNumber}_${item.targetLanguage}.pdf`);
}
