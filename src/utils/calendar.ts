import type { BaratWeddingConfig, Language } from '../data/weddingData';

function formatIcsDateTime(dateISO: string, timeHHMM: string): string {
  const cleanDate = dateISO.replace(/-/g, '');
  const cleanTime = timeHHMM.replace(/:/g, '') + '00';
  return `${cleanDate}T${cleanTime}`;
}

function escapeIcsText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

export function buildGoogleCalendarUrl(
  event: BaratWeddingConfig['event'],
  coupleLabel: string,
  lang: Language,
): string {
  const start = formatIcsDateTime(event.dateISO, event.startTime);
  const end = formatIcsDateTime(event.dateISO, event.endTime);

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${coupleLabel} — ${event.title[lang]}`,
    dates: `${start}/${end}`,
    details: `${event.subtitle[lang]}\n\n${event.description[lang]}\n\n${event.dinnerTime[lang]}\nGoogle Maps: ${event.mapUrl}`,
    location: `${event.venueName[lang]}, ${event.venueAddress[lang]}`,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function downloadBaratIcs(
  event: BaratWeddingConfig['event'],
  coupleLabel: string,
  lang: Language,
): void {
  const start = formatIcsDateTime(event.dateISO, event.startTime);
  const end = formatIcsDateTime(event.dateISO, event.endTime);
  const nowStamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Muslim Wedding Invitation//Barat Card//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${event.id}-${event.dateISO}@muslim-barat-invite`,
    `DTSTAMP:${nowStamp}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${escapeIcsText(`${coupleLabel} — ${event.title[lang]}`)}`,
    `DESCRIPTION:${escapeIcsText(`${event.subtitle[lang]}\\n${event.description[lang]}\\n${event.dinnerTime[lang]}\\nMap: ${event.mapUrl}`)}`,
    `LOCATION:${escapeIcsText(`${event.venueName[lang]}, ${event.venueAddress[lang]}`)}`,
    `URL:${event.mapUrl}`,
    'STATUS:CONFIRMED',
    'BEGIN:VALARM',
    'TRIGGER:-P1D',
    'ACTION:DISPLAY',
    `DESCRIPTION:Reminder: ${escapeIcsText(`${coupleLabel} — ${event.title[lang]}`)} tomorrow!`,
    'END:VALARM',
    'BEGIN:VALARM',
    'TRIGGER:-PT2H',
    'ACTION:DISPLAY',
    `DESCRIPTION:Reminder: ${escapeIcsText(`${coupleLabel} — ${event.title[lang]}`)} starts in 2 hours.`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'nikkah-invitation-reminder.ics';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
