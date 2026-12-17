import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import confetti from 'canvas-confetti';
import { CheckCircle2, HeartHandshake, MessageCircleHeart, Sparkles } from 'lucide-react';
import { PRESET_DUAS, UI_COPY, type Language } from '../data/weddingData';

gsap.registerPlugin(ScrollTrigger);

interface AcceptedGuest {
  id: string;
  name: string;
  dua: string;
  createdAt: string;
}

interface WishesRsvpSectionProps {
  lang: Language;
  isHighlighted?: boolean;
}

export const WishesRsvpSection: React.FC<WishesRsvpSectionProps> = memo(({ lang, isHighlighted = false }) => {
  const sectionRef = useRef<HTMLElement | null>(null);

  const [guests, setGuests] = useState<AcceptedGuest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [guestName, setGuestName] = useState('');
  const [selectedDuaIndex, setSelectedDuaIndex] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null,
  );

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.rsvp-panel',
        { y: 30, opacity: 0, scale: 0.97 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.85,
          stagger: 0.16,
          ease: 'power3.out',
          force3D: true,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 84%',
            once: true,
          },
        },
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/rsvp')
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Failed to load'))))
      .then((data: { items?: AcceptedGuest[] }) => {
        if (!cancelled && Array.isArray(data.items)) {
          setGuests(data.items);
        }
      })
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleAcceptInvitation = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      const trimmedName = guestName.trim();
      if (!trimmedName || isSubmitting) return;

      const chosenDua = PRESET_DUAS[selectedDuaIndex]?.[lang] ?? PRESET_DUAS[0][lang];
      setIsSubmitting(true);
      setStatusMessage(null);

      try {
        const res = await fetch('/api/rsvp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: trimmedName, dua: chosenDua }),
        });

        const data = (await res.json()) as { item?: AcceptedGuest; error?: string };
        if (!res.ok || !data.item) {
          throw new Error(data.error || 'Could not save your acceptance.');
        }

        setGuests((prev) => [data.item!, ...prev]);
        setGuestName('');
        setStatusMessage({ type: 'success', text: UI_COPY.accept.acceptedMsg[lang] });

        confetti({
          particleCount: 45,
          spread: 62,
          origin: { y: 0.7 },
          colors: ['#c58976', '#fae0d4', '#fcf5ee'],
        });
      } catch (err) {
        setStatusMessage({
          type: 'error',
          text: err instanceof Error ? err.message : 'Unable to connect right now. Please try again.',
        });
      } finally {
        setIsSubmitting(false);
      }
    },
    [guestName, isSubmitting, selectedDuaIndex, lang],
  );

  return (
    <section
      ref={sectionRef}
      id="duas-rsvp"
      aria-label="Accept Invitation and Duas"
      className="px-4 py-8 sm:py-10"
    >
      <div className="mx-auto max-w-5xl">
        <div className="text-center mb-7">
          <h2
            dir={lang === 'ur' ? 'rtl' : 'ltr'}
            className={`gold-foil-text-light ${
              lang === 'ur' ? 'urdu-text text-3xl sm:text-4xl font-bold' : 'font-serif text-3xl sm:text-4xl'
            }`}
          >
            {UI_COPY.accept.heading[lang]}
          </h2>
          <p
            dir={lang === 'ur' ? 'rtl' : 'ltr'}
            className={`mt-1 text-xs sm:text-sm text-[#f3dfd3]/85 ${lang === 'ur' ? 'urdu-text' : ''}`}
          >
            {UI_COPY.accept.subtitle[lang]}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Compact Accept Invitation Card */}
          <form
            onSubmit={handleAcceptInvitation}
            dir={lang === 'ur' ? 'rtl' : 'ltr'}
            className={`rsvp-panel lg:col-span-6 rounded-3xl border bg-cream-arch p-6 sm:p-8 text-[#2a1916] shadow-xl space-y-5 transition-shadow ${
              isHighlighted
                ? 'border-[#fae0d4] ring-2 ring-[#c58976]/85 shadow-[0_0_40px_rgba(231,185,167,0.3)]'
                : 'border-[#c58976]/75'
            }`}
          >
            <div>
              <label
                htmlFor="guest-name"
                className={`block text-xs font-bold uppercase tracking-wider text-[#5a3b32] ${
                  lang === 'ur' ? 'urdu-text text-sm tracking-normal' : ''
                }`}
              >
                {UI_COPY.accept.nameLabel[lang]}
              </label>
              <input
                id="guest-name"
                type="text"
                required
                maxLength={80}
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder={UI_COPY.accept.namePlaceholder[lang]}
                className="mt-1.5 w-full rounded-xl border border-[#c58976] bg-[#fffaf5] px-4 py-3 text-sm text-[#2a1916] placeholder:text-[#5a3b32]/60 focus:border-[#2a1916] focus:outline-none"
              />
            </div>

            <div>
              <span
                className={`block text-xs font-bold uppercase tracking-wider text-[#5a3b32] mb-2.5 ${
                  lang === 'ur' ? 'urdu-text text-sm tracking-normal' : ''
                }`}
              >
                {UI_COPY.accept.duaLabel[lang]}
              </span>
              <div className="space-y-2">
                {PRESET_DUAS.map((preset, idx) => {
                  const selected = selectedDuaIndex === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedDuaIndex(idx)}
                      aria-pressed={selected}
                      className={`w-full rounded-2xl border px-4 py-2.5 text-xs sm:text-sm transition-colors cursor-pointer ${
                        lang === 'ur' ? 'text-right urdu-text' : 'text-left'
                      } ${
                        selected
                          ? 'border-[#2a1916] bg-[#2a1916] text-[#fae0d4] shadow-sm'
                          : 'border-[#c58976]/70 bg-[#fffaf5] text-[#2a1916] hover:bg-[#f2ded0]'
                      }`}
                    >
                      {preset[lang]}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#2a1916] px-6 py-3.5 text-xs sm:text-sm font-bold uppercase tracking-wider text-[#fae0d4] shadow-md hover:bg-[#3b2521] disabled:opacity-60 transition-colors cursor-pointer"
            >
              <HeartHandshake className="h-4 w-4 text-[#e7b9a7]" />
              <span>
                {isSubmitting ? UI_COPY.accept.acceptingBtn[lang] : UI_COPY.accept.acceptBtn[lang]}
              </span>
            </button>

            {statusMessage && (
              <p
                role="status"
                className={`text-xs font-semibold flex items-center gap-1.5 ${
                  statusMessage.type === 'success' ? 'text-emerald-900' : 'text-red-800'
                }`}
              >
                <Sparkles className="h-4 w-4 shrink-0" />
                <span>{statusMessage.text}</span>
              </p>
            )}
          </form>

          {/* Accepted Guests & Duas Wall */}
          <div className="rsvp-panel lg:col-span-6 space-y-3.5">
            <h3
              dir={lang === 'ur' ? 'rtl' : 'ltr'}
              className={`font-serif text-xl font-semibold text-[#fae0d4] flex items-center gap-2 px-1 ${
                lang === 'ur' ? 'urdu-text text-2xl' : ''
              }`}
            >
              <MessageCircleHeart className="h-5 w-5 text-[#e7b9a7]" />
              <span>
                {UI_COPY.accept.wallTitle[lang]} ({guests.length})
              </span>
            </h3>

            {isLoading ? (
              <p className="text-xs text-[#f3dfd3]/75 px-1">{UI_COPY.accept.loadingWall[lang]}</p>
            ) : guests.length === 0 ? (
              <div className="rounded-2xl border border-[#c58976]/45 bg-[#1b1211] p-5 text-xs sm:text-sm text-[#f3dfd3]/85">
                {lang === 'ur'
                  ? 'پہلے مہمان بنیں اور دعوت قبول کر کے دعا بھیجیں۔'
                  : 'Be the first to accept the invitation and share a Dua for Rumana & Zakaullah.'}
              </div>
            ) : (
              <div className="space-y-3 max-h-[430px] overflow-y-auto pr-1">
                {guests.map((guest) => (
                  <div
                    key={guest.id}
                    className="rounded-2xl border border-[#c58976]/50 bg-[#1b1211] p-4 shadow-md"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-serif text-lg font-semibold text-[#fae0d4]">
                        {guest.name}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#c58976]/20 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#faf0e6]">
                        <CheckCircle2 className="h-3 w-3 text-[#e7b9a7]" />
                        {lang === 'ur' ? 'قبول' : 'Accepted'}
                      </span>
                    </div>
                    <p className="mt-2 text-xs sm:text-sm text-[#f3dfd3] leading-relaxed">
                      “{guest.dua}”
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
});

export default WishesRsvpSection;
