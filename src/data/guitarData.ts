import {
  ChordDefinition,
  ChordProgression,
  Lesson,
  NoteName,
  StrummingPattern,
  TuningPreset,
} from '../types/guitar';

export const CHROMATIC_NOTES: NoteName[] = [
  'C',
  'C#',
  'D',
  'D#',
  'E',
  'F',
  'F#',
  'G',
  'G#',
  'A',
  'A#',
  'B',
];

export const TUNING_PRESETS: TuningPreset[] = [
  {
    id: 'standard',
    name: 'Standart (E A D G B E)',
    description: 'Klassik va akustik gitara uchun asosiy sozlash',
    strings: [
      { stringNumber: 6, note: 'E2', label: 'E', frequency: 82.41, midi: 40 },
      { stringNumber: 5, note: 'A2', label: 'A', frequency: 110.0, midi: 45 },
      { stringNumber: 4, note: 'D3', label: 'D', frequency: 146.83, midi: 50 },
      { stringNumber: 3, note: 'G3', label: 'G', frequency: 196.0, midi: 55 },
      { stringNumber: 2, note: 'B3', label: 'B', frequency: 246.94, midi: 59 },
      { stringNumber: 1, note: 'E4', label: 'e', frequency: 329.63, midi: 64 },
    ],
  },
  {
    id: 'drop-d',
    name: 'Drop D (D A D G B E)',
    description: '6-tor bir ton pastga tushirilgan — rok va fingerstyle uchun',
    strings: [
      { stringNumber: 6, note: 'D2', label: 'D', frequency: 73.42, midi: 38 },
      { stringNumber: 5, note: 'A2', label: 'A', frequency: 110.0, midi: 45 },
      { stringNumber: 4, note: 'D3', label: 'D', frequency: 146.83, midi: 50 },
      { stringNumber: 3, note: 'G3', label: 'G', frequency: 196.0, midi: 55 },
      { stringNumber: 2, note: 'B3', label: 'B', frequency: 246.94, midi: 59 },
      { stringNumber: 1, note: 'E4', label: 'e', frequency: 329.63, midi: 64 },
    ],
  },
  {
    id: 'half-down',
    name: 'Yarim ton past (Eb Ab Db Gb Bb Eb)',
    description: 'Vokalga moslash va yumshoq tovush uchun yarim ton past',
    strings: [
      { stringNumber: 6, note: 'Eb2', label: 'Eb', frequency: 77.78, midi: 39 },
      { stringNumber: 5, note: 'Ab2', label: 'Ab', frequency: 103.83, midi: 44 },
      { stringNumber: 4, note: 'Db3', label: 'Db', frequency: 138.59, midi: 49 },
      { stringNumber: 3, note: 'Gb3', label: 'Gb', frequency: 185.0, midi: 54 },
      { stringNumber: 2, note: 'Bb3', label: 'Bb', frequency: 233.08, midi: 58 },
      { stringNumber: 1, note: 'Eb4', label: 'eb', frequency: 311.13, midi: 63 },
    ],
  },
];

export function midiToFrequency(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function getNoteAtPosition(
  stringIndex: number,
  fret: number,
  tuning: TuningPreset = TUNING_PRESETS[0]
): { note: NoteName; octave: number; full: string; frequency: number } {
  const openMidi = tuning.strings[stringIndex].midi;
  const targetMidi = openMidi + fret;
  const noteIndex = ((targetMidi % 12) + 12) % 12;
  const octave = Math.floor(targetMidi / 12) - 1;
  const note = CHROMATIC_NOTES[noteIndex];
  return {
    note,
    octave,
    full: `${note}${octave}`,
    frequency: midiToFrequency(targetMidi),
  };
}

export const CHORDS: ChordDefinition[] = [
  {
    id: 'Em',
    name: 'Em',
    fullNameUz: 'Mi minor (E minor)',
    root: 'E',
    quality: 'minor',
    difficulty: 'Oson',
    frets: [0, 2, 2, 0, 0, 0],
    fingers: [0, 2, 3, 0, 0, 0],
    intervals: '1 · b3 · 5 (E · G · B)',
    tipUz: "Eng qulay boshlang'ich akkord: 2- va 3-barmoqlarni 2-laddagi 5- va 4-torlarga qo'ying, qolgan barcha torlar ochiq yangraydi.",
  },
  {
    id: 'E',
    name: 'E',
    fullNameUz: 'Mi major (E major)',
    root: 'E',
    quality: 'major',
    difficulty: 'Oson',
    frets: [0, 2, 2, 1, 0, 0],
    fingers: [0, 2, 3, 1, 0, 0],
    intervals: '1 · 3 · 5 (E · G# · B)',
    tipUz: "Em akkordiga o'xshash, faqat 1-barmoq bilan 3-torning 1-ladini bosing.",
  },
  {
    id: 'E7',
    name: 'E7',
    fullNameUz: 'Mi septakkord (E7)',
    root: 'E',
    quality: '7',
    difficulty: 'Oson',
    frets: [0, 2, 0, 1, 0, 0],
    fingers: [0, 2, 0, 1, 0, 0],
    intervals: '1 · 3 · 5 · b7 (E · G# · B · D)',
    tipUz: 'Blyuz va rok uslubida keng qo‘llaniladi. Atigi ikki barmoq kifoya.',
  },
  {
    id: 'Am',
    name: 'Am',
    fullNameUz: 'Lya minor (A minor)',
    root: 'A',
    quality: 'minor',
    difficulty: 'Oson',
    frets: [-1, 0, 2, 2, 1, 0],
    fingers: [0, 0, 2, 3, 1, 0],
    intervals: '1 · b3 · 5 (A · C · E)',
    tipUz: "6-torni (yuqori qalin E) chalmaslikka harakat qiling. E akkordidan barcha barmoqlarni bir tor pastga tushirish bilan hosil bo'ladi.",
  },
  {
    id: 'A',
    name: 'A',
    fullNameUz: 'Lya major (A major)',
    root: 'A',
    quality: 'major',
    difficulty: 'Oson',
    frets: [-1, 0, 2, 2, 2, 0],
    fingers: [0, 0, 1, 2, 3, 0],
    intervals: '1 · 3 · 5 (A · C# · E)',
    tipUz: "2-ladda uch barmoq yonma-yon joylashadi. 1-tor (ingichka E) ochiq va toza yangrashi kerak.",
  },
  {
    id: 'Am7',
    name: 'Am7',
    fullNameUz: 'Lya minor septakkord (Am7)',
    root: 'A',
    quality: 'm7',
    difficulty: 'Oson',
    frets: [-1, 0, 2, 0, 1, 0],
    fingers: [0, 0, 2, 0, 1, 0],
    intervals: '1 · b3 · 5 · b7 (A · C · E · G)',
    tipUz: "Am akkordidan 3-barmoqni olib tashlang — juda yumshoq va lirik ohang beradi.",
  },
  {
    id: 'A7',
    name: 'A7',
    fullNameUz: 'Lya septakkord (A7)',
    root: 'A',
    quality: '7',
    difficulty: 'Oson',
    frets: [-1, 0, 2, 0, 2, 0],
    fingers: [0, 0, 2, 0, 3, 0],
    intervals: '1 · 3 · 5 · b7 (A · C# · E · G)',
    tipUz: '3-tor ochiq qoladi, blyuz va kantri musiqalarida ko‘p uchraydi.',
  },
  {
    id: 'C',
    name: 'C',
    fullNameUz: 'Do major (C major)',
    root: 'C',
    quality: 'major',
    difficulty: 'Oson',
    frets: [-1, 3, 2, 0, 1, 0],
    fingers: [0, 3, 2, 0, 1, 0],
    intervals: '1 · 3 · 5 (C · E · G)',
    tipUz: "Barmoq uchlarini tikroq tuting, aks holda 1- va 3-ochiq torlarga tegib, ovozni bo'g'ib qo'yishi mumkin.",
  },
  {
    id: 'Cmaj7',
    name: 'Cmaj7',
    fullNameUz: 'Do katta septakkord (Cmaj7)',
    root: 'C',
    quality: 'maj7',
    difficulty: 'Oson',
    frets: [-1, 3, 2, 0, 0, 0],
    fingers: [0, 3, 2, 0, 0, 0],
    intervals: '1 · 3 · 5 · 7 (C · E · G · B)',
    tipUz: "C akkordidan 1-barmoqni ko'taring. Jaz va zamonaviy akustik balladalarda juda chiroyli eshitiladi.",
  },
  {
    id: 'D',
    name: 'D',
    fullNameUz: 'Re major (D major)',
    root: 'D',
    quality: 'major',
    difficulty: 'Oson',
    frets: [-1, -1, 0, 2, 3, 2],
    fingers: [0, 0, 0, 1, 3, 2],
    intervals: '1 · 3 · 5 (D · F# · A)',
    tipUz: "Faqat pastki 4 torni (4-tordan 1-torgacha) chaling. 3-barmoqning uchi 1-torga tegmasin.",
  },
  {
    id: 'Dm',
    name: 'Dm',
    fullNameUz: 'Re minor (D minor)',
    root: 'D',
    quality: 'minor',
    difficulty: 'Oson',
    frets: [-1, -1, 0, 2, 3, 1],
    fingers: [0, 0, 0, 2, 3, 1],
    intervals: '1 · b3 · 5 (D · F · A)',
    tipUz: "Chuqur va g'amgin ohang. 5- va 6-torlarni chalmasdan, 4-ochiq tordan boshlab chaling.",
  },
  {
    id: 'D7',
    name: 'D7',
    fullNameUz: 'Re septakkord (D7)',
    root: 'D',
    quality: '7',
    difficulty: 'Oson',
    frets: [-1, -1, 0, 2, 1, 2],
    fingers: [0, 0, 0, 2, 1, 3],
    intervals: '1 · 3 · 5 · b7 (D · F# · A · C)',
    tipUz: 'G major akkordiga o‘tishdan oldin taranglik yaratuvchi klassik akkord.',
  },
  {
    id: 'Dsus4',
    name: 'Dsus4',
    fullNameUz: 'Re sus4 (Dsus4)',
    root: 'D',
    quality: 'sus4',
    difficulty: 'Oson',
    frets: [-1, -1, 0, 2, 3, 3],
    fingers: [0, 0, 0, 1, 3, 4],
    intervals: '1 · 4 · 5 (D · G · A)',
    tipUz: 'D major chalib turib jimjiloq (4-barmoq) bilan 1-torning 3-ladini qo‘shing — ritmga bezak beradi.',
  },
  {
    id: 'G',
    name: 'G',
    fullNameUz: 'Sol major (G major)',
    root: 'G',
    quality: 'major',
    difficulty: "O'rta",
    frets: [3, 2, 0, 0, 0, 3],
    fingers: [2, 1, 0, 0, 0, 3],
    intervals: '1 · 3 · 5 (G · B · D)',
    tipUz: "Barcha 6 tor chalinadi. 2-barmoq 6-torning 3-ladida, 3- yoki 4-barmoq 1-torning 3-ladida turadi.",
  },
  {
    id: 'G7',
    name: 'G7',
    fullNameUz: 'Sol septakkord (G7)',
    root: 'G',
    quality: '7',
    difficulty: "O'rta",
    frets: [3, 2, 0, 0, 0, 1],
    fingers: [3, 2, 0, 0, 0, 1],
    intervals: '1 · 3 · 5 · b7 (G · B · D · F)',
    tipUz: 'C major akkordiga o‘tishda eng tabiiy yakun beruvchi akkord.',
  },
  {
    id: 'Fmaj7',
    name: 'Fmaj7',
    fullNameUz: 'Fa katta septakkord (Oson F)',
    root: 'F',
    quality: 'maj7',
    difficulty: 'Oson',
    frets: [-1, -1, 3, 2, 1, 0],
    fingers: [0, 0, 3, 2, 1, 0],
    intervals: '1 · 3 · 5 · 7 (F · A · C · E)',
    tipUz: "Bare chalishni o'rganishdan oldin F akkordi o'rnida ishlatish uchun ajoyib muqobil.",
  },
  {
    id: 'F',
    name: 'F',
    fullNameUz: 'Fa major (Bare)',
    root: 'F',
    quality: 'major',
    difficulty: 'Bare',
    frets: [1, 3, 3, 2, 1, 1],
    fingers: [1, 3, 4, 2, 1, 1],
    barre: { fret: 1, fromString: 0, toString: 5 },
    intervals: '1 · 3 · 5 (F · A · C)',
    tipUz: "1-barmoqni birinchi ladga yotqizing va kaftingizni emas, barmoqning biroz yon tomoni bilan bosing. Bosh barmoq grif orqasining o'rtasida tursin.",
  },
  {
    id: 'Bm',
    name: 'Bm',
    fullNameUz: 'Si minor (Bare)',
    root: 'B',
    quality: 'minor',
    difficulty: 'Bare',
    frets: [-1, 2, 4, 4, 3, 2],
    fingers: [0, 1, 3, 4, 2, 1],
    barre: { fret: 2, fromString: 1, toString: 5 },
    intervals: '1 · b3 · 5 (B · D · F#)',
    tipUz: "2-ladda 5-tordan 1-torgacha bare oling. Shakli xuddi 2 lad o'ngga surilgan Am akkordiga o'xshaydi.",
  },
  {
    id: 'B7',
    name: 'B7',
    fullNameUz: 'Si septakkord (B7)',
    root: 'B',
    quality: '7',
    difficulty: "O'rta",
    frets: [-1, 2, 1, 2, 0, 2],
    fingers: [0, 2, 1, 3, 0, 4],
    intervals: '1 · 3 · 5 · b7 (B · D# · F# · A)',
    tipUz: 'E minor va E major bilan blyuz hamda klassik qo‘shiqlarda ko‘p ishlatiladi.',
  },
];

export const CHORD_PROGRESSIONS: ChordProgression[] = [
  {
    id: 'pop-classic',
    title: 'Pop klassikasi (I – V – vi – IV)',
    genre: 'Akustik Pop',
    bpm: 84,
    chordIds: ['C', 'G', 'Am', 'Fmaj7'],
    description: 'Jahondagi yuzlab mashhur qo‘shiqlar asosi. C dan G ga o‘tishda ritmni uzmang.',
  },
  {
    id: 'ballad-em',
    title: 'Lirik ballada (i – VI – III – VII)',
    genre: 'Ballada',
    bpm: 76,
    chordIds: ['Em', 'C', 'G', 'D'],
    description: 'Eng qulay ochiq akkordlar zanjiri — boshlovchilar uchun ideal mashq.',
  },
  {
    id: 'am-folk',
    title: 'O‘zbek va Sharqona folk ritmi',
    genre: 'Folk / Akustik',
    bpm: 88,
    chordIds: ['Am', 'Dm', 'G', 'C'],
    description: 'Minor ohangli ta’sirchan ketma-ketlik.',
  },
  {
    id: 'blues-e',
    title: 'Klassik Blyuz (I7 – IV7 – V7)',
    genre: 'Blyuz',
    bpm: 92,
    chordIds: ['E7', 'A7', 'E7', 'B7'],
    description: 'Septakkordlar asosidagi blyuz shabloni.',
  },
];

export const STRUMMING_PATTERNS: StrummingPattern[] = [
  {
    id: 'basic-down',
    name: '1. Asosiy to‘rtlik (Faqat pastga)',
    timeSignature: '4/4',
    level: 'Oson',
    bpmRange: [55, 110],
    defaultBpm: 72,
    description: "Har bir zarbda qo'lni bir tekisda pastga tushiring. Akkord almashtirishni o'rganish uchun eng yaxshi ritm.",
    beats: [
      { direction: 'down', accent: true, label: '1' },
      { direction: 'rest', label: 'va' },
      { direction: 'down', label: '2' },
      { direction: 'rest', label: 'va' },
      { direction: 'down', accent: true, label: '3' },
      { direction: 'rest', label: 'va' },
      { direction: 'down', label: '4' },
      { direction: 'rest', label: 'va' },
    ],
  },
  {
    id: 'pop-universal',
    name: '2. Universal Pop Zarbi (Oltilik)',
    timeSignature: '4/4',
    level: 'Oson',
    bpmRange: [65, 125],
    defaultBpm: 88,
    description: "Eng mashhur gitara zarbi: Pastga — Pastga — Yuqoriga — (dam) — Yuqoriga — Pastga — Yuqoriga. Qo'l bilagi doim harakatda bo'lsin.",
    beats: [
      { direction: 'down', accent: true, label: '1' },
      { direction: 'rest', label: 'va' },
      { direction: 'down', label: '2' },
      { direction: 'up', label: 'va' },
      { direction: 'rest', label: '3' },
      { direction: 'up', label: 'va' },
      { direction: 'down', accent: true, label: '4' },
      { direction: 'up', label: 'va' },
    ],
  },
  {
    id: 'percussive-mute',
    name: '3. Zarbli ritm (Chuk / Mute bilan)',
    timeSignature: '4/4',
    level: "O'rta",
    bpmRange: [70, 120],
    defaultBpm: 92,
    description: "2- va 4-zarblarda kaftingiz bilan torlarni yengil yopib perkussiv ovoz chiqaring.",
    beats: [
      { direction: 'down', accent: true, label: '1' },
      { direction: 'up', label: 'va' },
      { direction: 'mute', accent: true, label: '2' },
      { direction: 'up', label: 'va' },
      { direction: 'rest', label: '3' },
      { direction: 'up', label: 'va' },
      { direction: 'mute', accent: true, label: '4' },
      { direction: 'up', label: 'va' },
    ],
  },
  {
    id: 'waltz-34',
    name: '4. Vals ritmi (3/4 o‘lcham)',
    timeSignature: '3/4',
    level: 'Oson',
    bpmRange: [65, 130],
    defaultBpm: 96,
    description: "Birinchi zarb bas torlarda kuchliroq, keyingi ikki zarb ingichka torlarda yengil chalinadi.",
    beats: [
      { direction: 'down', accent: true, label: '1' },
      { direction: 'rest', label: 'va' },
      { direction: 'down', label: '2' },
      { direction: 'up', label: 'va' },
      { direction: 'down', label: '3' },
      { direction: 'up', label: 'va' },
    ],
  },
];

export const LESSONS: Lesson[] = [
  {
    id: 'lesson-1',
    number: 1,
    stage: '1-bosqich: Asoslar',
    title: 'Ochiq torlar va to‘g‘ri holat',
    subtitle: 'E · A · D · G · B · E torlarini tanish va chertish',
    durationMinutes: 8,
    difficulty: "Boshlang'ich",
    focusMode: 'open-strings',
    chordIds: ['Em'],
    defaultBpm: 65,
    summary:
      "Gitaraning 6 ta tori pastdan yuqoriga (ingichkadan qalingacha) 1 dan 6 gacha sanaladi. Ushbu darsda har bir ochiq torning tovushini eslab qolamiz.",
    steps: [
      {
        title: "1. O'tirish va qo'l holati",
        description:
          "Gitarani o'ng oyog'ingizga (yoki klassik usulda chap oyoqqa) qo'ying. Chap qo'l bosh barmog'i grifning orqa markazida tursin.",
      },
      {
        title: '2. Torlarni tartib bilan chertish',
        description:
          "Yuqoridagi interaktiv grifda 6-tordan (E2) 1-torgacha (E4) har bir torning boshini bosib eshiting va ovoz balandligini tenglashtiring.",
      },
      {
        title: '3. Eslab qolish formulasi',
        description:
          "6-tordan 1-torgacha notalar: E (Mi) — A (Lya) — D (Re) — G (Sol) — B (Si) — e (Mi).",
      },
    ],
    commonMistake:
      "Gitarani o'zingizga qaratib haddan tashqari egib olmang — bilagingiz zo'riqadi va barmoqlar ochiq torlarga tegib ketadi.",
    practiceGoal: 'Har bir ochiq torni ko‘zingizni yumgan holda nomini aytib toza cherta olish.',
  },
  {
    id: 'lesson-2',
    number: 2,
    stage: '1-bosqich: Asoslar',
    title: 'Ilk akkordlar: Em va Am',
    subtitle: 'Eng oson ikki akkord o‘rtasida silliq almashinuv',
    durationMinutes: 12,
    difficulty: "Boshlang'ich",
    focusMode: 'chords',
    chordIds: ['Em', 'Am'],
    progressionIds: ['Em', 'Am'],
    defaultBpm: 68,
    summary:
      "Em (Mi minor) va Am (Lya minor) gitarada eng ko'p ishlatiladigan ikkita akkorddir. Ularni birin-ketin toza chalishni mashq qilamiz.",
    steps: [
      {
        title: '1. Em akkordini qo‘yish',
        description:
          "2-barmoqni 5-torning 2-ladiga, 3-barmoqni esa 4-torning 2-ladiga qo'ying. Barcha 6 torni chaling.",
      },
      {
        title: '2. Am akkordiga o‘tish',
        description:
          "Barmoqlar shaklini saqlagan holda bir tor pastga tushiring va 1-barmoqni 2-torning 1-ladiga qo'ying. Endi 5-tordan boshlab chaling.",
      },
      {
        title: '3. 4 zarbli almashinuv',
        description:
          "Pastdagi pleyerni yoqing: 4 zarb Em chaling, so'ngra 4 zarb Am ga o'ting.",
      },
    ],
    commonMistake:
      "Barmoqlarni ladning o'rtasiga emas, temir chiziqqa (fret wire) yaqinroq qo'ying — shunda tor g'ichirlamaydi.",
    practiceGoal: 'Em va Am o‘rtasida to‘xtamasdan 1 daqiqa davomida ritmda almashish.',
  },
  {
    id: 'lesson-3',
    number: 3,
    stage: '2-bosqich: Asosiy akkordlar',
    title: 'Oltin uchlik: C, G va D akkordlari',
    subtitle: 'Minglab qo‘shiqlarni chalish imkonini beruvchi akkordlar',
    durationMinutes: 15,
    difficulty: "Boshlang'ich",
    focusMode: 'chords',
    chordIds: ['C', 'G', 'D', 'Em'],
    progressionIds: ['G', 'D', 'Em', 'C'],
    defaultBpm: 74,
    summary:
      "C, G, D va Em akkordlari birgalikda deyarli barcha akustik pop va folk qo'shiqlarining asosini tashkil etadi.",
    steps: [
      {
        title: '1. G major tayanch barmog‘i',
        description:
          "G dan D ga o'tishda 3-barmog'ingizni 2-torga qo'yib tayanch sifatida ishlatish tezlikni oshiradi.",
      },
      {
        title: '2. C major tozaligi',
        description:
          "Har bir torni alohida chertib tekshiring ('Arpeggio' tugmasini bosing) — 1- va 3-torlar bo'g'ilib qolmasin.",
      },
      {
        title: '3. G – D – Em – C zanjiri',
        description:
          "Avval 65 BPM tezlikda har bir akkordni 4 martadan chaling, qo'lingiz ko'nikgach 80 BPM ga ko'taring.",
      },
    ],
    commonMistake:
      "C akkordida 1-barmoq yassi bo'lib qolsa, eng pastki 1-tor (ochiq E) ovoz bermay qoladi.",
    practiceGoal: 'G – D – Em – C ketma-ketligini 80 BPM tezlikda xatosiz ijro etish.',
  },
  {
    id: 'lesson-4',
    number: 4,
    stage: '2-bosqich: Asosiy akkordlar',
    title: 'Akkord almashish tezligi (1 daqiqa mashqi)',
    subtitle: 'Metronom ostida mushak xotirasini shakllantirish',
    durationMinutes: 10,
    difficulty: "Boshlang'ich",
    focusMode: 'chords',
    chordIds: ['Am', 'C', 'Dm', 'G'],
    progressionIds: ['Am', 'Dm', 'G', 'C'],
    defaultBpm: 82,
    summary:
      "Boshlovchilar akkordni almashtirayotganda o'ng qo'lni to'xtatib qo'yadilar. Asl sir — o'ng qo'l ritmni to'xtatmasligidadir.",
    steps: [
      {
        title: '1. Havoda tayyorlanish',
        description:
          "4-zarbdan so'ng keyingi akkordga o'tayotganda barmoqlarni havodayoq kerakli shaklga keltiring.",
      },
      {
        title: '2. Birinchi zarb qoidasi',
        description:
          "Keyingi akkordning 1-zarbiga barcha barmoqlar bir vaqtda tushishi kerak — barmoqma-barmoq emas!",
      },
      {
        title: '3. Tezlikni oshirish',
        description:
          "Pastdagi BPM slayderini 70 dan 95 gacha bosqichma-bosqich ko'taring.",
      },
    ],
    commonMistake:
      "Akkordni barmoqma-barmoq (avval 1-, keyin 2-, keyin 3-barmoq) qo'yish ritmni buzadi.",
    practiceGoal: 'Am – Dm – G – C zanjirini 85 BPM da to‘xtovsiz chalish.',
  },
  {
    id: 'lesson-5',
    number: 5,
    stage: '3-bosqich: Ritm va Bare',
    title: 'Universal Pop ritmi va zarb texnikasi',
    subtitle: 'Pastga va yuqoriga (Down-Up) tabiiy harakat',
    durationMinutes: 14,
    difficulty: "O'rta",
    focusMode: 'chords',
    chordIds: ['Em', 'C', 'G', 'D'],
    progressionIds: ['Em', 'C', 'G', 'D'],
    defaultBpm: 86,
    summary:
      "Yaxshi gitarachi akkordlari bilan emas, balki ritmi bilan ajralib turadi. O'ng qo'l bilagi mayatnik kabi uzluksiz tebranishi lozim.",
    steps: [
      {
        title: '1. Mayatnik harakati',
        description:
          "Hatto torlarga tegmaydigan (dam olish) zarblarda ham o'ng qo'l pastga-yuqoriga harakatni to'xtatmaydi.",
      },
      {
        title: '2. Pastga va yuqoriga zarblar balansi',
        description:
          "Pastga zarbda barcha kerakli torlar, yuqoriga zarbda esa asosan pastki 3–4 ingichka tor chalinadi.",
      },
      {
        title: '3. Ovoz chiqarib sanash',
        description:
          "'Bir — ikki-va — va — to'rt-va' deb ritmni ovoz chiqarib sanab mashq qiling.",
      },
    ],
    commonMistake:
      "Mediatorni (yoki barmoqni) haddan tashqari qattiq siqib olish zarbni qo'pol va notekis qiladi.",
    practiceGoal: 'Ritm bo‘limidagi "Universal Pop Zarbi"ni C–G–Am–Em da erkin chalish.',
  },
  {
    id: 'lesson-6',
    number: 6,
    stage: '3-bosqich: Ritm va Bare',
    title: 'Bare (Barre) akkordlar: F va Bm',
    subtitle: 'Grif bo‘ylab barcha tonalliklarni ochish kaliti',
    durationMinutes: 18,
    difficulty: "O'rta",
    focusMode: 'chords',
    chordIds: ['Fmaj7', 'F', 'Bm'],
    progressionIds: ['C', 'G', 'Am', 'F'],
    defaultBpm: 72,
    summary:
      "Bare akkordlar qo'rqinchli tuyulsa-da, to'g'ri texnika bilan ortiqcha kuch sarflamasdan toza ovoz olish mumkin.",
    steps: [
      {
        title: '1. Ko‘rsatkich barmoq burchagi',
        description:
          "1-barmoqning yumshoq old qismi bilan emas, qattiqroq tashqi yon qirrasi bilan bosing.",
      },
      {
        title: '2. Yelka tortish kuchi',
        description:
          "Faqat barmoqlarni siqmang — chap tirsagingizni orqaga yengil tortsangiz, bare avtomatik kuchayadi.",
      },
      {
        title: '3. F va Bm ni solishtirish',
        description:
          "Grifda F (1-lad) va Bm (2-lad) chizmalarini bosing, har bir torni alohida tekshiring.",
      },
    ],
    commonMistake:
      "Bosh barmoqni grif ustiga chiqarib yuborish bare barmoqning kuchini keskin kamaytiradi.",
    practiceGoal: 'F akkordida barcha 6 torning toza yangrashiga erishish.',
  },
  {
    id: 'lesson-7',
    number: 7,
    stage: '4-bosqich: Melodiya',
    title: 'Am Pentatonik gammasi (1-boks)',
    subtitle: 'Ilk gitara sololari va improvizatsiya asosi',
    durationMinutes: 15,
    difficulty: "O'rta",
    focusMode: 'scale',
    chordIds: ['Am', 'C', 'Em'],
    defaultBpm: 80,
    scaleNotes: [
      { stringIndex: 0, fret: 5, isRoot: true, finger: 1 },
      { stringIndex: 0, fret: 8, finger: 4 },
      { stringIndex: 1, fret: 5, finger: 1 },
      { stringIndex: 1, fret: 7, finger: 3 },
      { stringIndex: 2, fret: 5, finger: 1 },
      { stringIndex: 2, fret: 7, isRoot: true, finger: 3 },
      { stringIndex: 3, fret: 5, finger: 1 },
      { stringIndex: 3, fret: 7, finger: 3 },
      { stringIndex: 4, fret: 5, finger: 1 },
      { stringIndex: 4, fret: 8, finger: 4 },
      { stringIndex: 5, fret: 5, isRoot: true, finger: 1 },
      { stringIndex: 5, fret: 8, finger: 4 },
    ],
    summary:
      "5-laddagi Lya minor pentatonikasi — rok, pop va blyuz sololarining eng mashhur xaritasi. Har bir ladga bitta barmoq biriktiriladi.",
    steps: [
      {
        title: '1. Barmoq taqsimoti (1 lad = 1 barmoq)',
        description:
          "5-ladni faqat 1-barmoq, 7-ladni 3-barmoq, 8-ladni esa 4-barmoq (jimjiloq) bilan bosing.",
      },
      {
        title: '2. Tayanch (Root) notalar',
        description:
          "Grifda to'q sariq rangda belgilangan A (Lya) notalaridan boshlang va ular bilan yakunlang.",
      },
      {
        title: '3. O‘zgaruvchan zarb (Alternate Picking)',
        description:
          "O'ng qo'lda mediator bilan bir marta pastga, keyingi notada yuqoriga chertib chiqing.",
      },
    ],
    commonMistake:
      "Jimjiloqni (4-barmoq) ishlatmasdan 3-barmoqni cho'zish tezlik va aniqlikni pasaytiradi.",
    practiceGoal: 'Am Pentatonikani 6-tordan 1-torgacha va orqaga ravon chalish.',
  },
  {
    id: 'lesson-8',
    number: 8,
    stage: '4-bosqich: Melodiya',
    title: 'Arpeggio (Barmoq bilan chertish san’ati)',
    subtitle: 'P-I-M-A texnikasi bilan lirik kuylar ijrosi',
    durationMinutes: 16,
    difficulty: 'Murakkab',
    focusMode: 'arpeggio',
    chordIds: ['Am', 'Em', 'C', 'G'],
    progressionIds: ['Am', 'Fmaj7', 'C', 'G'],
    defaultBpm: 72,
    arpeggioSequence: [
      { stringIndex: 1, fret: 0 }, // 5th string (thumb p)
      { stringIndex: 3, fret: 2 }, // 3rd string (index i)
      { stringIndex: 4, fret: 1 }, // 2nd string (middle m)
      { stringIndex: 5, fret: 0 }, // 1st string (ring a)
      { stringIndex: 4, fret: 1 }, // 2nd string (middle m)
      { stringIndex: 3, fret: 2 }, // 3rd string (index i)
    ],
    summary:
      "Arpeggio — akkord torlarini bir vaqtda emas, navbat bilan mayin chertish usuli. O'ng qo'l barmoqlari P (bosh), I (ko'rsatkich), M (o'rta), A (nomsiz) deb nomlanadi.",
    steps: [
      {
        title: '1. Har bir barmoqning o‘z tori bor',
        description:
          "Bosh barmoq (P) 6-, 5-, 4-bas torlarni, I — 3-torni, M — 2-torni, A — 1-torni chertadi.",
      },
      {
        title: '2. P – I – M – A – M – I formulasi',
        description:
          "6/8 o'lchamdagi klassik ballada arpejiosini Am akkordida chertib ko'ring.",
      },
      {
        title: '3. Akkord bilan birlashtirish',
        description:
          "Am -> Fmaj7 -> C -> G akkordlarida har bir akkord uchun bitta to'liq P-I-M-A-M-I tsiklini ijro eting.",
      },
    ],
    commonMistake:
      "O'ng qo'l barmoqlarini tordan tashqariga kuch bilan tortish emas, kaft ichiga yumshoq yig'ish kerak.",
    practiceGoal: 'P-I-M-A-M-I arpejiosini metronom bilan tekis va mayin ijro etish.',
  },
];
