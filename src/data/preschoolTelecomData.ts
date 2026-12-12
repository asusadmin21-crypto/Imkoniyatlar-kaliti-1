import { OsiLayer, PrepLesson, PreschoolPoem, TelecomDevice } from '../types/platform';

export const PRESCHOOL_POEMS: PreschoolPoem[] = [
  {
    id: 'poem-1',
    title: 'Salom, quyoshli tong!',
    ageGroup: '3-4 yosh',
    theme: 'Ertalabki tarbiya va odob',
    lines: [
      'Tong otdi, quyosh kuldi,',
      'Bog‘chamiz nurga to‘ldi.',
      'Salom berdik hammaga,',
      'Ustoz, do‘st, hamxonaga.',
      'Qo‘l yuvamiz pokiza,',
      'Tabassumimiz joiza!',
    ],
    teacherTip:
      "Bolalar bilan qo‘l harakatlari (quyosh chiqishi, qo‘l silkitish) orqali birgalikda ayting.",
  },
  {
    id: 'poem-2',
    title: 'Onam va Vatanim',
    ageGroup: '4-5 yosh',
    theme: 'Vatanparvarlik va mehr',
    lines: [
      'Bog‘imda gullar ochilar,',
      'Atir-u bo‘ylar sochilar.',
      'Onamning mehri quyoshday,',
      'Vatanim aziz har boshday.',
      'O‘qiyman, odob olaman,',
      'Yurtga munosib bo‘laman!',
    ],
    teacherTip:
      "Har ikki misradan so‘ng bolalarga 'nima uchun Vatanimiz aziz?' degan qisqa savol bering.",
  },
  {
    id: 'poem-3',
    title: 'Ranglar va Fasllar',
    ageGroup: '4-5 yosh',
    theme: 'Tabiat va ranglarni farqlash',
    lines: [
      'Bahor kelsa — yashil barg,',
      'Yozda pishar shirin qovun-tarvuz barg.',
      'Kuzda oltin barg to‘kilar,',
      'Qishda oppoq qor yog‘ilar.',
      'To‘rt faslning har biri go‘zal,',
      'Tabiat bizga azaldan afzal!',
    ],
    teacherTip:
      'Fasllarga mos rangli qog‘ozlarni (yashil, sariq, oltin, oq) ko‘rsatib yodlating.',
  },
  {
    id: 'poem-4',
    title: 'Sanashni o‘rganamiz',
    ageGroup: '3-4 yosh',
    theme: 'Boshlang‘ich sanash (1–5)',
    lines: [
      'Bir — quyoshdir osmonda,',
      'Ikki — ko‘zim har yonda.',
      'Uch — svetofor chirog‘i,',
      'To‘rt — faslning ardog‘i.',
      'Besh — barmog‘im qo‘limda,',
      'Bilim chirog‘ yo‘limda!',
    ],
    teacherTip:
      'Barmoqlarni birma-bir ochib ko‘rsatish bolalarda son-miqdor bog‘lanishini tezlashtiradi.',
  },
  {
    id: 'poem-5',
    title: 'Svetofor qoidasi',
    ageGroup: '5-6 yosh',
    theme: "Yo‘l harakati xavfsizligi",
    lines: [
      'Qizil yonsa — to‘xtab tur,',
      'Sariq yonsa — tayyor bo‘l.',
      'Yashil yonsa — yo‘l ochiq,',
      'O‘tib olgin, bo‘l chaqqon!',
      'Qoidaga amal qil,',
      'Har doim omon bo‘lgin!',
    ],
    teacherTip:
      "Guruhda qizil, sariq, yashil doiralar yordamida o‘yin tarzida mashq qildiring.",
  },
  {
    id: 'poem-6',
    title: 'Kitob — mening do‘stim',
    ageGroup: '5-6 yosh',
    theme: "Maktabga tayyorgarlik va kitobxonlik",
    lines: [
      'Varag‘ini yirtmayman,',
      'Toza saqlab o‘qiyman.',
      'Har bir harfni taniyman,',
      'Yangi so‘zlar to‘qiyman.',
      'Kitob bilan do‘st bo‘lsang,',
      'Katta olim bo‘lasan!',
    ],
    teacherTip:
      "Maktabga tayyorlov guruhida kitobni to‘g‘ri tutish va chapdan o‘ngga varaqlashni ko‘rsating.",
  },
];

export const PREP_LESSONS: PrepLesson[] = [
  {
    id: 'prep-alifbe-1',
    subject: 'Alifbe',
    title: 'Unli va undosh tovushlar (A, O, U, I, E, O‘)',
    ageGroup: '5-6 yosh (1-sinfga tayyorlov)',
    summary:
      "Unli tovushlar og‘iz bo‘shlig‘ida to‘siqsiz, cho‘zib aytiladi va bo‘g‘in hosil qiladi. Undosh tovushlar esa to‘siqqa uchrab talaffuz etiladi.",
    steps: [
      '1-qadam: 6 ta unli tovushni (A, O, U, I, E, O‘) qo‘shiq kabi cho‘zib talaffuz qiling.',
      "2-qadam: Har bir unli bilan boshlanadigan so‘z toping (Olma, Anor, Uzum, Ilon, Eshik, O‘rdak).",
      '3-qadam: So‘zlarni bo‘g‘inlarga chapak chalib bo‘ling: Ol-ma (2 bo‘g‘in), Ki-tob (2 bo‘g‘in).',
    ],
    miniExercise:
      "Farzandingiz bilan uydagi 5 ta buyumni ayting va ularning nechta bo‘g‘indan iboratligini chapak chalib sanang.",
  },
  {
    id: 'prep-math-1',
    subject: 'Matematika',
    title: '1 dan 20 gacha sanash, katta-kichik (>, <, =) va qo‘shish',
    ageGroup: '5-6 yosh',
    summary:
      "Sonlarning tartibi, qo‘shni sonlar va real buyumlar (olma, qalam, kubiklar) yordamida 10 ichida qo‘shish hamda ayirish ko‘nikmasi.",
    steps: [
      '1-qadam: 1 dan 20 gacha to‘g‘ri va 10 dan 1 gacha teskari sanashni mashq qiling.',
      '2-qadam: 5 va 3 ni solishtiring: timsoh og‘zi katta son tomonga ochiladi (5 > 3).',
      '3-qadam: Qo‘shish — birlashtirish (3 ta qalam + 2 ta qalam = 5 ta qalam); Ayirish — olib qo‘yish.',
    ],
    miniExercise: 'Stolda 7 ta qoshiq qo‘ying, 3 tasini olib qo‘ysak nechta qolishini so‘rang.',
  },
  {
    id: 'prep-world-1',
    subject: 'Atrof-olam',
    title: "Yil fasllari, hafta kunlari va jonli tabiat",
    ageGroup: '4-6 yosh',
    summary:
      'Bolalarda vaqt tushunchasini (ertalab, kunduzi, kechqurun; 7 hafta kuni; 4 fasl) hamda o‘simlik va hayvonot dunyosini asrash madaniyatini shakllantirish.',
    steps: [
      '1-qadam: Hafta kunlarini tartib bilan sanang: Dushanba, Seshanba, Chorshanba, Payshanba, Juma, Shanba, Yakshanba.',
      "2-qadam: Uy hayvonlari (sigir, qo‘y, ot, mushuk) va yovvoyi hayvonlar (sher, bo‘ri, ayiq) farqini tushuntiring.",
      '3-qadam: Suv, non va elektr energiyasini tejash odobini o‘rgating.',
    ],
    miniExercise: 'Bugun haftaning qaysi kuni va qaysi fasl ekanini boladan so‘rang.',
  },
  {
    id: 'prep-logic-1',
    subject: 'Mantiq',
    title: 'Ortiqchasini top, shakllar va qonuniyatlar',
    ageGroup: '5-6 yosh',
    summary:
      "Diqqatni jamlash, geometrik shakllarni (doira, kvadrat, uchburchak, to‘rtburchak) ajratish va mantiqiy bog‘liqlikni topish.",
    steps: [
      '1-qadam: Qatordan ortiqchasini toping: Olma, Nok, Banon, Koptok (Koptok — o‘yinchoq, qolganlari meva).',
      '2-qadam: Shakllar ketma-ketligini davom ettiring: Doira — Uchburchak — Doira — ...?',
      '3-qadam: Chap va o‘ng tomonni qo‘l soati yoki yurak joylashuvi orqali eslab qoling.',
    ],
    miniExercise: 'Bolaga 4 ta buyum ko‘rsating, ko‘zini yumgach birini yashirib qaysi biri yo‘qolganini topdiring.',
  },
  {
    id: 'prep-en-1',
    subject: 'Ingliz tili',
    title: 'Bolalar uchun ilk inglizcha so‘zlar: Ranglar va Hayvonlar',
    ageGroup: '4-6 yosh',
    summary:
      "O‘yin orqali birinchi inglizcha salomlashish (Hello, Bye), ranglar (Red, Blue, Green, Yellow) va hayvonlar (Cat, Dog, Bird, Lion) nomlarini yodlash.",
    steps: [
      '1-qadam: Hello! My name is ... (Salom! Mening ismim ...) iborasini dialogda ayting.',
      '2-qadam: Xonadagi buyumlarni inglizcha ranglar bilan ayting: Red apple, Blue sky, Green tree.',
      '3-qadam: Hayvonlarning ovozini taqlid qilib inglizcha nomini ayting: Cat (miyov), Dog (vov).',
    ],
    miniExercise: '1 dan 10 gacha inglizcha sanab bering: One, Two, Three, Four, Five...',
  },
];

export const OSI_LAYERS: OsiLayer[] = [
  {
    number: 7,
    name: 'Application (Amaliy pog‘ona)',
    protocols: 'HTTP/HTTPS, DNS, SMTP, FTP, SSH',
    unit: 'Data',
    role: 'Foydalanuvchi dasturlari (brauzer, pochta) bevosita ishlaydigan tarmoq interfeysi.',
  },
  {
    number: 6,
    name: 'Presentation (Taqdimot pog‘onasi)',
    protocols: 'TLS/SSL, JPEG, UTF-8, GZIP',
    unit: 'Data',
    role: "Ma'lumotlarni shifrlash, siqish va kodlash (formatlash).",
  },
  {
    number: 5,
    name: 'Session (Seans pog‘onasi)',
    protocols: 'RPC, NetBIOS, WebSocket Session',
    unit: 'Data',
    role: 'Ikki qurilma o‘rtasida aloqa seansini ochish, boshqarish va yopish.',
  },
  {
    number: 4,
    name: 'Transport (Transport pog‘onasi)',
    protocols: 'TCP (ishonchli), UDP (tezkor)',
    unit: 'Segment / Datagram',
    role: 'Portlar (80, 443, 22) orqali jarayondan jarayonga yetkazish va xatolarni nazorat qilish.',
  },
  {
    number: 3,
    name: 'Network (Tarmoq pog‘onasi)',
    protocols: 'IPv4, IPv6, ICMP, OSPF, BGP',
    unit: 'Packet (Paket)',
    role: "Mantiqiy IP manzillar asosida paketlarni tarmoqlararo marshrutlash (Router).",
  },
  {
    number: 2,
    name: 'Data Link (Kanal pog‘onasi)',
    protocols: 'Ethernet (802.3), Wi-Fi (802.11), ARP, VLAN',
    unit: 'Frame (Kadr)',
    role: 'MAC manzillar bo‘yicha lokal tarmoqda uzatish va xatolarni tekshirish (Switch).',
  },
  {
    number: 1,
    name: 'Physical (Fizik pog‘ona)',
    protocols: 'UTP Cat6, Optik tola (SMF/MMF), RJ45, Radio to‘lqin',
    unit: 'Bits (0 va 1)',
    role: 'Kabel, optika yoki radio signal orqali xom bitlarni fizik uzatish.',
  },
];

export const TELECOM_DEVICES: TelecomDevice[] = [
  {
    id: 'dev-router',
    name: 'Enterprise Router (Marshrutizator)',
    layer: 'Layer 3 (Network)',
    category: 'Marshrutlash & WAN',
    summary:
      "Turli IP tarmoqlarni (LAN ↔ WAN/Internet) bog‘laydi, NAT, DHCP, Firewall va statik/dinamik marshrutlashni (OSPF, BGP) bajaradi.",
    ports: ['WAN (RJ45 / SFP+)', '4x LAN Gigabit', 'Console (RJ45/USB-C)'],
    pinoutOrSpec: 'Standart IPv4 Gateway: 192.168.1.1/24 · NAT/PAT · MTU 1500 byte',
    useCase: 'Ofis, uy yoki korxona tarmog‘ini Internet provayder (ISP) ga xavfsiz ulash.',
  },
  {
    id: 'dev-switch',
    name: 'Managed L2/L3 PoE+ Switch (Kommutator)',
    layer: 'Layer 2 / Layer 3',
    category: 'Lokal Tarmoq (LAN)',
    summary:
      "MAC manzil jadvali asosida kadrlarni to‘g‘ri portga yo‘naltiradi. PoE+ (802.3at) orqali bitta kabelda ham ma'lumot, ham 30W gacha quvvat beradi.",
    ports: ['24x GE RJ45 PoE+', '4x 10G SFP+ Uplink', 'Console port'],
    pinoutOrSpec: '802.1Q VLAN Trunk · Spanning Tree (RSTP) · PoE 48V DC',
    useCase: 'IP kameralar, Wi-Fi nuqtalar va kompyuterlarni yuqori tezlikda ulash.',
  },
  {
    id: 'dev-sfp',
    name: 'SFP / SFP+ Optik Transiver & GPON',
    layer: 'Layer 1 (Physical)',
    category: 'Optik aloqa',
    summary:
      'Elektr signalini lazer nuri (1310nm / 1550nm) ga aylantirib, optik tola orqali kilometrlab masofaga yo‘qotishsiz 1G–10G tezlikda uzatadi.',
    ports: ['LC Duplex (SMF 9/125 µm)', 'SC/APC (GPON FTTH)'],
    pinoutOrSpec: 'Single-mode (sariq kabel) 10–40 km · Multi-mode (to‘q sariq) 300–550 m',
    useCase: 'Binolararo magistral ulanish va FTTH internet provayder liniyalari.',
  },
  {
    id: 'dev-wifi7',
    name: 'Wi-Fi 6E / Wi-Fi 7 Access Point',
    layer: 'Layer 1 & 2 (802.11ax/be)',
    category: 'Simsiz tarmoq',
    summary:
      "2.4 GHz (uzoq masofa), 5 GHz (tezkor) va 6 GHz (yuqori sig‘imli) diapazonlarda MU-MIMO va OFDMA texnologiyasi bilan ishlaydi.",
    ports: ['2.5G / 10G RJ45 PoE++', 'Ichki 4x4 MIMO antennalar'],
    pinoutOrSpec: 'WPA3-Enterprise · 320 MHz kanal kengligi · Multi-Link Operation (MLO)',
    useCase: 'Katta auditoriyalar, ofislar va yuqori zichlikdagi simsiz tarmoqlar.',
  },
  {
    id: 'dev-cat6',
    name: 'UTP Cat6 Kabel & RJ45 (T568B Standarti)',
    layer: 'Layer 1 (Physical)',
    category: 'Kabellashtirish',
    summary:
      '8 ta mis simdan (4 juft o‘rama) iborat. Cat6 kabeli 100 metrgacha 1 Gbps, 55 metrgacha 10 Gbps tezlikni ta’minlaydi.',
    ports: ['RJ45 (8P8C) konnektor'],
    pinoutOrSpec:
      'T568B rang tartibi: 1-Oq/Zarg‘aldoq, 2-Zarg‘aldoq, 3-Oq/Yashil, 4-Ko‘k, 5-Oq/Ko‘k, 6-Yashil, 7-Oq/Jigarrang, 8-Jigarrang',
    useCase: 'Kompyuterlar, switchlar va patch-panellarni ulash.',
  },
  {
    id: 'dev-nvr',
    name: 'IP Kamera & NVR (Tarmoq Videokuzatuv)',
    layer: 'Layer 3–7 (RTSP / ONVIF)',
    category: 'Xavfsizlik tizimi',
    summary:
      'PoE orqali quvvatlanuvchi raqamli kameralar H.265+ siqish bilan videoni tarmoq orqali NVR xotirasiga yozadi.',
    ports: ['RJ45 PoE (100 Mbps)', 'HDMI / VGA chiqish', 'SATA HDD uyalari'],
    pinoutOrSpec: 'RTSP (554 port) · ONVIF standarti · H.265+ kodek',
    useCase: "Korxona, maktab va xonadonlarning 24/7 kuzatuv tizimi.",
  },
];
