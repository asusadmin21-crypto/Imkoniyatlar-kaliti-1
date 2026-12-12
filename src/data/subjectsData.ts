import { SubjectCourse } from '../types/platform';

export const SUBJECT_COURSES: SubjectCourse[] = [
  // 1. LANGUAGES
  {
    id: 'tojik-tili',
    category: 'langs',
    title: 'Tojik tili (A1–C2)',
    subtitle: 'Тоҷикӣ • Grammatika va muloqot',
    levelLabel: 'A1–C2',
    durationMinutes: 35,
    description:
      "Boshlang‘ich salomlashishdan tortib adabiy uslub va ilmiy nutqqacha bo‘lgan to‘liq Tojik tili kursi.",
    modules: [
      {
        id: 'tj-m1',
        title: '1. Alifbo, tovushlar va kundalik salomlashish',
        summary:
          "Tojik tili fors-tojik oilasiga mansub bo‘lib, kirill yozuvida 35 harfdan iborat (ғ, ӣ, қ, ӯ, ҳ, ҷ harflari alohida ahamiyatga ega).",
        keyPoints: [
          'Ассалому алайкум / Салом — Salomlashish shakllari.',
          'Аҳволатон чӣ тавр аст? — Ahvolingiz qanday? (Hurmat shakli).',
          'Раҳмат, нағз / Хуб — Rahmat, yaxshi.',
        ],
        exampleLabel: 'Kundalik muloqot',
        exampleCodeOrText:
          '— Салом! Номи шумо чист?\n— Салом! Номи ман Азимжон. Ман аз Ӯзбекистон ҳастам.',
      },
      {
        id: 'tj-m2',
        title: '2. Izofa birikmasi (-и) va sifat bog‘lanishi',
        summary:
          "Tojik tilida so‘zlarni bir-biriga bog‘lashda '-и' (izofa) qo‘shimchasi ishlatiladi: avval aniqlanmish, keyin aniqlovchi keladi.",
        keyPoints: [
          'Китоби нав — Yangi kitob (Kitob-i nav).',
          'Дӯсти азиз — Aziz do‘st.',
          'Донишгоҳи миллӣ — Milliy universitet.',
        ],
        exampleLabel: 'Izofa formulasi',
        exampleCodeOrText: 'Ot + "-и" + Sifat / Ot → Мактаби замонавӣ (Zamonaviy maktab)',
      },
    ],
    questions: [
      {
        id: 'tj-q1',
        subjectId: 'tojik-tili',
        question: 'Tojik tilida "Yangi kitob" iborasi izofa bilan qanday to‘g‘ri yoziladi?',
        options: ['Нав китоб', 'Китоби нав', 'Китоб навӣ', 'Нави китоб'],
        correctIndex: 1,
        explanation: 'Tojik tilida izofa (-и) birinchi so‘zga qo‘shiladi: Китоби нав.',
      },
      {
        id: 'tj-q2',
        subjectId: 'tojik-tili',
        question: '"Ташаккури зиёд" iborasining o‘zbekcha ma’nosi nima?',
        options: ['Xayrli tong', 'Katta rahmat', 'Kechirasiz', 'Yaxshi qoling'],
        correctIndex: 1,
        explanation: 'Ташаккури зиёд — juda katta rahmat / tashakkur.',
      },
      {
        id: 'tj-q3',
        subjectId: 'tojik-tili',
        question: 'Tojik tilida "Qayerdansiz?" savoli qanday beriladi?',
        options: ['Номи шумо чист?', 'Шумо аз куҷоед?', 'Соат чанд аст?', 'Ин чӣ аст?'],
        correctIndex: 1,
        explanation: '"Шумо аз куҷоед?" — Siz qayerdansiz? degan ma’noni bildiradi.',
      },
      {
        id: 'tj-q4',
        subjectId: 'tojik-tili',
        question: 'Qaysi harf faqat tojik alifbosida uchraydigan cho‘ziq "i" tovushini bildiradi?',
        options: ['ӣ', 'й', 'у', 'о'],
        correctIndex: 0,
        explanation: '«ӣ» harfi so‘z oxirida urg‘uli cho‘ziq "i" tovushini beradi (masalan: дӯстӣ).',
      },
      {
        id: 'tj-q5',
        subjectId: 'tojik-tili',
        question: '"Дониш чароғи ақл аст" gapining tarjimasi qaysi?',
        options: [
          'Vaqt — oltindir',
          'Bilim — aql chirog‘idir',
          'Kitob — do‘stdir',
          'Sabr — kalitdir',
        ],
        correctIndex: 1,
        explanation: 'Дониш (bilim), чароғ (chiroq), ақл (aql).',
      },
    ],
  },
  {
    id: 'turk-tili',
    category: 'langs',
    title: 'Turk tili (A1–C2)',
    subtitle: 'Türkçe • Unlilar uyg‘unligi va zamonlar',
    levelLabel: 'A1–C2',
    durationMinutes: 30,
    description:
      "Turk tilining unlilar uyg‘unligi qoidasi, fe’l zamonlari (-yor, -di, -ecek) va rasmiy muloqot asoslari.",
    modules: [
      {
        id: 'tr-m1',
        title: '1. Katta va kichik unlilar uyg‘unligi (Ünlü Uyumu)',
        summary:
          "Turk tilida qo‘shimchalar so‘zning oxirgi bo‘g‘inidagi unli tovushga qarab qalin (a, ı, o, u) yoki ingichka (e, i, ö, ü) shaklda qo‘shiladi.",
        keyPoints: [
          'Ko‘plik qo‘shimchasi: a/ı/o/u → -lar (kitaplar); e/i/ö/ü → -ler (evler).',
          'O‘rin-payt kelishigi: -da / -de / -ta / -te (okulda, evde, sınıfta).',
        ],
        exampleLabel: 'Misollar',
        exampleCodeOrText: 'öğrenci + ler = öğrenciler (talabalar)\nsınıf + ta = sınıfta (sinfda)',
      },
      {
        id: 'tr-m2',
        title: '2. Hozirgi zamon (-iyor / -ıyor / -uyor / -üyor)',
        summary:
          "Davom etayotgan harakatni ifodalash uchun fe’l negiziga -(i/ı/u/ü)yor va shaxs qo‘shimchasi qo‘shiladi.",
        keyPoints: [
          'Ben okuyorum — Men o‘qiyapman.',
          'Sen çalışıyorsun — Sen ishlayapsan / o‘qiyapsan.',
          'Biz öğreniyoruz — Biz o‘rganyapmiz.',
        ],
      },
    ],
    questions: [
      {
        id: 'tr-q1',
        subjectId: 'turk-tili',
        question: '"Defter" (daftar) so‘zining ko‘plik shakli qaysi?',
        options: ['Defterlar', 'Defterler', 'Defterlər', 'Defterim'],
        correctIndex: 1,
        explanation: 'Oxirgi unli "e" (ingichka) bo‘lgani uchun "-ler" qo‘shiladi: Defterler.',
      },
      {
        id: 'tr-q2',
        subjectId: 'turk-tili',
        question: 'Turk tilida "Men o‘rganyapman" qanday aytiladi?',
        options: ['Ben öğreniyorum', 'Ben öğrendim', 'Ben öğreneceğim', 'Ben öğrenirim'],
        correctIndex: 0,
        explanation: '"-iyor" hozirgi davomli zamon qo‘shimchasi: Ben öğreniyorum.',
      },
      {
        id: 'tr-q3',
        subjectId: 'turk-tili',
        question: '"Çok teşekkür ederim" nimani anglatadi?',
        options: ['Xayrli kech', 'Katta rahmat', 'Kechirasiz', 'Omad tilayman'],
        correctIndex: 1,
        explanation: 'Çok (ko‘p/katta), teşekkür ederim (rahmat aytaman).',
      },
      {
        id: 'tr-q4',
        subjectId: 'turk-tili',
        question: 'Qaysi so‘zga "-da" o‘rniga "-ta" qo‘shimchasi qo‘shiladi (fıstıkçı şahap qoidasi)?',
        options: ['Ev', 'Okul', 'Kitap', 'Masa'],
        correctIndex: 2,
        explanation: 'Jarangsiz "p" harfi bilan tugagani uchun "p" dan keyin "t" keladi: Kitapta.',
      },
      {
        id: 'tr-q5',
        subjectId: 'turk-tili',
        question: '"Başarı" so‘zining ma’nosi nima?',
        options: ['Muvaffaqiyat', 'Boshlanish', 'Savol', 'Do‘stlik'],
        correctIndex: 0,
        explanation: 'Başarı — muvaffaqiyat, yutuq.',
      },
    ],
  },
  {
    id: 'ingliz-tili',
    category: 'langs',
    title: 'Ingliz tili (A1–C2)',
    subtitle: 'English • Grammar, Tenses & Academic Vocabulary',
    levelLabel: 'A1–C2',
    durationMinutes: 40,
    description:
      "Ingliz tili zamonlari, modal fe’llar, frazal fe’llar va IELTS/CEFR darajasidagi nutq tuzilmalari.",
    modules: [
      {
        id: 'en-m1',
        title: '1. Present Simple vs Present Continuous',
        summary:
          "Doimiy takrorlanadigan odatlar uchun Present Simple (V1/V-s), ayni damda sodir bo‘layotgan ish uchun Present Continuous (am/is/are + V-ing) ishlatiladi.",
        keyPoints: [
          'She studies every morning. (Odat — Present Simple)',
          'She is studying right now. (Hozirgi jarayon — Present Continuous)',
          'Does he speak English? — So‘roq shaklda "Does" ishlatiladi.',
        ],
      },
      {
        id: 'en-m2',
        title: '2. Present Perfect (Have/Has + V3)',
        summary:
          "O‘tmishda boshlangan, ammo natijasi hozirgi paytda ko‘rinib turgan harakatlar uchun qo‘llaniladi.",
        keyPoints: [
          'I have completed five lessons today.',
          'Signal words: already, just, yet, ever, never, since, for.',
        ],
      },
    ],
    questions: [
      {
        id: 'en-q1',
        subjectId: 'ingliz-tili',
        question: 'Choose the correct sentence in Present Simple:',
        options: [
          'He go to school every day.',
          'He goes to school every day.',
          'He going to school every day.',
          'He is go to school every day.',
        ],
        correctIndex: 1,
        explanation: '3-shaxs birlikda (He/She/It) fe’lga -s/-es qo‘shiladi: goes.',
      },
      {
        id: 'en-q2',
        subjectId: 'ingliz-tili',
        question: 'Which tense uses "have/has + past participle (V3)"?',
        options: ['Past Simple', 'Present Continuous', 'Present Perfect', 'Future Simple'],
        correctIndex: 2,
        explanation: 'Present Perfect strukturasi: Subject + have/has + V3.',
      },
      {
        id: 'en-q3',
        subjectId: 'ingliz-tili',
        question: 'Complete: "She has lived in Tashkent ____ 2020."',
        options: ['for', 'since', 'during', 'from'],
        correctIndex: 1,
        explanation: 'Aniq boshlanish nuqtasi (2020-yildan beri) bilan "since" ishlatiladi.',
      },
      {
        id: 'en-q4',
        subjectId: 'ingliz-tili',
        question: 'What does "ubiquitous" mean?',
        options: ['Juda kam uchraydigan', 'Hamma joyda mavjud', 'Qiyin tushuniladigan', 'Eskirgan'],
        correctIndex: 1,
        explanation: 'Ubiquitous — hamma joyda mavjud, keng tarqalgan.',
      },
      {
        id: 'en-q5',
        subjectId: 'ingliz-tili',
        question: 'Choose the passive voice of "They built this school in 2024":',
        options: [
          'This school built in 2024.',
          'This school was built in 2024.',
          'This school is built in 2024.',
          'This school has build in 2024.',
        ],
        correctIndex: 1,
        explanation: 'Past Simple Passive: was/were + V3 → was built.',
      },
    ],
  },
  {
    id: 'afgon-rus-tili',
    category: 'langs',
    title: 'Afg‘on (Dari/Pushtu) & Rus tili',
    subtitle: 'دری / پښتو & Русский язык • Muloqot',
    levelLabel: 'A1–B2',
    durationMinutes: 30,
    description:
      "Qo‘shni davlatlar bilan muloqot uchun Dari, Pushtu va Rus tilidagi eng muhim grammatik qoidalar hamda biznes iboralar.",
    modules: [
      {
        id: 'ar-m1',
        title: '1. Dari va Pushtu tillarida asosiy farqlar',
        summary:
          "Dari tili fors-tojik tiliga juda yaqin bo‘lib, arab alifbosida yoziladi. Pushtu tili esa sharqiy eron tillaridan bo‘lib o‘ziga xos fe’l tizimiga ega.",
        keyPoints: [
          'Salom: السلام علیکم (Dari) / ستړي مه شئ (Pushtu).',
          'Rahmat: تشکر (Dari) / مننه (Pushtu).',
        ],
      },
      {
        id: 'ar-m2',
        title: '2. Rus tilida rodlar (Мужской, Женский, Средний)',
        summary:
          "Rus tilida otlar oxirgi harfiga qarab 3 ta rodga bo‘linadi va sifatlar otning rodiga moslashadi.",
        keyPoints: [
          'Мужской: undosh bilan tugaydi (дом, учебник — новый учебник).',
          'Женский: -а / -я (книга, школа — новая книга).',
          'Средний: -о / -е (окно, здание — новое здание).',
        ],
      },
    ],
    questions: [
      {
        id: 'ar-q1',
        subjectId: 'afgon-rus-tili',
        question: 'Pushtu tilida "Rahmat" so‘zi qanday aytiladi?',
        options: ['مننه (Manana)', 'تشکر (Tashakkur)', 'سلام (Salom)', 'بله (Bale)'],
        correctIndex: 0,
        explanation: 'Pushtu tilida minnatdorlik "مننه" (Manana) so‘zi bilan bildiriladi.',
      },
      {
        id: 'ar-q2',
        subjectId: 'afgon-rus-tili',
        question: 'Rus tilida "Новый" sifati qaysi so‘zga to‘g‘ri mos keladi?',
        options: ['книга', 'окно', 'учебник', 'школа'],
        correctIndex: 2,
        explanation: '"Учебник" (мужской род) so‘zi bilan "новый учебник" ishlatiladi.',
      },
      {
        id: 'ar-q3',
        subjectId: 'afgon-rus-tili',
        question: 'Rus tilida "Здание" so‘zi qaysi rodga kiradi?',
        options: ['Мужской род', 'Женский род', 'Средний род', 'Ko‘plik'],
        correctIndex: 2,
        explanation: '"-е" bilan tugagan otlar (здание, море) средний род hisoblanadi.',
      },
      {
        id: 'ar-q4',
        subjectId: 'afgon-rus-tili',
        question: 'Dari tilida "Qalaysiz?" savoli qanday beriladi?',
        options: ['چطور هستید؟', 'مننه', 'پوهنتون', 'کتاب'],
        correctIndex: 0,
        explanation: '"چطور هستید؟" (Chitor hastid?) — Ahvolingiz qanday?',
      },
      {
        id: 'ar-q5',
        subjectId: 'afgon-rus-tili',
        question: 'Rus tilida "Учиться" fe’lining ma’nosi nima?',
        options: ['Yozmoq', 'O‘qimoq / Ta’lim olmoq', 'Ishlamoq', 'Gapirmoq'],
        correctIndex: 1,
        explanation: 'Учиться — o‘qimoq, bilim olmoq.',
      },
    ],
  },

  // 2. PRESCHOOL & SCHOOL PREP
  {
    id: 'maktab-tayyorlov',
    category: 'preschool',
    title: "Bog'cha & 1-Sinfga Tayyorlov",
    subtitle: 'Alifbe, Sanash, She’rlar va Mantiq',
    levelLabel: '3–7 yosh',
    durationMinutes: 25,
    description:
      "Tarbiyachilar va ota-onalar uchun bolalarni o‘qish, sanash, mantiqiy fikrlash va maktabga tayyorlash bo‘yicha metodik kurs.",
    modules: [
      {
        id: 'pr-m1',
        title: '1. Tovush, harf va bo‘g‘inlab o‘qish metodikasi',
        summary:
          "Bolaga harf nomini ('be', 'em') emas, balki uning tovushini ('b', 'm') o‘rgatish bo‘g‘inlab o‘qishni 2 barobar tezlashtiradi.",
        keyPoints: [
          'Unli tovushlar (6 ta): A, O, U, I, E, O‘.',
          'Ochiq bo‘g‘indan boshlash: BO, MA, OL, ON.',
          'Har kuni 10 daqiqa ovozli she’r yodlash xotirani mustahkamlaydi.',
        ],
      },
      {
        id: 'pr-m2',
        title: '2. Boshlang‘ich matematika va mantiqiy o‘yinlar',
        summary:
          "Barmoqlar va rangli tayoqchalar yordamida 10 ichida qo‘shish, ayirish hamda >, <, = belgilarini tushunish.",
        keyPoints: [
          'Qo‘shni sonlar: 5 dan oldin 4, keyin 6 keladi.',
          'Juft va toq sonlarni juftlash o‘yini orqali tushuntirish.',
        ],
      },
    ],
    questions: [
      {
        id: 'pr-q1',
        subjectId: 'maktab-tayyorlov',
        question: "O‘zbek tilida nechta unli tovush mavjud?",
        options: ['4 ta', '6 ta', '8 ta', '10 ta'],
        correctIndex: 1,
        explanation: "O‘zbek tilida 6 ta unli tovush bor: a, o, u, i, e, o‘.",
      },
      {
        id: 'pr-q2',
        subjectId: 'maktab-tayyorlov',
        question: '"Maktab" so‘zida nechta bo‘g‘in bor?',
        options: ['1 ta', '2 ta', '3 ta', '4 ta'],
        correctIndex: 1,
        explanation: 'So‘zda nechta unli bo‘lsa, shuncha bo‘g‘in bo‘ladi: mak-tab (2 bo‘g‘in).',
      },
      {
        id: 'pr-q3',
        subjectId: 'maktab-tayyorlov',
        question: '7 sonining qo‘shni sonlari qaysilar?',
        options: ['5 va 8', '6 va 8', '6 va 9', '4 va 6'],
        correctIndex: 1,
        explanation: '7 dan bitta oldin 6, bitta keyin 8 keladi.',
      },
      {
        id: 'pr-q4',
        subjectId: 'maktab-tayyorlov',
        question: 'Qaysi birikma to‘g‘ri?',
        options: ['9 < 4', '5 > 8', '6 > 3', '2 = 5'],
        correctIndex: 2,
        explanation: '6 soni 3 dan katta: 6 > 3.',
      },
      {
        id: 'pr-q5',
        subjectId: 'maktab-tayyorlov',
        question: 'Svetoforning qaysi chirog‘ida yo‘ldan o‘tish mumkin?',
        options: ['Qizil', 'Sariq', 'Yashil', 'Ko‘k'],
        correctIndex: 2,
        explanation: 'Yashil chiroq yonganda piyodalar o‘tishi xavfsiz.',
      },
    ],
  },

  // 3. SCHOOL & STEM
  {
    id: 'matematika-fizika',
    category: 'school',
    title: 'Matematika va Fizika (1–11 sinf / OTM)',
    subtitle: 'Algebra, Geometriya, Mexanika va Elektr',
    levelLabel: 'Maktab & OTM',
    durationMinutes: 45,
    description:
      "Kvadrat tenglamalar, Pifagor teoremasi, Nyuton qonunlari va Om qonunini chuqur formulalar hamda masalalar bilan o‘rganish.",
    modules: [
      {
        id: 'mf-m1',
        title: '1. Kvadrat tenglama va qisqa ko‘paytirish formulalari',
        summary:
          "ax² + bx + c = 0 ko‘rinishidagi tenglamalarni diskriminant (D = b² - 4ac) va Viyet teoremasi yordamida yechish.",
        keyPoints: [
          'Agar D > 0 bo‘lsa — 2 ta har xil haqiqiy ildiz: x₁,₂ = (-b ± √D) / (2a).',
          'Agar D = 0 bo‘lsa — 1 ta ildiz: x = -b / (2a).',
          '(a + b)² = a² + 2ab + b²;  a² - b² = (a - b)(a + b).',
        ],
        exampleLabel: 'Masala yechimi',
        exampleCodeOrText:
          'x² - 5x + 6 = 0\nD = (-5)² - 4·1·6 = 25 - 24 = 1\nx₁ = (5 + 1)/2 = 3, x₂ = (5 - 1)/2 = 2',
      },
      {
        id: 'mf-m2',
        title: '2. Nyutonning 2-qonuni va Om qonuni',
        summary:
          "Mexanikada kuch va tezlanish orasidagi bog‘liqlik (F = m·a) hamda elektr zanjirida tok kuchi (I = U / R).",
        keyPoints: [
          'F = m · a — Kuch (Nyuton, N), massa (kg), tezlanish (m/s²).',
          'I = U / R — Tok kuchi (Amper), kuchlanish (Volt), qarshilik (Om).',
          'Elektr quvvati: P = U · I (Vatt).',
        ],
      },
    ],
    questions: [
      {
        id: 'mf-q1',
        subjectId: 'matematika-fizika',
        question: 'x² - 7x + 12 = 0 kvadrat tenglamaning ildizlari qaysilar?',
        options: ['2 va 6', '3 va 4', '-3 va -4', '1 va 12'],
        correctIndex: 1,
        explanation: 'Viyet teoremasiga ko‘ra x₁ + x₂ = 7 va x₁ · x₂ = 12 → 3 va 4.',
      },
      {
        id: 'mf-q2',
        subjectId: 'matematika-fizika',
        question: 'To‘g‘ri burchakli uchburchakning katetlari 6 sm va 8 sm bo‘lsa, gipotenuzasi nechaga teng?',
        options: ['10 sm', '12 sm', '14 sm', '9 sm'],
        correctIndex: 0,
        explanation: 'Pifagor teoremasi: c = √(6² + 8²) = √(36 + 64) = √100 = 10 sm.',
      },
      {
        id: 'mf-q3',
        subjectId: 'matematika-fizika',
        question: 'Kuchlanish 12 V va qarshilik 4 Om bo‘lsa, tok kuchi nechaga teng?',
        options: ['48 A', '3 A', '8 A', '0.33 A'],
        correctIndex: 1,
        explanation: 'Om qonuni: I = U / R = 12 / 4 = 3 A.',
      },
      {
        id: 'mf-q4',
        subjectId: 'matematika-fizika',
        question: 'Massasi 5 kg bo‘lgan jismga 20 N kuch ta’sir etsa, u qancha tezlanish oladi?',
        options: ['100 m/s²', '4 m/s²', '15 m/s²', '0.25 m/s²'],
        correctIndex: 1,
        explanation: 'a = F / m = 20 / 5 = 4 m/s².',
      },
      {
        id: 'mf-q5',
        subjectId: 'matematika-fizika',
        question: '(a - b)(a + b) ifodasi nimaga teng?',
        options: ['a² + b²', 'a² - 2ab + b²', 'a² - b²', '2a - 2b'],
        correctIndex: 2,
        explanation: 'Kvadratlar ayirmasi formulasi: (a - b)(a + b) = a² - b².',
      },
    ],
  },
  {
    id: 'kimyo-biologiya',
    category: 'school',
    title: 'Kimyo va Biologiya',
    subtitle: 'Davriy jadval, Reaksiyalar va Hujayra biologiyasi',
    levelLabel: 'Maktab & Tibbiyot',
    durationMinutes: 35,
    description:
      "Kimyoviy bog‘lar, molyar massa, DNK/RNK tuzilishi, mitoxondriya va fotosintez jarayonlari.",
    modules: [
      {
        id: 'kb-m1',
        title: '1. Kimyo asoslari: Atom, Valentlik va pH shkalasi',
        summary:
          "Suv (H₂O) ning molyar massasi 18 g/mol. pH shkalasi muhitning kislotali (<7), neytral (=7) yoki ishqoriy (>7) ekanini ko‘rsatadi.",
        keyPoints: [
          'Kislotalar ko‘k lakmusni qizilga bo‘yaydi (masalan: HCl, H₂SO₄).',
          'Ishqorlar (NaOH, KOH) pH > 7 ga ega.',
        ],
      },
      {
        id: 'kb-m2',
        title: '2. Eukariot hujayra organoidlari',
        summary:
          "Yadro irsiy axborotni (DNK) saqlaydi, mitoxondriya esa hujayraning energetik stansiyasi bo‘lib ATF sintez qiladi.",
        keyPoints: [
          'Ribosoma — oqsil sintezini amalga oshiradi.',
          'Xloroplast — faqat o‘simlik hujayralarida fotosintez o‘tkazadi.',
        ],
      },
    ],
    questions: [
      {
        id: 'kb-q1',
        subjectId: 'kimyo-biologiya',
        question: 'Hujayrada ATF energiyasini ishlab chiqaruvchi organoid qaysi?',
        options: ['Ribosoma', 'Mitoxondriya', 'Lizosoma', 'Golji majmuasi'],
        correctIndex: 1,
        explanation: 'Mitoxondriya — hujayraning asosiy energiya (ATF) manbai.',
      },
      {
        id: 'kb-q2',
        subjectId: 'kimyo-biologiya',
        question: 'Toza suvning 25°C dagi pH ko‘rsatkichi nechaga teng?',
        options: ['1', '5', '7', '14'],
        correctIndex: 2,
        explanation: 'Toza suv neytral muhitga ega: pH = 7.',
      },
      {
        id: 'kb-q3',
        subjectId: 'kimyo-biologiya',
        question: 'Suv (H₂O) ning molyar massasi necha g/mol?',
        options: ['16 g/mol', '18 g/mol', '20 g/mol', '32 g/mol'],
        correctIndex: 1,
        explanation: 'M(H₂O) = 2·1 + 16 = 18 g/mol.',
      },
      {
        id: 'kb-q4',
        subjectId: 'kimyo-biologiya',
        question: 'Oqsillar qaysi organoidda sintezlanadi?',
        options: ['Ribosoma', 'Sentrosoma', 'Vakuola', 'Yadro qobig‘i'],
        correctIndex: 0,
        explanation: 'Ribosomalar mRNK asosida aminokislotalardan oqsil yig‘adi.',
      },
      {
        id: 'kb-q5',
        subjectId: 'kimyo-biologiya',
        question: 'Fotosintez jarayonida o‘simliklar atmosferaga qaysi gazni ajratib chiqaradi?',
        options: ['Azot (N₂)', 'Kislorod (O₂)', 'Karbonat angidrid (CO₂)', 'Metan (CH₄)'],
        correctIndex: 1,
        explanation: 'Fotosintezda CO₂ va H₂O dan glyukoza hamda erkin kislorod (O₂) hosil bo‘ladi.',
      },
    ],
  },

  // 4. WEB & PROGRAMMING
  {
    id: 'frontend-react',
    category: 'webprog',
    title: 'HTML, CSS, JavaScript & React',
    subtitle: 'Zamonaviy Frontend va DOM arxitekturasi',
    levelLabel: 'Boshlang‘ich → Pro',
    durationMinutes: 45,
    description:
      "Semantik HTML, Flexbox/Grid, async/await, Event Loop va React Hooks (useState, useEffect, useMemo) bo‘yicha mukammal amaliy kurs.",
    modules: [
      {
        id: 'fe-m1',
        title: '1. JavaScript Event Loop, Promise va Async/Await',
        summary:
          "JavaScript bir oqimli (single-threaded) til bo‘lib, asinxron vazifalarni Microtask (Promise) va Macrotask (setTimeout) navbatlari orqali boshqaradi.",
        keyPoints: [
          'Microtasklar (Promise.then) har doim setTimeout dan oldin bajariladi.',
          'try { await fetch(...) } catch (e) {} xatolarni toza ushlaydi.',
        ],
        exampleLabel: 'Async Fetch namunasi',
        exampleCodeOrText:
          'async function loadUser(id: string) {\n  const res = await fetch(`/api/users/${id}`);\n  if (!res.ok) throw new Error("Xatolik");\n  return res.json();\n}',
      },
      {
        id: 'fe-m2',
        title: '2. React State va Effect tozalash (Cleanup)',
        summary:
          "useState yangilanishi o‘zgarmas (immutable) bo‘lishi kerak; useEffect esa timer va listenerlarni tozalab ketishi shart.",
        keyPoints: [
          'Massivni yangilash: setItems(prev => [...prev, newItem]).',
          'Effect cleanup: return () => clearInterval(timer);',
        ],
      },
    ],
    questions: [
      {
        id: 'fe-q1',
        subjectId: 'frontend-react',
        question: 'Event Loop da qaysi navbat birinchi bajariladi?',
        options: ['setTimeout (Macrotask)', 'Promise.then (Microtask)', 'requestAnimationFrame', 'setInterval'],
        correctIndex: 1,
        explanation: 'Call Stack bo‘shagach birinchi bo‘lib barcha Microtasklar (Promise) bajariladi.',
      },
      {
        id: 'fe-q2',
        subjectId: 'frontend-react',
        question: 'CSS da ikki o‘lchamli (qator va ustun) maket yaratish uchun qaysi xususiyat eng mos?',
        options: ['display: inline', 'display: grid', 'float: left', 'position: fixed'],
        correctIndex: 1,
        explanation: 'CSS Grid bir vaqtning o‘zida qatorlar va ustunlarni boshqaradi.',
      },
      {
        id: 'fe-q3',
        subjectId: 'frontend-react',
        question: 'React da komponent ekrandan o‘chirilganda (unmount) timerni to‘xtatish uchun nima yoziladi?',
        options: [
          'useEffect ichidan cleanup funksiya qaytarish',
          'useState(null) chaqirish',
          'window.reload() qilish',
          'props ni o‘zgartirish',
        ],
        correctIndex: 0,
        explanation: 'useEffect(() => { const id = ...; return () => clearInterval(id); }, []).',
      },
      {
        id: 'fe-q4',
        subjectId: 'frontend-react',
        question: 'HTML da kirish formasi yuborilganda sahifa qayta yuklanmasligi uchun nima chaqiriladi?',
        options: ['e.stop()', 'e.preventDefault()', 'return null', 'window.pause()'],
        correctIndex: 1,
        explanation: 'event.preventDefault() brauzerning standart form submit harakatini to‘xtatadi.',
      },
      {
        id: 'fe-q5',
        subjectId: 'frontend-react',
        question: 'TypeScript da string yoki number qabul qiladigan tip qanday yoziladi?',
        options: ['string && number', 'string | number', 'string + number', 'any<string, number>'],
        correctIndex: 1,
        explanation: 'Union type "|" belgisi bilan yoziladi: string | number.',
      },
    ],
  },
  {
    id: 'python-backend',
    category: 'webprog',
    title: 'Python, Algoritmlar & Backend API',
    subtitle: 'Python, Ma’lumotlar tuzilmasi va REST API',
    levelLabel: 'O‘rta → Yuqori',
    durationMinutes: 40,
    description:
      "Python ro‘yxat va lug‘atlari, Big-O murakkablik, REST HTTP metodlari, SQL so‘rovlar va API xavfsizligi.",
    modules: [
      {
        id: 'py-m1',
        title: '1. Python Ma’lumotlar Tuzilmalari va Big-O',
        summary:
          "Python `dict` va `set` hash jadvaliga asoslangani uchun qidiruv o‘rtacha O(1) vaqtda bajariladi, `list` da qidiruv esa O(n).",
        keyPoints: [
          'List Comprehension: squares = [x*x for x in range(10)]',
          'Dictionary lookup: user.get("name", "Mehmon")',
        ],
      },
      {
        id: 'py-m2',
        title: '2. REST API va HTTP Status Kodlari',
        summary:
          "GET (o‘qish), POST (yaratish), PUT/PATCH (yangilash), DELETE (o‘chirish). Statuslar: 200 OK, 201 Created, 400 Bad Request, 401 Unauthorized, 404 Not Found.",
        keyPoints: [
          'Parollarni hech qachon ochiq matnda saqlamang — bcrypt/Argon2 bilan xeshlang.',
          'SQL injeksiyadan himoyalanish uchun parametrli so‘rovlar ishlating.',
        ],
      },
    ],
    questions: [
      {
        id: 'py-q1',
        subjectId: 'python-backend',
        question: 'Python da `dict` ichidan kalit bo‘yicha qiymat olishning o‘rtacha vaqt murakkabligi qancha?',
        options: ['O(n²)', 'O(n)', 'O(log n)', 'O(1)'],
        correctIndex: 3,
        explanation: 'Hash jadvali tufayli dict qidiruvi o‘rtacha O(1) doimiy vaqtda ishlaydi.',
      },
      {
        id: 'py-q2',
        subjectId: 'python-backend',
        question: 'Yangi resurs muvaffaqiyatli yaratilganda qaysi HTTP status kodi qaytariladi?',
        options: ['201 Created', '301 Moved', '403 Forbidden', '502 Bad Gateway'],
        correctIndex: 0,
        explanation: 'POST so‘rovi yangi yozuv yaratganda 201 Created qaytarish standart hisoblanadi.',
      },
      {
        id: 'py-q3',
        subjectId: 'python-backend',
        question: 'Foydalanuvchi autentifikatsiyadan o‘tmagan bo‘lsa qaysi status kodi beriladi?',
        options: ['200', '401', '404', '500'],
        correctIndex: 1,
        explanation: '401 Unauthorized — autentifikatsiya talab qilinadi.',
      },
      {
        id: 'py-q4',
        subjectId: 'python-backend',
        question: 'SQL da jadvaldan ma’lumotlarni filtrlash uchun qaysi kalit so‘z ishlatiladi?',
        options: ['SORT', 'WHERE', 'JOIN', 'INSERT'],
        correctIndex: 1,
        explanation: 'WHERE shart bo‘yicha qatorlarni saralaydi.',
      },
      {
        id: 'py-q5',
        subjectId: 'python-backend',
        question: 'Python da o‘zgarmas (immutable) ketma-ketlik qaysi?',
        options: ['list', 'dict', 'tuple', 'set'],
        correctIndex: 2,
        explanation: 'Tuple (qavs ichida) yaratilgandan keyin elementlari o‘zgartirilmaydi.',
      },
    ],
  },

  // 5. MEDICAL
  {
    id: 'tibbiyot-anatomiya',
    category: 'med',
    title: 'Anatomiya, Fiziologiya & Birinchi Yordam',
    subtitle: 'Med Texnikum 1–3 kurs va Klinik asoslar',
    levelLabel: 'Med 1–3 kurs',
    durationMinutes: 40,
    description:
      "Yurak-qon tomir tizimi, normal fiziologik ko‘rsatkichlar (A/B, puls, harorat), shoshilinch birinchi yordam va farmakologiya asoslari.",
    modules: [
      {
        id: 'med-m1',
        title: '1. Yurak-qon tomir tizimi va normal hayotiy ko‘rsatkichlar',
        summary:
          "Katta odam yuragi 4 ta kameradan (2 bo‘lmacha, 2 qorincha) iborat. Katta va kichik qon aylanish doiralari mavjud.",
        keyPoints: [
          'Normal arterial bosim: 110/70 – 120/80 mm sim. ust.',
          'Normal yurak urishi (puls): 60–90 zarba/daq.',
          'Normal nafas olish soni: 16–20 marta/daq.',
          'Normal tana harorati: 36.4°C – 36.8°C.',
        ],
      },
      {
        id: 'med-m2',
        title: '2. Shoshilinch birinchi yordam (BLS / CPR)',
        summary:
          "Hushdan ketganda birinchi navbatda xavfsizlikni tekshirish, hushini va nafasini baholash, tez yordam (103) chaqirish zarur.",
        keyPoints: [
          'Yurak-o‘pka reanimatsiyasi (CPR): 30 ta ko‘krak bosimi : 2 ta sun’iy nafas nisbati.',
          'Arterial qon ketishda jgut jarohatdan yuqoriga qo‘yiladi va aniq vaqti yozib qo‘yiladi.',
        ],
      },
    ],
    questions: [
      {
        id: 'med-q1',
        subjectId: 'tibbiyot-anatomiya',
        question: 'Sog‘lom katta odamda tinch holatdagi normal puls nechaga teng?',
        options: ['30–40 zarba/daq', '60–90 zarba/daq', '120–140 zarba/daq', '150–180 zarba/daq'],
        correctIndex: 1,
        explanation: 'Normal sinus ritmi katta yoshli odamda daqiqasiga 60–90 zarbani tashkil qiladi.',
      },
      {
        id: 'med-q2',
        subjectId: 'tibbiyot-anatomiya',
        question: 'Odam yuragi nechta kameradan iborat?',
        options: ['2 ta', '3 ta', '4 ta', '5 ta'],
        correctIndex: 2,
        explanation: 'Odam yuragi 2 ta bo‘lmacha va 2 ta qorinchadan — jami 4 kameradan iborat.',
      },
      {
        id: 'med-q3',
        subjectId: 'tibbiyot-anatomiya',
        question: 'Katta qon aylanish doirasi yurakning qaysi bo‘limidan boshlanadi?',
        options: ['O‘ng bo‘lmacha', 'O‘ng qorincha', 'Chap bo‘lmacha', 'Chap qorincha'],
        correctIndex: 3,
        explanation: 'Katta qon aylanish doirasi chap qorinchadan aorta orqali boshlanadi.',
      },
      {
        id: 'med-q4',
        subjectId: 'tibbiyot-anatomiya',
        question: 'Reanimatsiya (CPR) vaqtida ko‘krak bosimi va nafas berish nisbati qanday?',
        options: ['10 : 1', '15 : 2', '30 : 2', '50 : 5'],
        correctIndex: 2,
        explanation: 'Xalqaro BLS standartiga ko‘ra 30 ta kompressiya va 2 ta nafas beriladi.',
      },
      {
        id: 'med-q5',
        subjectId: 'tibbiyot-anatomiya',
        question: 'Inson suyaklari soni katta odamda taxminan nechta?',
        options: ['120 ta', '206 ta', '310 ta', '98 ta'],
        correctIndex: 1,
        explanation: 'Katta yoshli inson skeleti 206 ta suyakdan iborat.',
      },
    ],
  },

  // 6. TELECOM
  {
    id: 'telekom-tarmoq',
    category: 'telecom',
    title: 'Telekommunikatsiya va Kompyuter Tarmoqlari',
    subtitle: 'OSI 7 pog‘ona, IP/Subnetting, Optika & Wi-Fi 7',
    levelLabel: 'Muhandislik',
    durationMinutes: 45,
    description:
      "Tarmoq muhandisligi, IPv4/IPv6 manzillash, VLAN, Switch va Router konfiguratsiyasi, T568B kabel standarti va optik aloqa.",
    modules: [
      {
        id: 'tel-m1',
        title: '1. IPv4 manzillar, Subnet Mask va Gateway',
        summary:
          "IPv4 32 bitdan (4 oktet) tashkil topgan. Masalan, 192.168.1.0/24 tarmog‘ida 254 ta foydalanuvchi IP manzili mavjud.",
        keyPoints: [
          'Shaxsiy (Private) IP diapazonlari: 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16.',
          'DNS (53-port) — domen nomini (google.com) IP manzilga aylantiradi.',
          'DHCP (67/68-port) — qurilmalarga avtomatik IP tarqatadi.',
        ],
      },
      {
        id: 'tel-m2',
        title: '2. Switch vs Router va VLAN ajratish',
        summary:
          "Switch 2-pog‘onada (MAC manzil), Router esa 3-pog‘onada (IP manzil) ishlaydi. VLAN bitta fizik switchni bir nechta mantiqiy tarmoqqa ajratadi.",
        keyPoints: [
          'HTTPS — 443-port (TLS shifrlangan), SSH — 22-port.',
          'T568B UTP kabel: Oq-zarg‘aldoq, Zarg‘aldoq, Oq-yashil, Ko‘k, Oq-ko‘k, Yashil, Oq-jigarrang, Jigarrang.',
        ],
      },
    ],
    questions: [
      {
        id: 'tel-q1',
        subjectId: 'telekom-tarmoq',
        question: 'Router (Marshrutizator) OSI modelining nechanchi pog‘onasida ishlaydi?',
        options: ['1-pog‘ona (Fizik)', '2-pog‘ona (Kanal)', '3-pog‘ona (Tarmoq)', '7-pog‘ona (Amaliy)'],
        correctIndex: 2,
        explanation: 'Router IP paketlarni 3-pog‘ona (Network Layer) da marshrutlaydi.',
      },
      {
        id: 'tel-q2',
        subjectId: 'telekom-tarmoq',
        question: 'HTTPS protokoli standart holatda qaysi TCP portdan foydalanadi?',
        options: ['21', '22', '80', '443'],
        correctIndex: 3,
        explanation: 'HTTP — 80, HTTPS (shifrlangan) — 443, SSH — 22.',
      },
      {
        id: 'tel-q3',
        subjectId: 'telekom-tarmoq',
        question: '192.168.10.0/24 tarmog‘ida nechta foydali host IP manzili mavjud?',
        options: ['256', '254', '128', '64'],
        correctIndex: 1,
        explanation: '2⁸ - 2 = 254 (tarmoq manzili va broadcast chiqarib tashlanadi).',
      },
      {
        id: 'tel-q4',
        subjectId: 'telekom-tarmoq',
        question: 'Qurilmalarga avtomatik IP manzil tarqatuvchi protokol qaysi?',
        options: ['DNS', 'DHCP', 'ARP', 'ICMP'],
        correctIndex: 1,
        explanation: 'DHCP (Dynamic Host Configuration Protocol) avtomatik IP, mask va gateway beradi.',
      },
      {
        id: 'tel-q5',
        subjectId: 'telekom-tarmoq',
        question: 'Single-Mode (SMF) optik patch-kordlar odatda qaysi rangda bo‘ladi?',
        options: ['Sariq', 'Qora', 'Yashil', 'Qizil'],
        correctIndex: 0,
        explanation: 'SMF (uzoq masofali bir modali optika) standart sariq rangda bo‘ladi.',
      },
    ],
  },
];
