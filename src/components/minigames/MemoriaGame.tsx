import React, { useEffect, useState, useRef } from 'react';
import { LevelConfig, VocabWord } from '../../types';
import { soundService } from '../../services/sound';

interface MemoriaGameProps {
  level: LevelConfig;
  onSuccess: (unlockedWords: VocabWord[]) => void;
  onFailure: (message: string) => void;
  onUpdateStats: (lives: number, goalCount: number, goalTarget: number, timeLeft: number) => void;
  reviveSignal?: number;
}

interface MemoryCardItem {
  id: number;
  pairId: number;
  kind: 'maya' | 'es' | 'center';
  label: string;
  emoji: string;
  word?: VocabWord;
  isFlipped: boolean;
  isMatched: boolean;
}

const PAIRS_TARGET = 12; // 24 pair cards + 1 center ceremonial Mayan seal = exact 5x5 (25 tiles)
const TIME_LIMIT = 120;

export const MemoriaGame: React.FC<MemoriaGameProps> = ({
  level,
  onSuccess,
  onFailure,
  onUpdateStats,
  reviveSignal = 0,
}) => {
  const [cards, setCards] = useState<MemoryCardItem[]>([]);
  const [openCards, setOpenCards] = useState<MemoryCardItem[]>([]);
  const [matches, setMatches] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TIME_LIMIT);
  const [isBusy, setIsBusy] = useState(false);

  const isRunningRef = useRef(true);
  const timeLeftRef = useRef(TIME_LIMIT);
  const matchesRef = useRef(0);
  const unlockedWordsRef = useRef<VocabWord[]>([]);
  const flipTimeoutRef = useRef<number | null>(null);
  const onSuccessRef = useRef(onSuccess);
  onSuccessRef.current = onSuccess;
  const onFailureRef = useRef(onFailure);
  onFailureRef.current = onFailure;

  // Sync to HUD
  useEffect(() => {
    onUpdateStats(3, matches, PAIRS_TARGET, timeLeft);
  }, [matches, timeLeft, onUpdateStats]);

  // Timer countdown (kept alive for +30s revival; pure state updates)
  useEffect(() => {
    const timer = setInterval(() => {
      if (!isRunningRef.current) return;
      const next = Math.max(0, timeLeftRef.current - 1);
      timeLeftRef.current = next;
      setTimeLeft(next);
      if (next <= 0) {
        isRunningRef.current = false;
        soundService.playLifeLoss();
        onFailureRef.current('Se acabó el tiempo. ¡Vuelve a intentarlo!');
      }
    }, 1000);
    return () => {
      clearInterval(timer);
      if (flipTimeoutRef.current) window.clearTimeout(flipTimeoutRef.current);
    };
  }, []);

  // Revive with +30s extra time keeping matched cards
  useEffect(() => {
    if (reviveSignal <= 0) return;
    if (flipTimeoutRef.current) {
      window.clearTimeout(flipTimeoutRef.current);
      flipTimeoutRef.current = null;
    }
    isRunningRef.current = true;
    setIsBusy(false);
    setOpenCards([]);
    setCards((prev) =>
      prev.map((c) =>
        c.kind === 'center' || c.isMatched ? c : { ...c, isFlipped: false }
      )
    );
    const boosted = Math.max(0, timeLeftRef.current) + 30;
    timeLeftRef.current = boosted;
    setTimeLeft(boosted);
  }, [reviveSignal]);

  // Setup 5x5 cards on mount (12 pairs = 24 cards + 1 central Mayan seal at index 12)
  useEffect(() => {
    const chosen = [...level.vocab].sort(() => Math.random() - 0.5).slice(0, PAIRS_TARGET);
    let pairCards: MemoryCardItem[] = [];
    let idx = 0;

    chosen.forEach((w, pairId) => {
      pairCards.push({
        id: idx++,
        pairId,
        kind: 'maya',
        label: w.maya,
        emoji: w.img || '🌿',
        word: w,
        isFlipped: false,
        isMatched: false,
      });
      pairCards.push({
        id: idx++,
        pairId,
        kind: 'es',
        label: w.es,
        emoji: w.img || '🌿',
        word: w,
        isFlipped: false,
        isMatched: false,
      });
    });

    pairCards = pairCards.sort(() => Math.random() - 0.5);

    const centerSeal: MemoryCardItem = {
      id: 999,
      pairId: -1,
      kind: 'center',
      label: "U K'áax",
      emoji: '🏛️',
      isFlipped: true,
      isMatched: true,
    };

    // Insert center seal right at position 12 (row 3, col 3 of 5x5)
    const fullBoard = [
      ...pairCards.slice(0, 12),
      centerSeal,
      ...pairCards.slice(12),
    ];

    setCards(fullBoard);
  }, [level.vocab]);

  const handleCardClick = (card: MemoryCardItem) => {
    if (
      isBusy ||
      !isRunningRef.current ||
      card.kind === 'center' ||
      card.isFlipped ||
      card.isMatched
    ) {
      return;
    }

    soundService.playClick();
    const updatedCards = cards.map((c) => (c.id === card.id ? { ...c, isFlipped: true } : c));
    setCards(updatedCards);

    const nextOpen = [...openCards, card];
    setOpenCards(nextOpen);

    if (nextOpen.length === 2) {
      setIsBusy(true);
      const [c1, c2] = nextOpen;
      const isMatch = c1.pairId === c2.pairId && c1.kind !== c2.kind;

      flipTimeoutRef.current = window.setTimeout(() => {
        if (!isRunningRef.current) return;

        if (isMatch) {
          soundService.playSuccess();
          setCards((prev) =>
            prev.map((c) => (c.pairId === c1.pairId ? { ...c, isMatched: true } : c))
          );

          if (c1.word && !unlockedWordsRef.current.find((x) => x.maya === c1.word!.maya)) {
            unlockedWordsRef.current = [...unlockedWordsRef.current, c1.word];
          }

          const nextM = matchesRef.current + 1;
          matchesRef.current = nextM;
          setMatches(nextM);

          if (nextM >= PAIRS_TARGET) {
            isRunningRef.current = false;
            soundService.playFanfare();
            onSuccessRef.current(unlockedWordsRef.current);
          }
        } else {
          soundService.playError();
          setCards((prev) =>
            prev.map((c) =>
              c.id === c1.id || c.id === c2.id ? { ...c, isFlipped: false } : c
            )
          );
        }

        setOpenCards([]);
        setIsBusy(false);
      }, 620);
    }
  };

  return (
    <div className="w-full max-w-2xl flex flex-col items-center gap-2">
      <p className="font-heading font-bold text-xs sm:text-sm text-purple-200 text-center">
        Tablero 5×5 · Encuentra los 12 pares de palabras maya y su significado.
      </p>

      {/* 5x5 Memory Grid sized cleanly for Mobile, Tablet & PC */}
      <div className="landscape-memory-grid grid grid-cols-5 gap-1 sm:gap-2 w-full max-w-[min(94vw,380px)] sm:max-w-[min(56dvh,450px)] aspect-square p-1.5 sm:p-2.5 rounded-2xl bg-slate-900/90 border-3 sm:border-4 border-purple-400/80 shadow-2xl">
        {cards.map((c) => {
          if (c.kind === 'center') {
            return (
              <div
                key={c.id}
                className="w-full h-full rounded-lg sm:rounded-xl bg-gradient-to-br from-amber-500 via-yellow-500 to-amber-700 border-2 border-yellow-200 flex flex-col items-center justify-center text-center shadow-[0_0_16px_rgba(251,191,36,0.55)] p-0.5 sm:p-1 select-none"
                title="Sello Sagrado del Mayab"
              >
                <span className="text-sm sm:text-xl leading-none">{c.emoji}</span>
                <span className="font-pixel text-[6px] sm:text-[8px] text-amber-950 font-black mt-0.5 leading-tight">
                  MAYAB
                </span>
              </div>
            );
          }

          return (
            <button
              key={c.id}
              type="button"
              disabled={c.isMatched || isBusy}
              onClick={() => handleCardClick(c)}
              className="card-perspective w-full h-full cursor-pointer focus:outline-none"
            >
              <div
                className={`relative w-full h-full card-inner rounded-lg sm:rounded-xl shadow-md ${
                  c.isFlipped || c.isMatched ? 'card-flipped' : ''
                }`}
              >
                <div className="absolute inset-0 card-front rounded-lg sm:rounded-xl bg-gradient-to-br from-emerald-800 via-green-700 to-emerald-950 border-2 border-amber-400 flex items-center justify-center text-amber-300 font-pixel text-xs sm:text-lg shadow-inner">
                  🌿
                </div>

                <div
                  className={`absolute inset-0 card-back rounded-lg sm:rounded-xl p-0.5 sm:p-1 flex flex-col items-center justify-center text-center font-heading font-bold border-2 overflow-hidden ${
                    c.isMatched
                      ? 'bg-emerald-300 text-emerald-950 border-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.5)]'
                      : c.kind === 'maya'
                      ? 'bg-amber-100 text-stone-900 border-amber-500'
                      : 'bg-sky-100 text-slate-900 border-sky-500'
                  }`}
                >
                  <span className="text-xs sm:text-sm leading-none mb-0.5">{c.emoji}</span>
                  <span className="text-[8.5px] sm:text-[10.5px] line-clamp-2 leading-tight break-words w-full">
                    {c.label}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
