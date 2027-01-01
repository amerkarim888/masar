/* رحلتي — كتالوج الكامبات والتحديات
   كل قالب فيه: مدة بالأيام، أسابيع، وكل أسبوع فيه مهام يومية.
   dayIndex يبدأ من 0. الأسبوع = floor(dayIndex / 7) وبعد آخر أسبوع بنكرره. */

window.CATALOG = [
  /* ================= التحديات المجانية ================= */
  {
    id: 'prayer',
    kind: 'challenge',
    title: 'تحدي الصلاة',
    tagline: 'خمس فروض في وقتها، ٣٠ يوم على الثبات.',
    days: 30,
    color: '#0E9F6E',
    emoji: '🕌',
    free: true,
    weeks: [
      {
        title: 'أسبوع الالتزام',
        tasks: [
          { id: 'fajr', title: 'الفجر في وقتها' },
          { id: 'dhuhr', title: 'الظهر في وقته' },
          { id: 'asr', title: 'العصر في وقته' },
          { id: 'maghrib', title: 'المغرب في وقته' },
          { id: 'isha', title: 'العشاء في وقتها' }
        ]
      },
      {
        title: 'أسبوع الخشوع',
        tasks: [
          { id: 'fajr', title: 'الفجر في وقتها' },
          { id: 'dhuhr', title: 'الظهر في وقته' },
          { id: 'asr', title: 'العصر في وقته' },
          { id: 'maghrib', title: 'المغرب في وقته' },
          { id: 'isha', title: 'العشاء في وقتها' },
          { id: 'focus', title: 'صلاة واحدة بتركيز كامل' }
        ]
      },
      {
        title: 'أسبوع السنن',
        tasks: [
          { id: 'fajr', title: 'الفجر في وقتها' },
          { id: 'dhuhr', title: 'الظهر في وقته' },
          { id: 'asr', title: 'العصر في وقته' },
          { id: 'maghrib', title: 'المغرب في وقته' },
          { id: 'isha', title: 'العشاء في وقتها' },
          { id: 'sunnah', title: 'السنن الرواتب' }
        ]
      },
      {
        title: 'أسبوع الثبات',
        tasks: [
          { id: 'fajr', title: 'الفجر في وقتها' },
          { id: 'dhuhr', title: 'الظهر في وقته' },
          { id: 'asr', title: 'العصر في وقته' },
          { id: 'maghrib', title: 'المغرب في وقته' },
          { id: 'isha', title: 'العشاء في وقتها' },
          { id: 'witr', title: 'الوتر قبل النوم' }
        ]
      }
    ]
  },
  {
    id: 'save-day',
    kind: 'challenge',
    title: 'نجّي يومك',
    tagline: 'ثلاث مهام أساسية، وأهم واحدة تخلص بدري. ١٤ يوم.',
    days: 14,
    color: '#3B5BDB',
    emoji: '🛟',
    free: true,
    weeks: [
      {
        title: 'أسبوع البداية',
        tasks: [
          { id: 'three', title: 'اكتب ٣ مهام أساسية لليوم' },
          { id: 'first', title: 'أهم مهمة خلصت قبل الضهر' },
          { id: 'quiet', title: 'ساعة بدون سوشيال ميديا' },
          { id: 'review', title: 'راجع يومك قبل النوم' }
        ]
      },
      {
        title: 'أسبوع الهدوء',
        tasks: [
          { id: 'three', title: 'اكتب ٣ مهام أساسية لليوم' },
          { id: 'first', title: 'أهم مهمة خلصت قبل ١١' },
          { id: 'quiet', title: 'ساعتين بدون سوشيال ميديا' },
          { id: 'review', title: 'راجع يومك قبل النوم' },
          { id: 'tomorrow', title: 'حضّر مهمة بكرة من بدري' }
        ]
      }
    ]
  },
  {
    id: 'before9',
    kind: 'challenge',
    title: 'قبل ٩ الصبح',
    tagline: 'يومك يبدأ قبل ما الناس تصحى. ٢١ يوم.',
    days: 21,
    color: '#D97706',
    emoji: '🌅',
    free: true,
    weeks: [
      {
        title: 'أسبوع الصحيان',
        tasks: [
          { id: 'wake', title: 'صحيان قبل ٦:٣٠' },
          { id: 'move', title: '١٠ دقايق مشي أو رياضة' },
          { id: 'plan', title: 'بص على خطة اليوم ٥ دقايق' },
          { id: 'main', title: 'أهم مهمة خلصت قبل ٩' }
        ]
      },
      {
        title: 'أسبوع الالتزام',
        tasks: [
          { id: 'wake', title: 'صحيان قبل ٦:١٥' },
          { id: 'move', title: '١٥ دقيقة رياضة' },
          { id: 'plan', title: 'بص على خطة اليوم ٥ دقايق' },
          { id: 'main', title: 'أهم مهمة خلصت قبل ٩' },
          { id: 'read', title: '٥ صفحات قراية' }
        ]
      },
      {
        title: 'أسبوع الثبات',
        tasks: [
          { id: 'wake', title: 'صحيان قبل ٦:١٥' },
          { id: 'move', title: '١٥ دقيقة رياضة' },
          { id: 'plan', title: 'بص على خطة اليوم ٥ دقايق' },
          { id: 'main', title: 'أهم مهمة خلصت قبل ٩' },
          { id: 'read', title: '١٠ صفحات قراية' }
        ]
      }
    ]
  },
  {
    id: 'friday',
    kind: 'challenge',
    title: 'تحدي الجمعة',
    tagline: 'كل جمعة لها برنامجها. ٤ جمع.',
    days: 28,
    color: '#7C3AED',
    emoji: '🌙',
    free: true,
    onlyWeekday: 5,
    weeks: [
      {
        title: 'الجمعة الأولى',
        tasks: [
          { id: 'kahf', title: 'اقرأ سورة الكهف' },
          { id: 'salah', title: 'صلّي على النبي ١٠٠ مرة' },
          { id: 'sadaqa', title: 'صدقة ولو بسيطة' },
          { id: 'silat', title: 'اتصل بأهل بيتك' },
          { id: 'dua', title: 'دعوة قبل المغرب' }
        ]
      }
    ]
  },
  {
    id: 'focus',
    kind: 'challenge',
    title: 'تحدي التركيز',
    tagline: 'ساعتين تركيز حقيقي في اليوم. ٢١ يوم.',
    days: 21,
    color: '#DC2626',
    emoji: '🎯',
    free: true,
    weeks: [
      {
        title: 'أسبوع العادة',
        tasks: [
          { id: 'pomo1', title: 'جلسة تركيز ٢٥ دقيقة' },
          { id: 'pomo2', title: 'جلسة تركيز تانية' },
          { id: 'phone', title: 'الموبايل في أوضة تانية' },
          { id: 'single', title: 'مهمة واحدة لحد ما تخلص' }
        ]
      },
      {
        title: 'أسبوع أعمق',
        tasks: [
          { id: 'pomo1', title: 'جلستين ٢٥ دقيقة' },
          { id: 'pomo2', title: 'جلسة ٥٠ دقيقة كاملة' },
          { id: 'phone', title: 'الموبايل بعيد طول وقت الشغل' },
          { id: 'single', title: 'مهمة واحدة لحد ما تخلص' },
          { id: 'off', title: 'بلوك بدون نت' }
        ]
      }
    ]
  },

  /* ================= الكامبات ================= */
  {
    id: 'read-camp',
    kind: 'camp',
    title: 'كامب القراءة',
    tagline: 'كتاب في شهر، بداية من ٢٠ دقيقة في اليوم.',
    days: 30,
    color: '#0F766E',
    emoji: '📚',
    weeks: [
      {
        title: 'الأسبوع الأول: نبدأ',
        tasks: [
          { id: 'read', title: '٢٠ دقيقة قراية' },
          { id: 'note', title: 'اكتب سطر عن اللي قريته' }
        ]
      },
      {
        title: 'الأسبوع التاني: نغوص',
        tasks: [
          { id: 'read', title: '٢٥ دقيقة قراية' },
          { id: 'note', title: 'لخّص فصل في ٣ نقط' }
        ]
      },
      {
        title: 'الأسبوع التالت: نثبت',
        tasks: [
          { id: 'read', title: '٣٠ دقيقة قراية' },
          { id: 'note', title: 'شارك فكرة واحدة مع حد' }
        ]
      },
      {
        title: 'الأسبوع الرابع: نخلص',
        tasks: [
          { id: 'read', title: '٣٠ دقيقة قراية' },
          { id: 'note', title: 'اكتب رأيك في الكتاب' }
        ]
      }
    ]
  },
  {
    id: 'quran-camp',
    kind: 'camp',
    title: 'كامب القرآن',
    tagline: 'حفظ ومراجعة يومية على ٣٠ يوم.',
    days: 30,
    color: '#065F46',
    emoji: '📖',
    weeks: [
      {
        title: 'الأسبوع الأول',
        tasks: [
          { id: 'hifz', title: 'احفظ ربع' },
          { id: 'samaa', title: 'سمّع اللي حفظته' }
        ]
      },
      {
        title: 'الأسبوع التاني',
        tasks: [
          { id: 'hifz', title: 'احفظ ربع جديد' },
          { id: 'murajaa', title: 'راجع ربعين قديمين' },
          { id: 'samaa', title: 'سمّع لحد يسمعك' }
        ]
      },
      {
        title: 'الأسبوع التالت',
        tasks: [
          { id: 'hifz', title: 'احفظ نص صفحة' },
          { id: 'murajaa', title: 'راجع ٣ أرباع' },
          { id: 'tafsir', title: 'اقرأ تفسير آية' }
        ]
      },
      {
        title: 'الأسبوع الرابع',
        tasks: [
          { id: 'hifz', title: 'احفظ نص صفحة' },
          { id: 'murajaa', title: 'راجع صفحة كاملة' },
          { id: 'khatma', title: 'اقرأ وردك من المصحف' }
        ]
      }
    ]
  },
  {
    id: 'plan-camp',
    kind: 'camp',
    title: 'كامب التخطيط',
    tagline: '٢١ يوم تطلع منها بخطة واضحة وأهداف مكتوبة.',
    days: 21,
    color: '#1D4ED8',
    emoji: '🧭',
    weeks: [
      {
        title: 'الأسبوع الأول: تعرف نفسك',
        tasks: [
          { id: 'goals', title: 'اكتب ٣ أهداف في تطبيق رحلتي' },
          { id: 'split', title: 'قسّم هدف لمهام صغيرة' },
          { id: 'time', title: 'راقب وقتك يوم كامل' }
        ]
      },
      {
        title: 'الأسبوع التاني: ترتب وقتك',
        tasks: [
          { id: 'planner', title: 'رتّب يومك في المخطط' },
          { id: 'cut', title: 'احذف مهمة مش مهمة' },
          { id: 'review', title: 'راجع أسبوعك ١٠ دقايق' }
        ]
      },
      {
        title: 'الأسبوع التالت: تكمل',
        tasks: [
          { id: 'month', title: 'اعمل خطة الشهر الجاي' },
          { id: 'habit', title: 'اختار عادة واحدة وابدأها' },
          { id: 'review', title: 'راجع أسبوعك ١٠ دقايق' }
        ]
      }
    ]
  },
  {
    id: 'study-camp',
    kind: 'camp',
    title: 'كامب المذاكرة',
    tagline: 'مذاكرة منظمة بملخصات وأسئلة. ٢١ يوم.',
    days: 21,
    color: '#9333EA',
    emoji: '✏️',
    weeks: [
      {
        title: 'الأسبوع الأول',
        tasks: [
          { id: 'sit1', title: 'جلستين مذاكرة ٤٥ دقيقة' },
          { id: 'sum', title: 'ملخص صفحة واحدة' }
        ]
      },
      {
        title: 'الأسبوع التاني',
        tasks: [
          { id: 'sit1', title: 'جلستين مذاكرة ٤٥ دقيقة' },
          { id: 'solve', title: 'حل ١٠ أسئلة' },
          { id: 'sum', title: 'ملخص صفحة واحدة' }
        ]
      },
      {
        title: 'الأسبوع التالت',
        tasks: [
          { id: 'sit1', title: 'جلستين مذاكرة ٤٥ دقيقة' },
          { id: 'solve', title: 'حل ١٥ سؤال' },
          { id: 'test', title: 'اختبر نفسك بدون مصادر' }
        ]
      }
    ]
  },
  {
    id: 'body-camp',
    kind: 'camp',
    title: 'كامب الصحة',
    tagline: 'حركة ومية ونوم مظبوط. ٢١ يوم.',
    days: 21,
    color: '#0891B2',
    emoji: '🏃',
    weeks: [
      {
        title: 'الأسبوع الأول',
        tasks: [
          { id: 'walk', title: 'مشي ٢٠ دقيقة' },
          { id: 'water', title: '٨ كوبايات مية' },
          { id: 'sleep', title: 'نوم قبل ١٢' }
        ]
      },
      {
        title: 'الأسبوع التاني',
        tasks: [
          { id: 'walk', title: 'مشي ٣٠ دقيقة' },
          { id: 'water', title: '٨ كوبايات مية' },
          { id: 'sleep', title: 'نوم قبل ١١:٣٠' },
          { id: 'stretch', title: '١٠ دقايق تمارين شد' }
        ]
      },
      {
        title: 'الأسبوع التالت',
        tasks: [
          { id: 'walk', title: 'مشي ٤٠ دقيقة' },
          { id: 'water', title: '١٠ كوبايات مية' },
          { id: 'sleep', title: 'نوم قبل ١١:٣٠' },
          { id: 'stretch', title: '١٠ دقايق تمارين شد' }
        ]
      }
    ]
  }
];

window.templateById = function (id) {
  return (window.CATALOG || []).find(function (t) { return t.id === id; }) || null;
};

/* خطة جاهزة للبداية السريعة */
window.STARTER_PLAN = {
  title: 'خطة الثلاثين يوم',
  weeks: 4,
  items: ['prayer', 'save-day', 'read-camp']
};

/* ============ أيقونات SVG (بدل الإيموجي عشان تبان ثابتة على كل جهاز) ============ */
window.ICONS = {
  mosque: '<path d="M5 20v-6a7 7 0 0 1 14 0v6"/><path d="M3 20h18"/><path d="M10.4 20v-3.2a1.6 1.6 0 0 1 3.2 0V20"/><path d="M12 4.2v2.4"/>',
  buoy: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M6.4 6.4l3.3 3.3M14.3 14.3l3.3 3.3M17.6 6.4l-3.3 3.3M9.7 14.3l-3.3 3.3"/>',
  sunrise: '<path d="M12 4v2.6"/><path d="M4.8 13a7.2 7.2 0 0 1 14.4 0"/><path d="M2.6 17h18.8"/><path d="M7 20.4h10"/><path d="M5.7 8.7l1.3 1.3M18.3 8.7L17 10"/>',
  moon: '<path d="M20 14.4A8 8 0 0 1 9.6 4 8.2 8.2 0 1 0 20 14.4z"/><path d="M17.4 4.2l.5 1.4 1.4.5-1.4.5-.5 1.4-.5-1.4-1.4-.5 1.4-.5z"/>',
  target: '<circle cx="12" cy="12" r="7.6"/><circle cx="12" cy="12" r="3.4"/><circle cx="12" cy="12" r="1.1" fill="currentColor" stroke="none"/>',
  book: '<path d="M4.5 5.6A2.6 2.6 0 0 1 7.1 3H19v15H7.1a2.6 2.6 0 0 0-2.6 2.6z"/><path d="M4.5 20.6A2.6 2.6 0 0 1 7.1 18H19v3H7.1"/>',
  quran: '<path d="M5.5 4h10.9A2.6 2.6 0 0 1 19 6.6V21H8.1a2.6 2.6 0 0 1-2.6-2.6z"/><path d="M9.4 4v7l2.3-1.6L14 11V4"/>',
  compass: '<circle cx="12" cy="12" r="8.4"/><path d="M15 9l-1.7 4.3L9 15l1.7-4.3z"/>',
  pencil: '<path d="M4 20l4.2-1L18.4 8.8a2.1 2.1 0 0 0-3-3L5.2 16z"/><path d="M14.6 6.6l3 3"/>',
  pulse: '<path d="M3 12.2h3.4l2-5.2 3.4 10.4 2.4-6 1.9 3.2H21"/>',
  flame: '<path d="M12 3.2c3.4 3 5 5.6 5 8a5 5 0 0 1-10 0c0-2.4 1.6-5 5-8z"/>',
  route: '<path d="M5 18.5c3.6-.9 3.6-5.6 7.2-5.6s3.6 4.4 6.8 3.5"/><circle cx="5" cy="18.5" r="2"/><circle cx="19" cy="16.4" r="2"/>'
};

window.TPL_ICON = {
  prayer: 'mosque', 'save-day': 'buoy', before9: 'sunrise', friday: 'moon', focus: 'target',
  'read-camp': 'book', 'quran-camp': 'quran', 'plan-camp': 'compass', 'study-camp': 'pencil', 'body-camp': 'pulse'
};

window.iconSVG = function (name, size, stroke) {
  var p = (window.ICONS[name] || window.ICONS.target);
  return '<svg viewBox="0 0 24 24" width="' + (size || 22) + '" height="' + (size || 22) + '" fill="none" stroke="currentColor" stroke-width="' + (stroke || 1.8) + '" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg>';
};

window.tplIcon = function (t, size) {
  return window.iconSVG(window.TPL_ICON[t.id] || (t.kind === 'camp' ? 'book' : 'target'), size || 24);
};
