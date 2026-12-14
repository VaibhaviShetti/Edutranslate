/**
 * EduTranslate PDF Extractor
 *
 * Uses pdfjs-dist v6 to extract readable academic text from PDF files.
 * NEVER uses File.text(), Buffer.toString('utf8'), or UTF-8 binary decoding.
 * Always reads PDFs as ArrayBuffer → Uint8Array → pdfjs.getDocument().
 */

import { PDFParagraph } from '@/types';

export interface ExtractedPDFResult {
  paragraphs: PDFParagraph[];
  totalPages: number;
  isScanned: boolean;
  errorMessage?: string;
}

/** Returns true if the string looks like raw PDF binary/metadata, not human text */
function isRawPDFBinary(text: string): boolean {
  if (text.startsWith('%PDF')) return true;
  if (text.includes('/Type /Catalog') || text.includes('/Type/Catalog')) return true;
  if (text.includes('endobj') && text.includes('obj\n')) return true;
  if (text.includes('xref') && text.includes('trailer')) return true;
  return false;
}

/**
 * Given all text items from a single PDF page, group them into logical paragraphs.
 * Uses y-coordinate proximity to detect line breaks and paragraph breaks.
 */
function groupItemsIntoParagraphs(
  // pdfjs text items have `str` and `transform` (6-element matrix)
  items: Array<{ str: string; transform: number[] }>,
  pageNumber: number,
  startIndex: number
): PDFParagraph[] {
  if (!items || items.length === 0) return [];

  // Sort top-to-bottom (y desc), then left-to-right (x asc)
  const sorted = [...items].sort((a, b) => {
    const dy = b.transform[5] - a.transform[5];
    if (Math.abs(dy) > 3) return dy;
    return a.transform[4] - b.transform[4];
  });

  // Merge items into lines by proximity of y coordinate
  const lines: { y: number; text: string }[] = [];
  for (const item of sorted) {
    if (!item.str || !item.str.trim()) continue;
    const y = item.transform[5];
    const last = lines[lines.length - 1];
    if (last && Math.abs(y - last.y) < 5) {
      // Same line: append with a space
      last.text += (last.text.endsWith(' ') ? '' : ' ') + item.str;
    } else {
      lines.push({ y, text: item.str });
    }
  }

  // Build paragraph groups by detecting blank lines or large Y gaps
  const paragraphGroups: string[][] = [];
  let currentGroup: string[] = [];
  let prevY: number | null = null;

  for (const line of lines) {
    const lineText = line.text.replace(/\s+/g, ' ').trim();
    if (!lineText) continue;

    const gap = prevY !== null ? Math.abs(prevY - line.y) : 0;
    // If gap > 20 units (approximate blank line), start a new paragraph group
    if (prevY !== null && gap > 20 && currentGroup.length > 0) {
      paragraphGroups.push(currentGroup);
      currentGroup = [];
    }
    currentGroup.push(lineText);
    prevY = line.y;
  }
  if (currentGroup.length > 0) paragraphGroups.push(currentGroup);

  // Convert paragraph groups to PDFParagraph objects, filtering junk
  const result: PDFParagraph[] = [];
  let paraIdx = 0;

  for (const group of paragraphGroups) {
    const combined = group.join(' ').replace(/\s+/g, ' ').trim();

    // Filter: must be at least 40 chars, contain alphabetic characters, no raw PDF data
    if (
      combined.length >= 40 &&
      /[a-zA-Z]{3,}/.test(combined) &&
      !isRawPDFBinary(combined)
    ) {
      // Detect heading: starts with number+dot or uppercase word(s) ending with ':'
      const headingMatch =
        combined.match(/^(\d+[\.\d]*\s+[A-Z][A-Za-z\s]{3,30})(?:[:\.]|\s{2,})/) ||
        combined.match(/^([A-Z][A-Z\s]{4,30}:)/);
      const heading = headingMatch
        ? headingMatch[1].trim()
        : `§ ${pageNumber}.${paraIdx + 1}`;

      result.push({
        id: `p-pg${pageNumber}-idx${startIndex + paraIdx}`,
        pageNumber,
        paragraphIndex: paraIdx,
        heading,
        text: combined,
      });
      paraIdx++;
    }
  }

  return result;
}

/**
 * Main extraction function.
 * Reads a File as ArrayBuffer, parses with pdfjs-dist v6, extracts text paragraphs.
 */
export async function extractPDFParagraphs(file: File): Promise<ExtractedPDFResult> {
  try {
    // ── Step 1: Read as ArrayBuffer (NEVER use file.text() for PDF) ──
    const arrayBuffer = await file.arrayBuffer();
    const uint8 = new Uint8Array(arrayBuffer);

    // ── Step 2: Validate PDF header ──
    const magic = String.fromCharCode(uint8[0], uint8[1], uint8[2], uint8[3]);
    if (magic !== '%PDF') {
      // Not a PDF — try treating it as a plain text file
      const decoder = new TextDecoder('utf-8', { fatal: false });
      const rawText = decoder.decode(uint8);

      if (isRawPDFBinary(rawText)) {
        return {
          paragraphs: [],
          totalPages: 0,
          isScanned: false,
          errorMessage:
            'This file is not a valid PDF. Please upload a text-based PDF document.',
        };
      }

      // Plain text: split by double newlines into paragraphs
      const textBlocks = rawText
        .split(/\r?\n\s*\r?\n/)
        .map((b) => b.replace(/\s+/g, ' ').trim())
        .filter((b) => b.length >= 40 && /[a-zA-Z]{3,}/.test(b));

      const paragraphs: PDFParagraph[] = textBlocks.slice(0, 30).map((text, idx) => ({
        id: `p-txt-${idx}`,
        pageNumber: Math.floor(idx / 5) + 1,
        paragraphIndex: idx % 5,
        heading: `Section ${Math.floor(idx / 5) + 1}.${(idx % 5) + 1}`,
        text,
      }));

      return {
        paragraphs,
        totalPages: Math.max(1, Math.ceil(paragraphs.length / 5)),
        isScanned: false,
      };
    }

    // ── Step 3: Dynamically import pdfjs-dist (client-side only) ──
    // Using dynamic import avoids SSR issues with the PDF.js worker
    const pdfjsLib = await import('pdfjs-dist');

    // Set the worker source to the CDN (avoids complex webpack config for Next.js)
    // pdfjs-dist v6 uses .mjs workers
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

    // ── Step 4: Load and parse the PDF document ──
    const loadingTask = pdfjsLib.getDocument({ data: uint8 });
    const pdfDoc = await loadingTask.promise;

    const totalPages = pdfDoc.numPages;
    const allParagraphs: PDFParagraph[] = [];
    let totalExtractedChars = 0;
    let globalIndex = 0;

    // ── Step 5: Extract text from each page ──
    const pagesToProcess = Math.min(totalPages, 25); // cap at 25 pages
    for (let pageNum = 1; pageNum <= pagesToProcess; pageNum++) {
      const page = await pdfDoc.getPage(pageNum);
      const textContent = await page.getTextContent();

      // pdfjs v6 TextItem has { str, transform, ... }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const items = (textContent.items as any[])
        .filter(
          (item) =>
            item &&
            typeof item.str === 'string' &&
            Array.isArray(item.transform) &&
            item.transform.length >= 6
        )
        .map((item) => ({ str: item.str as string, transform: item.transform as number[] }));

      totalExtractedChars += items.reduce((s, i) => s + i.str.length, 0);

      const pageParagraphs = groupItemsIntoParagraphs(items, pageNum, globalIndex);
      allParagraphs.push(...pageParagraphs);
      globalIndex += pageParagraphs.length;
    }

    // ── Step 6: Detect scanned (image-only) PDFs ──
    if (totalExtractedChars < 80 && totalPages > 0) {
      return {
        paragraphs: [],
        totalPages,
        isScanned: true,
        errorMessage:
          'This PDF appears to be scanned (image-based) and does not contain selectable text. ' +
          'Please use an OCR tool (such as Adobe Acrobat or Google Drive) to convert it to ' +
          'a text-based PDF, then re-upload.',
      };
    }

    if (allParagraphs.length === 0) {
      return {
        paragraphs: [],
        totalPages,
        isScanned: false,
        errorMessage:
          'No readable paragraphs were found in this PDF. The document may be encrypted, ' +
          'use an unsupported font encoding, or contain only images. Please try a different PDF.',
      };
    }

    return {
      paragraphs: allParagraphs.slice(0, 60),
      totalPages,
      isScanned: false,
    };
  } catch (err: unknown) {
    console.error('[EduTranslate] PDF extraction error:', err);
    const msg = err instanceof Error ? err.message : String(err);
    return {
      paragraphs: [],
      totalPages: 0,
      isScanned: false,
      errorMessage: `PDF parsing failed: ${msg}. Please ensure the file is a valid, non-encrypted, text-based PDF.`,
    };
  }
}
