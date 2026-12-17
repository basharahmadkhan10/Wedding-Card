import { PDFDocument, PDFName, PDFString, StandardFonts, rgb } from 'pdf-lib';

export interface PdfButtonRect {
  x: number; // canvas px
  y: number; // canvas px (top-down)
  w: number; // canvas px
  h: number; // canvas px
}

/**
 * Generates a 100% spec-compliant PDF using `pdf-lib` with:
 * - High-resolution embedded JPEG card
 * - Real Helvetica PDF text layer showing the full URL underneath the CTA button
 * - Properly registered indirect `/Subtype /Link` URI annotations over the button,
 *   URL text, and card body for iOS QuickLook, Android Drive PDF Viewer, Chrome, & Adobe.
 */
export async function buildClickablePdfFromJpeg(
  jpegBytes: Uint8Array,
  imgWidth: number,
  imgHeight: number,
  targetUrl: string,
  buttonRect: PdfButtonRect = { x: 205, y: 1205, w: 670, h: 80 },
): Promise<Blob> {
  const pageW = 540;
  const scale = pageW / imgWidth;
  const pageH = Math.round(imgHeight * scale);

  const rawUrl = targetUrl.trim() || 'https://example.com';
  const normalizedUrl = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;

  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle('Rumana weds Zakaullah — Nikkah Invitation');
  pdfDoc.setSubject('Tap the invitation button to open the animated digital wedding card');

  const page = pdfDoc.addPage([pageW, pageH]);
  const jpgImage = await pdfDoc.embedJpg(jpegBytes);
  const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  // Draw full card artwork
  page.drawImage(jpgImage, {
    x: 0,
    y: 0,
    width: pageW,
    height: pageH,
  });

  // Convert canvas top-down button rect into PDF bottom-up coordinates
  const btnX0 = Math.round(buttonRect.x * scale);
  const btnX1 = Math.round((buttonRect.x + buttonRect.w) * scale);
  const btnY1 = Math.round(pageH - buttonRect.y * scale);
  const btnY0 = Math.round(pageH - (buttonRect.y + buttonRect.h) * scale);

  // Draw real selectable/auto-detectable URL text centered below the button
  const fontSize = normalizedUrl.length > 48 ? 9.5 : 10.5;
  const textWidth = font.widthOfTextAtSize(normalizedUrl, fontSize);
  const textX = Math.max(48, (pageW - textWidth) / 2);
  const textY = Math.max(48, btnY0 - 20);

  page.drawText(normalizedUrl, {
    x: textX,
    y: textY,
    size: fontSize,
    font,
    color: rgb(0.478, 0.247, 0.188),
  });

  // Subtle underline beneath the URL text
  page.drawLine({
    start: { x: textX, y: textY - 2.5 },
    end: { x: textX + textWidth, y: textY - 2.5 },
    thickness: 0.75,
    color: rgb(0.478, 0.247, 0.188),
  });

  // Helper to create indirect PDF Link annotation (required by iOS QuickLook & Android Drive)
  const addLinkAnnotation = (rect: [number, number, number, number]) => {
    const linkAnnot = pdfDoc.context.obj({
      Type: 'Annot',
      Subtype: 'Link',
      Rect: rect,
      Border: [0, 0, 0],
      F: 4, // Print flag
      H: PDFName.of('I'),
      A: {
        Type: 'Action',
        S: 'URI',
        URI: PDFString.of(normalizedUrl),
      },
    });
    const ref = pdfDoc.context.register(linkAnnot);
    page.node.addAnnot(ref);
  };

  // 1) Annotation directly over the "Click Here to Open Animated Invitation" button
  addLinkAnnotation([btnX0, btnY0, btnX1, btnY1]);

  // 2) Annotation directly over the printed URL text
  addLinkAnnotation([
    Math.max(40, Math.round(textX - 8)),
    Math.max(36, Math.round(textY - 8)),
    Math.min(pageW - 40, Math.round(textX + textWidth + 8)),
    Math.round(textY + fontSize + 6),
  ]);

  // 3) Annotation over the couple & names area so tapping the card works too
  addLinkAnnotation([60, btnY1 + 12, pageW - 60, pageH - 60]);

  const pdfBytes = await pdfDoc.save();
  return new Blob([pdfBytes.slice().buffer], { type: 'application/pdf' });
}
