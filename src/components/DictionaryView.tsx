import { useMemo, useState } from 'react';
import { Search, Volume2, Sparkles } from 'lucide-react';
import { DICTIONARY_LANGUAGES, DICTIONARY_WORDS } from '../data/dictionaryData';
import { CefrLevel } from '../types/platform';

interface DictionaryViewProps {
  onAskAi: (topic: string, subjectContext: string) => void;
}

const LEVELS: ('ALL' | CefrLevel)[] = ['ALL', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export function DictionaryView({ onAskAi }: DictionaryViewProps) {
  const [selectedLangId, setSelectedLangId] = useState<string>('all');
  const [selectedLevel, setSelectedLevel] = useState<'ALL' | CefrLevel>('ALL');
  const [queryText, setQueryText] = useState('');

  const filteredWords = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return DICTIONARY_WORDS.filter((item) => {
      if (selectedLangId !== 'all' && item.langId !== selectedLangId) return false;
      if (selectedLevel !== 'ALL' && item.level !== selectedLevel) return false;
      if (!q) return true;
      return (
        item.word.toLowerCase().includes(q) ||
        item.uzbekMeaning.toLowerCase().includes(q) ||
        item.russianMeaning.toLowerCase().includes(q) ||
        item.transcription.toLowerCase().includes(q) ||
        item.topic.toLowerCase().includes(q)
      );
    });
  }, [selectedLangId, selectedLevel, queryText]);

  const speakWord = (text: string, langId: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      const langMeta = DICTIONARY_LANGUAGES.find((l) => l.id === langId);
      if (langMeta) utterance.lang = langMeta.speechCode;
      utterance.rate = 0.92;
      window.speechSynthesis.speak(utterance);
    } catch {
      // Speech synthesis not supported in this browser
    }
  };

  return (
    <section className="space-y-6">
      <div className="space-y-1.5 max-w-3xl">
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-50">
          Ko‘p tilli A1–C2 lug‘at (9 ta til)
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Tojik, Turk, Afg‘on (Dari/Pushtu), Ingliz, Rus, Arab, Nemis, Koreys va Xitoy tillari — talaffuz, tarjima, gap misollari va Sun’iy Intellekt tahlili bilan.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              placeholder="So‘z, tarjima, talaffuz yoki mavzuni qidiring..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-500"
            />
          </div>

          <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
            {LEVELS.map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setSelectedLevel(lvl)}
                className={`px-2.5 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap cursor-pointer ${
                  selectedLevel === lvl
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {lvl === 'ALL' ? 'Barcha daraja' : lvl}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedLangId('all')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer ${
              selectedLangId === 'all'
                ? 'bg-slate-900 dark:bg-sky-600 text-white'
                : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            Barcha tillar ({DICTIONARY_WORDS.length})
          </button>
          {DICTIONARY_LANGUAGES.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => setSelectedLangId(l.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer ${
                selectedLangId === l.id
                  ? 'bg-slate-900 dark:bg-sky-600 text-white'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {l.name} ({l.nativeName})
            </button>
          ))}
        </div>
      </div>

      {/* Dictionary Cards */}
      {filteredWords.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 text-sm text-slate-500 dark:text-slate-400">
          Tanlangan filtr bo‘yicha so‘z topilmadi. Boshqa daraja yoki tilni tanlab ko‘ring.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredWords.map((item) => {
            const langMeta = DICTIONARY_LANGUAGES.find((l) => l.id === item.langId);
            return (
              <article
                key={item.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>
                      {langMeta?.name} · {item.level} · {item.topic}
                    </span>
                    <button
                      type="button"
                      onClick={() => speakWord(item.word, item.langId)}
                      title="Ovozli tinglash"
                      className="p-1.5 rounded-md text-slate-500 hover:text-sky-600 dark:hover:text-sky-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
                      {item.word}
                    </h3>
                    <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                      [{item.transcription}]
                    </div>
                  </div>

                  <div className="text-xs sm:text-[13px] space-y-1 pt-1">
                    <div>
                      <span className="font-semibold text-slate-700 dark:text-slate-200">O‘zbekcha: </span>
                      <span className="text-slate-600 dark:text-slate-300">{item.uzbekMeaning}</span>
                    </div>
                    <div>
                      <span className="font-semibold text-slate-700 dark:text-slate-200">Ruscha: </span>
                      <span className="text-slate-600 dark:text-slate-300">{item.russianMeaning}</span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 space-y-0.5">
                    <div className="font-medium text-slate-800 dark:text-slate-200">
                      {item.exampleOriginal}
                    </div>
                    <div className="text-slate-500 dark:text-slate-400">{item.exampleUzbek}</div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onAskAi(
                      `"${item.word}" (${langMeta?.name}, ${item.level} daraja) so‘zining grammatik ishlatilishi, sinonimlari va 3 ta qo‘shimcha gap misolini o‘rgating`,
                      `${langMeta?.name} lug‘at va grammatika`
                    )
                  }
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-sky-200 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 hover:bg-sky-100 dark:hover:bg-sky-900/60 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>AI bilan chuqur tahlil</span>
                </button>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
