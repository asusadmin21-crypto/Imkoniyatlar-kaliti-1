import { TrackCategory, UiLang } from '../types/platform';

export const CATEGORY_LABELS: Record<TrackCategory | 'all', Record<UiLang, string>> = {
  all: { uz: 'Barcha yo‘nalishlar', ru: 'Все направления', en: 'All Tracks' },
  langs: { uz: 'Chet tillari (A1–C2)', ru: 'Иностранные языки', en: 'Languages (A1–C2)' },
  preschool: { uz: 'Bog‘cha va Maktabga tayyorlov', ru: 'Дошкольное и школа', en: 'Preschool & Prep' },
  school: { uz: 'Maktab va OTM fanlari', ru: 'Школа и ВУЗ', en: 'School & STEM' },
  webprog: { uz: 'IT va Dasturlash', ru: 'IT и Программирование', en: 'IT & Coding' },
  med: { uz: 'Tibbiyot va Med Texnikum', ru: 'Медицина', en: 'Medical Studies' },
  telecom: { uz: 'Telekom va Tarmoqlar', ru: 'Телеком и Сети', en: 'Telecom & Networks' },
};

export const UI_TEXT: Record<
  UiLang,
  {
    brand: string;
    founderLine: string;
    nav: {
      home: string;
      dictionary: string;
      preschool: string;
      telecom: string;
      ai: string;
      certificate: string;
      admin: string;
    };
    auth: {
      signIn: string;
      signingIn: string;
      signOut: string;
      adminRole: string;
      learnerRole: string;
      guestHint: string;
    };
    hero: {
      title: string;
      subtitle: string;
      primaryBtn: string;
      secondaryBtn: string;
    };
    kpi: {
      subjects: string;
      solvedTests: string;
      aloCount: string;
      studyTime: string;
    };
    common: {
      searchPlaceholder: string;
      startStudy: string;
      startQuiz: string;
      askAiDeep: string;
      back: string;
      modules: string;
      questions: string;
      minutes: string;
      noResults: string;
    };
    admin: {
      title: string;
      subtitle: string;
      totalUsers: string;
      totalTests: string;
      avgScore: string;
      certHolders: string;
      usersTable: string;
      recentResults: string;
      exportCsv: string;
      exportJson: string;
      refresh: string;
      publishTitle: string;
      accessDenied: string;
    };
  }
> = {
  uz: {
    brand: 'Imkoniyatlar Kaliti',
    founderLine: "Sayt admini: Usmonov Azimjon Akmaljon o'g'li",
    nav: {
      home: "Yo'nalishlar",
      dictionary: "Lug'at",
      preschool: "Bog'cha",
      telecom: 'Telekom & Test',
      ai: "Sun'iy Intellekt",
      certificate: 'Sertifikat',
      admin: 'Admin Panel',
    },
    auth: {
      signIn: 'Google bilan kirish',
      signingIn: 'Kirilmoqda...',
      signOut: 'Chiqish',
      adminRole: 'Admin',
      learnerRole: "O'quvchi",
      guestHint: "Natijalaringiz va sertifikatingizni bulutda saqlash uchun Google orqali kiring.",
    },
    hero: {
      title: "Zamonaviy bilimlar, tillar lug'ati va Sun'iy Intellekt ustoz — bitta qulay platformada",
      subtitle:
        "Telefon, planshet va kompyuterga to'liq moslashtirilgan ta'lim tizimi: 9 tildagi lug'at, bog'cha va maktab darsliklari, IT, tibbiyot, telekom va 5x A'lo A4 sertifikat.",
      primaryBtn: "Sun'iy Intellekt bilan o'rganish",
      secondaryBtn: "Yo'nalishlarni ko'rish",
    },
    kpi: {
      subjects: 'Fanlar va kurslar',
      solvedTests: 'Yechilgan testlar',
      aloCount: "5x A'lo ko'rsatkich",
      studyTime: 'Faol o‘qish vaqti',
    },
    common: {
      searchPlaceholder: 'Fan, til, mavzu yoki atamani qidiring...',
      startStudy: "Darsni ochish",
      startQuiz: 'Testni boshlash',
      askAiDeep: "AI bilan chuqur o'rganish",
      back: 'Orqaga qaytish',
      modules: "bo'lim",
      questions: 'savol',
      minutes: 'daq',
      noResults: "Qidiruv bo'yicha ma'lumot topilmadi.",
    },
    admin: {
      title: 'Admin boshqaruv paneli',
      subtitle: "Foydalanuvchilar soni, ularning test natijalari, faolligi va o'quv yangilanishlarini boshqarish markazi.",
      totalUsers: 'Jami foydalanuvchilar',
      totalTests: 'Yechilgan testlar',
      avgScore: "O'rtacha natija",
      certHolders: "5x A'lo sohiblari",
      usersTable: "Ro'yxatdan o'tgan foydalanuvchilar",
      recentResults: "Oxirgi test natijalari",
      exportCsv: 'CSV yuklash',
      exportJson: 'JSON yuklash',
      refresh: 'Yangilash',
      publishTitle: "Yangi darslik / ma'lumot qo'shish",
      accessDenied: "Ushbu bo'lim faqat tasdiqlangan sayt admini (asusadmin21@gmail.com) uchun ochiq.",
    },
  },
  ru: {
    brand: 'Imkoniyatlar Kaliti',
    founderLine: 'Администратор: Усмонов Азимжон Акмалжон угли',
    nav: {
      home: 'Курсы',
      dictionary: 'Словарь',
      preschool: 'Дошкольное',
      telecom: 'Телеком и Тесты',
      ai: 'ИИ Наставник',
      certificate: 'Сертификат',
      admin: 'Админ панель',
    },
    auth: {
      signIn: 'Войти через Google',
      signingIn: 'Вход...',
      signOut: 'Выйти',
      adminRole: 'Админ',
      learnerRole: 'Ученик',
      guestHint: 'Войдите через Google, чтобы сохранять прогресс тестов и сертификаты.',
    },
    hero: {
      title: 'Современные знания, словарь языков и ИИ-наставник в одной удобной платформе',
      subtitle:
        'Адаптивное обучение для телефона, планшета и ПК: словарь A1–C2 на 9 языках, дошкольные материалы, IT, медицина, телеком и официальный A4 сертификат.',
      primaryBtn: 'Изучать с ИИ',
      secondaryBtn: 'Открыть курсы',
    },
    kpi: {
      subjects: 'Курсы и модули',
      solvedTests: 'Пройдено тестов',
      aloCount: 'Прогресс 5x Отлично',
      studyTime: 'Активное время',
    },
    common: {
      searchPlaceholder: 'Поиск по предмету, языку или теме...',
      startStudy: 'Открыть урок',
      startQuiz: 'Начать тест',
      askAiDeep: 'Разобрать с ИИ',
      back: 'Назад',
      modules: 'мод.',
      questions: 'вопр.',
      minutes: 'мин',
      noResults: 'Ничего не найдено по вашему запросу.',
    },
    admin: {
      title: 'Панель администратора',
      subtitle: 'Мониторинг количества пользователей, их результатов тестов, активности и публикация новых уроков.',
      totalUsers: 'Всего пользователей',
      totalTests: 'Всего тестов',
      avgScore: 'Средний балл',
      certHolders: 'Обладатели 5x Отлично',
      usersTable: 'Зарегистрированные пользователи',
      recentResults: 'Последние результаты тестов',
      exportCsv: 'Скачать CSV',
      exportJson: 'Скачать JSON',
      refresh: 'Обновить',
      publishTitle: 'Добавить новый материал',
      accessDenied: 'Раздел доступен только подтвержденному администратору (asusadmin21@gmail.com).',
    },
  },
  en: {
    brand: 'Imkoniyatlar Kaliti',
    founderLine: 'Platform Admin: Usmonov Azimjon Akmaljon ogli',
    nav: {
      home: 'Courses',
      dictionary: 'Dictionary',
      preschool: 'Preschool',
      telecom: 'Telecom & Quiz',
      ai: 'AI Tutor',
      certificate: 'Certificate',
      admin: 'Admin Panel',
    },
    auth: {
      signIn: 'Sign in with Google',
      signingIn: 'Signing in...',
      signOut: 'Sign out',
      adminRole: 'Admin',
      learnerRole: 'Learner',
      guestHint: 'Sign in with Google to save your test scores and certificates to the cloud.',
    },
    hero: {
      title: 'Modern learning, multilingual dictionary, and AI deep-study tutor in one clean workspace',
      subtitle:
        'Cross-device responsive education for mobile, tablet, and desktop: 9-language A1–C2 dictionary, preschool & school prep, IT, medicine, telecom, and A4 certificates.',
      primaryBtn: 'Study deeper with AI',
      secondaryBtn: 'Browse subjects',
    },
    kpi: {
      subjects: 'Subjects & Courses',
      solvedTests: 'Completed Quizzes',
      aloCount: '5x Excellence Progress',
      studyTime: 'Active Study Time',
    },
    common: {
      searchPlaceholder: 'Search courses, languages, or topics...',
      startStudy: 'Open Lesson',
      startQuiz: 'Start Quiz',
      askAiDeep: 'Deep Study with AI',
      back: 'Go Back',
      modules: 'modules',
      questions: 'questions',
      minutes: 'min',
      noResults: 'No matching content found.',
    },
    admin: {
      title: 'Admin Management Dashboard',
      subtitle: 'Monitor registered learner count, test performance, study activity, and publish live curriculum updates.',
      totalUsers: 'Total Learners',
      totalTests: 'Tests Completed',
      avgScore: 'Average Score',
      certHolders: '5x Excellence Earners',
      usersTable: 'Registered Users',
      recentResults: 'Recent Test Results',
      exportCsv: 'Export CSV',
      exportJson: 'Export JSON',
      refresh: 'Refresh',
      publishTitle: 'Publish New Curriculum Item',
      accessDenied: 'This workspace is restricted to verified platform admin (asusadmin21@gmail.com).',
    },
  },
};
