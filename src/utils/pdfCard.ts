/**
 * Builds a standards-compliant PDF 1.4 containing a high-resolution JPEG card
 * PLUS:
 * 1) Focused `/Subtype /Link` URI annotation over the CTA button (`Rect` with `/F 4`)
 * 2) Native PDF vector text (`/F1 /Helvetica`) displaying the target URL at the bottom
 *    with its own `/Subtype /Link` annotation so mobile viewers (Android Drive, iOS
 *    QuickLook, Chrome, Edge, Adobe) always detect and open the link on tap.
 */
function sanitizePdfText(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

export interface PdfButtonRect {
  x: number; // canvas px
  y: number; // canvas px (top-down)
  w: number; // canvas px
  h: number; // canvas px
}

export function buildClickablePdfFromJpeg(
  jpegBytes: Uint8Array,
  imgWidth: number,
  imgHeight: number,
  targetUrl: string,
  buttonRect: PdfButtonRect = { x: 205, y: 1205, w: 670, h: 80 },
): Blob {
  const pageW = 540;
  const scale = pageW / imgWidth;
  const pageH = Math.round(imgHeight * scale);
  const rawUrl = targetUrl.trim() || 'https://example.com';
  const normalizedUrl = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;
  const safeUri = sanitizePdfText(normalizedUrl);

  // Convert canvas top-down button rect into PDF bottom-up coordinates
  const btnX0 = Math.round(buttonRect.x * scale);
  const btnX1 = Math.round((buttonRect.x + buttonRect.w) * scale);
  const btnY1 = Math.round(pageH - buttonRect.y * scale);
  const btnY0 = Math.round(pageH - (buttonRect.y + buttonRect.h) * scale);

  // Native PDF text URL centered cleanly below the button inside the cream arch
  const displayUrl = normalizedUrl.length > 62 ? `${normalizedUrl.slice(0, 59)}...` : normalizedUrl;
  const safeDisplayUrl = sanitizePdfText(displayUrl);
  const fontSize = 10;
  const approxTextWidth = displayUrl.length * 5.0;
  const textX = Math.max(55, Math.round((pageW - approxTextWidth) / 2));
  const textY = Math.max(46, btnY0 - 20);
  const urlRectY0 = Math.max(36, textY - 8);
  const urlRectY1 = textY + 14;

  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [0];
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

  // PDF 1.4 Header + 4 raw high-bit binary bytes
  pushStr('%PDF-1.4\r\n');
  pushBytes(new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0d, 0x0a]));

  // 1: Catalog
  beginObj(1);
  pushStr('<< /Type /Catalog /Pages 2 0 R >>');
  endObj();

  // 2: Pages
  beginObj(2);
  pushStr('<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  endObj();

  // 3: Page with XObject Image + Standard Helvetica Font + 2 Link Annotations
  beginObj(3);
  pushStr(
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Resources << /XObject << /Im0 4 0 R >> /Font << /F1 8 0 R >> >> /Contents 5 0 R /Annots [6 0 R 7 0 R] >>`,
  );
  endObj();

  // 4: JPEG Image XObject
  beginObj(4);
  pushStr(
    `<< /Type /XObject /Subtype /Image /Width ${imgWidth} /Height ${imgHeight} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\r\nstream\r\n`,
  );
  pushBytes(jpegBytes);
  pushStr('\r\nendstream');
  endObj();

  // 5: Page Content Stream (Image + Selectable Clickable URL Text below button)
  const contentStream = [
    `q ${pageW} 0 0 ${pageH} 0 0 cm /Im0 Do Q`,
    `BT /F1 ${fontSize} Tf 0.478 0.247 0.188 rg 1 0 0 1 ${textX} ${textY} Tm (${safeDisplayUrl}) Tj ET`,
  ].join('\n');
  beginObj(5);
  pushStr(`<< /Length ${contentStream.length} >>\r\nstream\r\n${contentStream}\r\nendstream`);
  endObj();

  // 6: Link Annotation over the "Click Here to Open Animated Invitation" button
  beginObj(6);
  pushStr(
    `<< /Type /Annot /Subtype /Link /Rect [${btnX0} ${btnY0} ${btnX1} ${btnY1}] /F 4 /Border [0 0 0] /BS << /W 0 >> /H /I /A << /Type /Action /S /URI /URI (${safeUri}) >> >>`,
  );
  endObj();

  // 7: Link Annotation over the visible URL text line
  beginObj(7);
  pushStr(
    `<< /Type /Annot /Subtype /Link /Rect [50 ${urlRectY0} ${pageW - 50} ${urlRectY1}] /F 4 /Border [0 0 0] /BS << /W 0 >> /H /I /A << /Type /Action /S /URI /URI (${safeUri}) >> >>`,
  );
  endObj();

  // 8: Built-in Helvetica Type1 Font for the URL text layer
  beginObj(8);
  pushStr('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
  endObj();

  // Cross-reference table
  const xrefPos = cursor;
  pushStr('xref\r\n0 9\r\n0000000000 65535 f \r\n');
  for (let i = 1; i <= 8; i++) {
    const padded = String(offsets[i]).padStart(10, '0');
    pushStr(`${padded} 00000 n \r\n`);
  }

  pushStr(`trailer\r\n<< /Size 9 /Root 1 0 R >>\r\nstartxref\r\n${xrefPos}\r\n%%EOF\r\n`);

  const merged = new Uint8Array(cursor);
  let writePos = 0;
  for (const part of chunks) {
    merged.set(part, writePos);
    writePos += part.length;
  }

  return new Blob([merged], { type: 'application/pdf' });
}
