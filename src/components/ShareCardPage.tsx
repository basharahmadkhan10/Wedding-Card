import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, Copy, Download, FileText, Image as ImageIcon, Share2 } from 'lucide-react';
import { BARAT_WEDDING } from '../data/weddingData';
import { buildClickablePdfFromJpeg } from '../utils/pdfCard';

const CARD_W = 1080;
const CARD_H = 1440;

function traceRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  rTop: number,
  rBot: number = rTop,
) {
  ctx.beginPath();
  ctx.moveTo(x + rTop, y);
  ctx.lineTo(x + w - rTop, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rTop);
  ctx.lineTo(x + w, y + h - rBot);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rBot, y + h);
  ctx.lineTo(x + rBot, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rBot);
  ctx.lineTo(x, y + rTop);
  ctx.quadraticCurveTo(x, y, x + rTop, y);
  ctx.closePath();
}

function loadLocalImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = async () => {
      try {
        if (typeof img.decode === 'function') {
          await img.decode();
        }
      } catch {
        // Ignore decode warning if already loaded
      }
      resolve(img);
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export const ShareCardPage: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [targetUrl, setTargetUrl] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.origin : 'https://wedding-card.vercel.app',
  );
  const [isReady, setIsReady] = useState(false);
  const [copiedMsg, setCopiedMsg] = useState(false);

  const drawCard = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    try {
      await document.fonts.ready;
    } catch {
      // Proceed with fallback fonts if font loading fails
    }

    const coupleImg =
      (await loadLocalImage('/images/couple-illustration.jpg')) ??
      (await loadLocalImage('/images/couple-illustration.webp'));

    // 1. Warm Obsidian Espresso Backdrop
    ctx.fillStyle = '#140e0d';
    ctx.fillRect(0, 0, CARD_W, CARD_H);

    const glow = ctx.createRadialGradient(CARD_W / 2, 320, 40, CARD_W / 2, 420, 660);
    glow.addColorStop(0, 'rgba(212, 152, 130, 0.24)');
    glow.addColorStop(1, 'rgba(20, 14, 13, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, CARD_W, CARD_H);

    // Outer Rose-Gold Double Frame
    ctx.strokeStyle = '#c58976';
    ctx.lineWidth = 4;
    ctx.strokeRect(30, 30, CARD_W - 60, CARD_H - 60);
    ctx.strokeStyle = 'rgba(197, 137, 118, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(46, 46, CARD_W - 92, CARD_H - 92);

    // Inner Champagne Cream Arch
    const archX = 88;
    const archY = 82;
    const archW = CARD_W - 176;
    const archH = CARD_H - 164;
    const archR = archW / 2;

    const creamGrad = ctx.createLinearGradient(0, archY, 0, archY + archH);
    creamGrad.addColorStop(0, '#fcf5ee');
    creamGrad.addColorStop(0.55, '#f6e8da');
    creamGrad.addColorStop(1, '#ecd6c3');

    traceRoundedRect(ctx, archX, archY, archW, archH, archR, 38);
    ctx.fillStyle = creamGrad;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#c58976';
    ctx.stroke();

    // Bismillah Arabic Header
    ctx.textAlign = 'center';
    ctx.fillStyle = '#7a3f30';
    ctx.font = '46px "Amiri", Georgia, serif';
    ctx.fillText('بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ', CARD_W / 2, 222);

    // "YOU ARE INVITED WITH FAMILY" Pill
    const pillW = 470;
    const pillH = 52;
    const pillX = (CARD_W - pillW) / 2;
    const pillY = 254;
    traceRoundedRect(ctx, pillX, pillY, pillW, pillH, 26);
    ctx.fillStyle = '#2a1916';
    ctx.fill();

    ctx.fillStyle = '#fae0d4';
    ctx.font = '600 22px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText('YOU ARE INVITED WITH FAMILY', CARD_W / 2, pillY + 34);

    // Couple Illustration inside Arch Window
    const iw = 384;
    const ih = 456;
    const ix = (CARD_W - iw) / 2;
    const iy = 334;

    if (coupleImg) {
      ctx.save();
      traceRoundedRect(ctx, ix, iy, iw, ih, iw / 2, 22);
      ctx.clip();
      ctx.fillStyle = '#faf2e8';
      ctx.fillRect(ix, iy, iw, ih);

      const drawH = Math.round((coupleImg.height / coupleImg.width) * iw);
      ctx.drawImage(coupleImg, ix, iy + 6, iw, drawH);
      ctx.restore();

      traceRoundedRect(ctx, ix, iy, iw, ih, iw / 2, 22);
      ctx.strokeStyle = 'rgba(197, 137, 118, 0.8)';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }

    // Couple Names
    ctx.fillStyle = '#7a3f30';
    ctx.font = 'italic 92px "Great Vibes", Georgia, cursive';
    ctx.fillText(BARAT_WEDDING.bride.firstName.en, CARD_W / 2, 882);

    ctx.fillStyle = '#9f5c49';
    ctx.font = 'italic 600 32px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('—  weds  —', CARD_W / 2, 930);

    ctx.fillStyle = '#7a3f30';
    ctx.font = 'italic 92px "Great Vibes", Georgia, cursive';
    ctx.fillText(BARAT_WEDDING.groom.firstName.en, CARD_W / 2, 1018);

    // Divider
    ctx.strokeStyle = 'rgba(197, 137, 118, 0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(260, 1052);
    ctx.lineTo(CARD_W - 260, 1052);
    ctx.stroke();

    // Ceremony Date, Time & Venue
    ctx.fillStyle = '#2a1916';
    ctx.font = '700 32px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(
      `${BARAT_WEDDING.event.title.en}  ·  ${BARAT_WEDDING.event.displayDate.en}`,
      CARD_W / 2,
      1102,
    );

    ctx.fillStyle = '#5a3b32';
    ctx.font = '600 25px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText(
      `${BARAT_WEDDING.event.displayTime.en}  |  ${BARAT_WEDDING.event.dinnerTime.en}`,
      CARD_W / 2,
      1145,
    );

    ctx.fillStyle = '#7a3f30';
    ctx.font = '600 24px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText(
      `${BARAT_WEDDING.event.venueName.en}, ${BARAT_WEDDING.event.venueAddress.en}`,
      CARD_W / 2,
      1186,
    );

    // Prominent Clickable Button inside Card (leaves clean space underneath for PDF link text)
    const btnW = 670;
    const btnH = 80;
    const btnX = (CARD_W - btnW) / 2;
    const btnY = 1205;

    const btnGrad = ctx.createLinearGradient(btnX, btnY, btnX + btnW, btnY);
    btnGrad.addColorStop(0, '#2a1916');
    btnGrad.addColorStop(0.5, '#3b2521');
    btnGrad.addColorStop(1, '#2a1916');

    traceRoundedRect(ctx, btnX, btnY, btnW, btnH, 40);
    ctx.fillStyle = btnGrad;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#c58976';
    ctx.stroke();

    ctx.fillStyle = '#fae0d4';
    ctx.font = '700 26px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText('Click Here to Open Animated Invitation  →', CARD_W / 2, btnY + 49);

    setIsReady(true);
  }, []);

  useEffect(() => {
    void drawCard();
  }, [drawCard]);

  const handleDownloadPdf = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.toBlob(
      async (blob) => {
        if (!blob) return;
        const buf = await blob.arrayBuffer();
        const pdfBlob = buildClickablePdfFromJpeg(
          new Uint8Array(buf),
          CARD_W,
          CARD_H,
          targetUrl,
          { x: 205, y: 1205, w: 670, h: 80 },
        );
        const url = URL.createObjectURL(pdfBlob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'Rumana-Zakaullah-Nikkah-Card.pdf';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      },
      'image/jpeg',
      0.92,
    );
  }, [targetUrl]);

  const handleDownloadPng = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = 'Rumana-Zakaullah-Nikkah-Card.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }, []);

  const handleCopyWhatsAppText = useCallback(async () => {
    const msg = `بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ\n*Assalamu Alaikum!*\n\nYou are warmly invited with your family to the *Nikkah Ceremony* of\n✨ *Rumana weds Zakaullah* ✨\n\n📅 *Date:* Saturday, 27 March 2027\n🕖 *Time & Dinner:* 07:00 PM Onwards\n📍 *Venue:* Garv Hotel & Resort, Near Bisar Talab, Gaya, Bihar\n\n💌 *Tap below to open your animated invitation & accept:*\n${targetUrl}`;
    try {
      await navigator.clipboard.writeText(msg);
      setCopiedMsg(true);
      window.setTimeout(() => setCopiedMsg(false), 2200);
    } catch {
      // Ignore clipboard permission failure
    }
  }, [targetUrl]);

  return (
    <div className="min-h-screen bg-onyx-luxury text-[#faf0e6] px-4 py-8">
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <a
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-[#c58976]/60 bg-[#1b1211] px-4 py-2 text-xs font-semibold text-[#fae0d4] hover:border-[#fae0d4]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Live Invitation</span>
          </a>

          <h1 className="font-serif text-2xl sm:text-3xl gold-foil-text-light">
            WhatsApp Clickable Invitation Card
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Card Preview */}
          <div className="lg:col-span-6 flex justify-center">
            <canvas
              ref={canvasRef}
              width={CARD_W}
              height={CARD_H}
              className="w-full max-w-[400px] rounded-2xl border border-[#c58976]/70 shadow-2xl"
            />
          </div>

          {/* Export Controls */}
          <div className="lg:col-span-6 rounded-3xl border border-[#c58976]/70 bg-cream-arch p-6 sm:p-8 text-[#2a1916] space-y-5 shadow-xl">
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#2a1916]">
                Send as Clickable Card on WhatsApp
              </h2>
              <p className="mt-1.5 text-xs sm:text-sm text-[#5a3b32] leading-relaxed">
                Send the <strong>Clickable PDF Card</strong> on WhatsApp: when guests open the PDF, both the <strong>“Click Here to Open Animated Invitation”</strong> button and the website link printed below it are clickable and launch your animated site directly.
              </p>
            </div>

            <div>
              <label
                htmlFor="invite-url"
                className="block text-xs font-bold uppercase tracking-wider text-[#5a3b32]"
              >
                Your Deployed Website Link (attached to the card button)
              </label>
              <input
                id="invite-url"
                type="url"
                value={targetUrl}
                onChange={(e) => setTargetUrl(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#c58976] bg-[#fffaf5] px-4 py-2.5 text-sm text-[#2a1916] focus:border-[#2a1916] focus:outline-none"
              />
            </div>

            <div className="space-y-3 pt-1">
              <button
                type="button"
                disabled={!isReady}
                onClick={handleDownloadPdf}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#2a1916] px-6 py-3.5 text-xs sm:text-sm font-bold uppercase tracking-wider text-[#fae0d4] shadow-lg hover:bg-[#3b2521] disabled:opacity-50 cursor-pointer"
              >
                <FileText className="h-4 w-4 text-[#e7b9a7]" />
                <span>Download Clickable PDF Card (Best for WhatsApp)</span>
                <Download className="h-4 w-4" />
              </button>

              <button
                type="button"
                disabled={!isReady}
                onClick={handleDownloadPng}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#8d4f3e] bg-[#fffaf5] px-6 py-3 text-xs sm:text-sm font-semibold text-[#6d3729] hover:bg-[#f2ded0] disabled:opacity-50 cursor-pointer"
              >
                <ImageIcon className="h-4 w-4" />
                <span>Download Card Image (PNG)</span>
              </button>

              <button
                type="button"
                onClick={handleCopyWhatsAppText}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#c58976] bg-[#fffaf5] px-6 py-3 text-xs sm:text-sm font-semibold text-[#2a1916] hover:bg-[#f2ded0] cursor-pointer"
              >
                {copiedMsg ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-700" />
                    <span>Copied WhatsApp Message + Link Preview!</span>
                  </>
                ) : (
                  <>
                    <Share2 className="h-4 w-4 text-[#7a3f30]" />
                    <span>Copy WhatsApp Caption + Rich Preview Link</span>
                    <Copy className="h-3.5 w-3.5" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShareCardPage;
