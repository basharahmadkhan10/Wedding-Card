export type Language = 'en' | 'ur';

export interface BilingualText {
  en: string;
  ur: string;
}

export interface BaratWeddingConfig {
  bride: {
    firstName: BilingualText;
    monogram: string;
    parentsLine: BilingualText;
  };
  groom: {
    firstName: BilingualText;
    monogram: string;
    parentsLine: BilingualText;
  };
  event: {
    id: string;
    title: BilingualText;
    subtitle: BilingualText;
    dateISO: string; // YYYY-MM-DD
    startTime: string; // HH:mm (24h)
    endTime: string; // HH:mm (24h)
    displayDate: BilingualText;
    hijriDate: BilingualText;
    displayTime: BilingualText;
    dinnerTime: BilingualText;
    venueName: BilingualText;
    venueAddress: BilingualText;
    mapLat: number;
    mapLng: number;
    mapUrl: string;
    dressCode: BilingualText;
    description: BilingualText;
  };
  hostSignOff: BilingualText;
  nasheedAudioPath: string;
}

export const BARAT_WEDDING: BaratWeddingConfig = {
  bride: {
    firstName: {
      en: 'Rumana',
      ur: 'رومانہ',
    },
    monogram: 'R',
    parentsLine: {
      en: 'With the Blessings of Her Family',
      ur: 'اہلِ خانہ کی دعاؤں کے ساتھ',
    },
  },
  groom: {
    firstName: {
      en: 'Zakaullah',
      ur: 'ذکا اللہ',
    },
    monogram: 'Z',
    parentsLine: {
      en: 'With the Blessings of His Family',
      ur: 'اہلِ خانہ کی دعاؤں کے ساتھ',
    },
  },
  event: {
    id: 'barat',
    title: {
      en: 'Nikkah Ceremony',
      ur: 'تقریبِ نکاح',
    },
    subtitle: {
      en: 'An Evening of Blessings, Dinner & Joyful Union',
      ur: 'دعاؤں، ضیافتِ طعام اور خوشیوں بھری شام',
    },
    dateISO: '2027-03-27',
    startTime: '19:00',
    endTime: '23:00',
    displayDate: {
      en: 'Saturday, March 27, 2027',
      ur: 'ہفتہ، 27 مارچ 2027ء',
    },
    hijriDate: {
      en: '19 Shawwal 1448 AH',
      ur: '19 شوال المکرم 1448ھ',
    },
    displayTime: {
      en: '07:00 PM Onwards',
      ur: 'شام 7:00 بجے',
    },
    dinnerTime: {
      en: 'Dinner Served at 07:00 PM',
      ur: 'ضیافتِ طعام شام 7:00 بجے',
    },
    venueName: {
      en: 'Garv Hotel and Resort',
      ur: 'گرو ہوٹل اینڈ ریزورٹ',
    },
    venueAddress: {
      en: 'Near Bisar Talab, Gaya, Bihar',
      ur: 'بسر تالاب کے قریب، گیا، بہار',
    },
    mapLat: 24.7885763,
    mapLng: 85.0018872,
    mapUrl:
      'https://www.google.co.in/maps/place/Garv+hotel+and+resort/@24.7885484,84.9990578,17z/data=!4m13!1m2!2m1!1sGarv+hotel+near+bisar+talab+gaya!3m9!1s0x39f32b006ce5ffe1:0x72ea5913ad873d74!5m2!4m1!1i2!8m2!3d24.7885763!4d85.0018872!15sCiBHYXJ2IGhvdGVsIG5lYXIgYmlzYXIgdGFsYWIgZ2F5YVoiIiBnYXJ2IGhvdGVsIG5lYXIgYmlzYXIgdGFsYWIgZ2F5YZIBDHJlc29ydF9ob3RlbJoBJENoZERTVWhOTUc5blMwVkpRMEZuU1VSUWNXUkxabDluUlJBQuABAPoBBAgAED4!16s%2Fg%2F11wmmqzn6f?entry=ttu&g_ep=EgoyMDI2MTIxNC4wIKXMDSoASAFQAw%3D%3D',
    dressCode: {
      en: 'Formal Eastern / Festive Attire',
      ur: 'روایتی مشرقی اور پُروقار لباس',
    },
    description: {
      en: 'With gratitude to Allah (SWT), we warmly invite you and your entire family to grace the Nikkah Ceremony of Rumana & Zakaullah and bless them with your duas.',
      ur: 'اللہ تعالیٰ کے فضل و کرم سے ہم آپ کو معہ اہلِ خانہ رومانہ اور ذکا اللہ کی تقریبِ نکاح میں شرکت کی پُرخلوص دعوت دیتے ہیں۔',
    },
  },
  hostSignOff: {
    en: 'Warmly Hosted by Both Families',
    ur: 'منجانب: خان فیملیز',
  },
  nasheedAudioPath: '/audio/nasheed.mp3',
};

export const UI_COPY = {
  preloader: {
    salamArabic: 'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللّٰهِ وَبَرَكَاتُهُ',
    greetings: [
      {
        en: 'Assalamu Alaikum Wa Rahmatullahi Wa Barakatuh',
        ur: 'السلام علیکم و رحمۃ اللہ و برکاتہ',
      },
      {
        en: 'In the Name of Allah, the Most Gracious, the Most Merciful',
        ur: 'شروع اللہ کے نام سے جو بڑا مہربان نہایت رحم والا ہے',
      },
      {
        en: 'Preparing Your Royal Barat Invitation…',
        ur: 'آپ کا شاہی دعوت نامہ برات تیار ہو رہا ہے…',
      },
    ],
    skip: {
      en: 'Skip Intro',
      ur: 'آگے بڑھیں',
    },
  },
  envelope: {
    badge: {
      en: 'Barat Invitation',
      ur: 'دعوت نامہ برات',
    },
    headline: {
      en: 'You are Invited with Family',
      ur: 'آپ اہلِ خانہ سمیت مدعو ہیں',
    },
    subline: {
      en: 'Tap the seal to open your invitation & play Nasheed',
      ur: 'دعوت نامہ کھولنے اور نشید سننے کے لیے مہر پر ٹیپ کریں',
    },
    tapButton: {
      en: 'Tap to Open Invitation',
      ur: 'دعوت نامہ کھولیں',
    },
    sealLabel: {
      en: 'Tap Seal',
      ur: 'کھولیں',
    },
  },
  hero: {
    invitedRibbon: {
      en: 'You are Invited with Family',
      ur: 'آپ اہلِ خانہ سمیت مدعو ہیں',
    },
    wedsLabel: {
      en: 'Weds',
      ur: 'ہمراہ',
    },
  },
  quran: {
    arabic: 'وَخَلَقْنَاكُمْ أَزْوَاجًا',
    translation: {
      en: '“And We created you in pairs.”',
      ur: '”اور ہم نے تمہیں جوڑوں کی صورت میں پیدا کیا۔“',
    },
    reference: {
      en: 'Surah An-Naba · 78:8',
      ur: 'سورۃ النبا · آیت 8',
    },
    duaArabic: 'بَارَكَ اللّٰهُ لَكُمَا وَبَارَكَ عَلَيْكُمَا وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ',
    duaTranslation: {
      en: 'May Allah bless you both, shower His blessings upon you, and unite you together in goodness.',
      ur: 'اللہ تم دونوں کو برکت دے، تم پر اپنی برکتیں نازل فرمائے اور تم دونوں کو خیر و بھلائی میں اکٹھا رکھے۔',
    },
    ameenBtn: { en: 'Say Ameen & Send Dua', ur: 'آمین کہیں اور دعا بھیجیں' },
    ameenBtnDone: { en: 'Ameen! Send Another Dua', ur: 'آمین! مزید دعا بھیجیں' },
    ameenStoryHint: {
      en: 'Tap Say Ameen to send a blessing & continue the story',
      ur: 'برکت کی دعا دینے اور کہانی جاری رکھنے کے لیے آمین پر ٹیپ کریں',
    },
    thankYouToast: { en: 'JazakAllahu Khayran!', ur: 'جزاک اللہ خیراً!' },
  },
  saveDate: {
    heading: { en: 'Save the Date', ur: 'محفوظِ تاریخ' },
    tapRevealTitle: { en: 'Tap Gold Seal to Unveil', ur: 'تاریخ دیکھنے کے لیے ٹیپ کریں' },
    tapRevealSub: { en: 'Reveal Barat date & Hijri calendar', ur: 'برات اور ہجری تاریخ دیکھیں' },
    storyPausedHint: {
      en: 'Tap the Rose-Gold Seal below to reveal the date & continue the story',
      ur: 'تاریخ دیکھنے اور کہانی جاری رکھنے کے لیے سنہری مہر پر ٹیپ کریں',
    },
    hijriSwitchHint: {
      en: 'Tip: Switch between Gregorian & Hijri dates',
      ur: 'اشارہ: عیسوی یا ہجری تاریخ تبدیل کر کے دیکھیں',
    },
    gregorian: { en: 'Gregorian', ur: 'عیسوی' },
    hijri: { en: 'Hijri', ur: 'ہجری' },
    countdownTitle: { en: 'Countdown to Barat', ur: 'برات میں باقی وقت' },
    days: { en: 'Days', ur: 'دن' },
    hours: { en: 'Hours', ur: 'گھنٹے' },
    mins: { en: 'Mins', ur: 'منٹ' },
    secs: { en: 'Secs', ur: 'سیکنڈ' },
  },
  program: {
    heading: { en: 'Ceremony Details', ur: 'تقریب کی تفصیلات' },
    guideTip: {
      en: 'Tap below to open the venue map or save this event to your phone calendar',
      ur: 'مقام کا نقشہ کھولنے یا کیلنڈر میں محفوظ کرنے کے لیے نیچے دیے گئے بٹن دبائیں',
    },
    attireLabel: { en: 'Attire', ur: 'لباس' },
    viewMap: { en: 'Venue Map', ur: 'نقشہ دیکھیں' },
    googleCal: { en: 'Google Calendar', ur: 'گوگل کیلنڈر' },
    appleIcs: { en: 'Apple / .ics', ur: 'ایپل / کیلنڈر' },
  },
  map: {
    heading: { en: 'Barat Venue & Map', ur: 'برات ہال اور گوگل میپ' },
    guideTip: {
      en: 'Tap Open in Google Maps for live GPS directions on your phone',
      ur: 'فون پر لائیو راستہ دیکھنے کے لیے گوگل میپس میں کھولیں پر ٹیپ کریں',
    },
    story5sHint: {
      en: 'Taking a quick look at the Gaya venue map — story continues in 5s',
      ur: 'مقام کا نقشہ دیکھیں — کہانی 5 سیکنڈ میں خود آگے بڑھے گی',
    },
    dateLabel: { en: 'Date', ur: 'تاریخ' },
    timeLabel: { en: 'Time', ur: 'وقت' },
    dinnerLabel: { en: 'Dinner', ur: 'ضیافتِ طعام' },
    openMaps: { en: 'Open in Google Maps', ur: 'گوگل میپس میں کھولیں' },
    copyAddr: { en: 'Copy Address', ur: 'پتہ کاپی کریں' },
    copied: { en: 'Copied!', ur: 'کاپی ہو گیا!' },
  },
  calendar: {
    badge: { en: 'Automatic Reminders Included', ur: 'خودکار یاددہانی شامل ہے' },
    heading: { en: 'Save Barat to Calendar', ur: 'کیلنڈر میں برات محفوظ کریں' },
    guideTip: {
      en: 'Save once so your phone reminds you 1 day & 2 hours before the Barat',
      ur: 'ایک بار محفوظ کریں تاکہ فون برات سے 1 دن اور 2 گھنٹے پہلے خود یاد دلائے',
    },
    storyPauseHint: {
      en: 'Tap Google Calendar or Download .ics to save reminder & continue',
      ur: 'یاددہانی محفوظ کرنے اور آگے بڑھنے کے لیے کیلنڈر بٹن پر ٹیپ کریں',
    },
    skipStep: {
      en: 'Continue Story',
      ur: 'آگے بڑھیں',
    },
    desc: {
      en: 'Add the Barat directly to Google Calendar or download an .ics reminder (with 1-day & 2-hour alerts).',
      ur: 'برات کو گوگل کیلنڈر میں شامل کریں یا یاددہانی (.ics) ڈاؤن لوڈ کریں۔',
    },
    googleBtn: { en: 'Save on Google Calendar', ur: 'گوگل کیلنڈر میں محفوظ کریں' },
    icsBtn: { en: 'Download Apple / Outlook (.ics)', ur: 'ایپل / آؤٹ لک (.ics) ڈاؤن لوڈ' },
  },
  accept: {
    heading: { en: 'Accept Invitation', ur: 'دعوت قبول فرمائیں' },
    subtitle: {
      en: 'Enter your name, choose a Dua for the couple, and tap Accept Invitation.',
      ur: 'اپنا نام درج کریں، دعا منتخب کریں اور دعوت قبول کریں۔',
    },
    nameLabel: { en: 'Your Name / Family', ur: 'آپ کا نام / خاندان' },
    namePlaceholder: { en: 'e.g., Imran & Family', ur: 'مثلاً: عمران معہ اہلِ خانہ' },
    duaLabel: { en: 'Select a Dua for Rumana & Zakaullah', ur: 'رومانہ اور ذکا اللہ کے لیے دعا منتخب کریں' },
    acceptBtn: { en: 'Accept Invitation', ur: 'دعوت قبول کریں' },
    acceptingBtn: { en: 'Saving…', ur: 'محفوظ ہو رہا ہے…' },
    acceptedMsg: {
      en: 'JazakAllahu Khayran! Your acceptance & Dua have been saved.',
      ur: 'جزاک اللہ خیراً! آپ کی شرکت اور دعا محفوظ کر لی گئی ہے۔',
    },
    wallTitle: { en: 'Accepted Guests & Duas', ur: 'قبول شدہ دعوتیں اور دعائیں' },
    loadingWall: { en: 'Loading accepted wishes…', ur: 'دعائیں لوڈ ہو رہی ہیں…' },
  },
  footer: {
    thanks: {
      en: 'Your presence and heartfelt duas with your family mean the world to us.',
      ur: 'آپ کی معہ اہلِ خانہ آمد اور پُرخلوص دعائیں ہمارے لیے قیمتی اثاثہ ہیں۔',
    },
    top: { en: 'Back to Top', ur: 'اوپر جائیں' },
    replay: { en: 'Replay Envelope', ur: 'لفافہ دوبارہ دیکھیں' },
  },
  audio: {
    playing: { en: 'Nasheed On', ur: 'نشید جاری ہے' },
    ambient: { en: 'Music On', ur: 'موسیقی آن ہے' },
    paused: { en: 'Play Nasheed', ur: 'نشید چلائیں' },
  },
};

export const PRESET_DUAS: BilingualText[] = [
  {
    en: 'BarakAllahu Lakuma wa Baraka Alaikuma! Wishing Rumana & Zakaullah a blessed life.',
    ur: 'بارک اللہ لکما و بارک علیکما! رومانہ اور ذکا اللہ کو دلی مبارکباد۔',
  },
  {
    en: 'MashaAllah, warmest Mubarak! Attending InshaAllah with family.',
    ur: 'ماشاء اللہ، بہت بہت مبارک! ان شاء اللہ اہلِ خانہ سمیت شرکت ہوگی۔',
  },
  {
    en: 'May Allah fill your home with Sakina, Mawaddah, and Rahmah. Ameen.',
    ur: 'اللہ تعالیٰ آپ کے نئے گھر کو سکون، محبت اور رحمتوں سے بھر دے۔ آمین۔',
  },
  {
    en: 'May Allah unite you both in goodness and shower endless barakah. Ameen.',
    ur: 'اللہ آپ دونوں کو خیر و برکت کے ساتھ خوشحال زندگی عطا فرمائے۔ آمین۔',
  },
];
