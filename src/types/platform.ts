export type UiLang = 'uz' | 'ru' | 'en';

export type TrackCategory =
  | 'langs'
  | 'preschool'
  | 'school'
  | 'webprog'
  | 'med'
  | 'telecom';

export type AppTab =
  | 'home'
  | 'dictionary'
  | 'preschool'
  | 'telecom'
  | 'ai'
  | 'certificate'
  | 'admin';

export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export interface SubjectModule {
  id: string;
  title: string;
  summary: string;
  keyPoints: string[];
  exampleLabel?: string;
  exampleCodeOrText?: string;
}

export interface QuizQuestion {
  id: string;
  subjectId: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface SubjectCourse {
  id: string;
  category: TrackCategory;
  title: string;
  subtitle: string;
  levelLabel: string;
  durationMinutes: number;
  description: string;
  modules: SubjectModule[];
  questions: QuizQuestion[];
}

export interface DictLangMeta {
  id: string;
  name: string;
  nativeName: string;
  speechCode: string;
}

export interface DictionaryWord {
  id: string;
  langId: string;
  level: CefrLevel;
  word: string;
  transcription: string;
  uzbekMeaning: string;
  russianMeaning: string;
  exampleOriginal: string;
  exampleUzbek: string;
  topic: string;
}

export interface PreschoolPoem {
  id: string;
  title: string;
  ageGroup: '3-4 yosh' | '4-5 yosh' | '5-6 yosh';
  theme: string;
  lines: string[];
  teacherTip: string;
}

export interface PrepLesson {
  id: string;
  subject: 'Alifbe' | 'Matematika' | 'Atrof-olam' | 'Mantiq' | 'Ingliz tili';
  title: string;
  ageGroup: string;
  summary: string;
  steps: string[];
  miniExercise: string;
}

export interface TelecomDevice {
  id: string;
  name: string;
  layer: string;
  category: string;
  summary: string;
  ports: string[];
  pinoutOrSpec: string;
  useCase: string;
}

export interface OsiLayer {
  number: number;
  name: string;
  protocols: string;
  unit: string;
  role: string;
}

export interface AiTutorResponse {
  title: string;
  coreExplanation: string;
  stepByStep: string[];
  examples: { label: string; content: string }[];
  commonMistake?: string;
  practiceQuestion: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
  followUpSuggestions: string[];
}
