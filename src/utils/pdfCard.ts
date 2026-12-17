/**
 * Builds a standards-compliant PDF 1.4 containing a high-resolution JPEG card
 * with clickable `/Subtype /Link` URI annotations over both the CTA button and full card.
 * Zero external dependencies — runs completely client-side.
 */
function sanitizePdfUri(uri: string): string {
  return uri.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

export function buildClickablePdfFromJpeg(
  jpegBytes: Uint8Array,
  imgWidth: number,
  imgHeight: number,
  targetUrl: string,
): Blob {
  // 540pt wide page (0.5pt per px at 1080px = crisp 144 DPI)
  const pageW = 540;
  const pageH = Math.round((imgHeight / imgWidth) * pageW);
  const safeUri = sanitizePdfUri(targetUrl.trim() || 'https://example.com');

  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [0]; // obj 0 is free
  let cursor = 0;

  const pushBytes = (bytes: Uint8Array) => {
    chunks.push(bytes);
    cursor += bytes.length;
  };

  const pushStr = (text: string) => {
    pushBytes(encoder.encode(text));
  };

  const beginObj = (id: number) => {
    offsets[id] = cursor;
    pushStr(`${id} 0 obj\r\n`);
  };

  const endObj = () => {
    pushStr('\r\nendobj\r\n');
  };

  // Header with binary marker
  pushStr('%PDF-1.4\r\n%\xE2\xE3\xCF\xD3\r\n');

  // 1: Catalog
  beginObj(1);
  pushStr('<< /Type /Catalog /Pages 2 0 R >>');
  endObj();

  // 2: Pages
  beginObj(2);
  pushStr('<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  endObj();

  // 3: Page (with link annotation covering the card & CTA button)
  beginObj(3);
  pushStr(
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R /Annots [6 0 R] >>`,
  );
  endObj();

  // 4: JPEG Image XObject (/DCTDecode)
  beginObj(4);
  pushStr(
    `<< /Type /XObject /Subtype /Image /Width ${imgWidth} /Height ${imgHeight} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\r\nstream\r\n`,
  );
  pushBytes(jpegBytes);
  pushStr('\r\nendstream');
  endObj();

  // 5: Page Content Stream
  const contentStream = `q ${pageW} 0 0 ${pageH} 0 0 cm /Im0 Do Q`;
  beginObj(5);
  pushStr(`<< /Length ${contentStream.length} >>\r\nstream\r\n${contentStream}\r\nendstream`);
  endObj();

  // 6: Clickable Link Annotation (full card + button opens website directly from WhatsApp PDF)
  beginObj(6);
  pushStr(
    `<< /Type /Annot /Subtype /Link /Rect [0 0 ${pageW} ${pageH}] /Border [0 0 0] /A << /Type /Action /S /URI /URI (${safeUri}) >> >>`,
  );
  endObj();

  // Cross-reference table
  const xrefPos = cursor;
  pushStr('xref\r\n0 7\r\n0000000000 65535 f \r\n');
  for (let i = 1; i <= 6; i++) {
    const padded = String(offsets[i]).padStart(10, '0');
    pushStr(`${padded} 00000 n \r\n`);
  }

  pushStr(`trailer\r\n<< /Size 7 /Root 1 0 R >>\r\nstartxref\r\n${xrefPos}\r\n%%EOF\r\n`);

  const merged = new Uint8Array(cursor);
  let writePos = 0;
  for (const part of chunks) {
    merged.set(part, writePos);
    writePos += part.length;
  }

  return new Blob([merged], { type: 'application/pdf' });
}
