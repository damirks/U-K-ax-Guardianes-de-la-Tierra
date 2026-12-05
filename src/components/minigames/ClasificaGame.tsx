import React, { useEffect, useRef, useState, useCallback } from 'react';
import { LevelConfig, VocabWord } from '../../types';
import { CL_POOL, CL_BINS, WasteItem } from '../../data/levels';
import { soundService } from '../../services/sound';

interface ClasificaGameProps {
  level: LevelConfig;
  onSuccess: (unlockedWords: VocabWord[]) => void;
  onFailure: (message: string) => void;
  onUpdateStats: (lives: number, goalCount: number, goalTarget: number, timeLeft: number) => void;
  reviveSignal?: number;
}

interface FallingItem {
  id: number;
  item: WasteItem;
  x: number;
  y: number;
  speed: number;
}

const WIN_TARGET = 10;
const MAX_LIVES = 3;
const MAX_MISTAKES = 5;
const TIME_LIMIT = 100;

export const ClasificaGame: React.FC<ClasificaGameProps> = ({
  onSuccess,
  onFailure,
  onUpdateStats,
  reviveSignal = 0,
}) => {
  const fieldRef = useRef<HTMLDivElement>(null);
  const [items, setItems] = useState<FallingItem[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [classified, setClassified] = useState(0);
  const [lives, setLives] = useState(MAX_LIVES);
  const [timeLeft, setTimeLeft] = useState(TIME_LIMIT);
  const [bgFailed, setBgFailed] = useState(false);
  const [tipMessage, setTipMessage] = useState<{ text: string; type: 'info' | 'ok' | 'bad' }>({
    text: 'Toca un residuo que cae y luego el contenedor correcto.',
    type: 'info',
  });

  const isRunningRef = useRef(true);
  const timeLeftRef = useRef(TIME_LIMIT);
  const nextIdRef = useRef(1);
  const itemsRef = useRef<FallingItem[]>([]);
  const selectedIdRef = useRef<number | null>(null);
  selectedIdRef.current = selectedId;
  const classifiedRef = useRef(0);
  const mistakesRef = useRef(0);
  const livesRef = useRef(MAX_LIVES);
  const unlockedWordsRef = useRef<VocabWord[]>([]);

  const onSuccessRef = useRef(onSuccess);
  onSuccessRef.current = onSuccess;
  const onFailureRef = useRef(onFailure);
  onFailureRef.current = onFailure;

  // Sync to HUD
  useEffect(() => {
    onUpdateStats(lives, classified, WIN_TARGET, timeLeft);
  }, [lives, classified, timeLeft, onUpdateStats]);

  // Countdown timer (kept alive for +30s revival)
  useEffect(() => {
    const timer = setInterval(() => {
      if (!isRunningRef.current) return;
      const next = Math.max(0, timeLeftRef.current - 1);
      timeLeftRef.current = next;
      setTimeLeft(next);
      if (next <= 0) {
        isRunningRef.current = false;
        soundService.playLifeLoss();
        onFailureRef.current('Se acabó el tiempo escolar. ¡Vuelve a intentarlo!');
      }
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Revive with +30s extra time & full hearts while keeping classified count
  useEffect(() => {
    if (reviveSignal <= 0) return;
    isRunningRef.current = true;
    mistakesRef.current = 0;
    livesRef.current = MAX_LIVES;
    setLives(MAX_LIVES);
    const boosted = Math.max(0, timeLeftRef.current) + 30;
    timeLeftRef.current = boosted;
    setTimeLeft(boosted);
    setTipMessage({
      text: '⏱️ ¡+30s extra y vidas restauradas! Continúa clasificando.',
      type: 'ok',
    });
  }, [reviveSignal]);

  const createFallingItem = useCallback((existing: FallingItem[] = []): FallingItem | null => {
    if (!fieldRef.current) return null;
    const poolItem = CL_POOL[Math.floor(Math.random() * CL_POOL.length)];
    const width = fieldRef.current.clientWidth || 320;
    const cardEstW = Math.min(185, Math.max(135, width * 0.42));
    const maxX = Math.max(12, width - cardEstW - 12);

    // Pick a horizontal position spaced away from other items near the top so cards don't overlap
    let bestX = 12 + Math.random() * maxX;
    let bestClearance = -1;
    for (let attempt = 0; attempt < 6; attempt++) {
      const candidate = 12 + Math.random() * maxX;
      let minDist = Infinity;
      for (const other of existing) {
        if (other.y < 95) {
          const d = Math.abs(other.x - candidate);
          if (d < minDist) minDist = d;
        }
      }
      if (minDist >= cardEstW + 8) {
        bestX = candidate;
        break;
      }
      if (minDist > bestClearance) {
        bestClearance = minDist;
        bestX = candidate;
      }
    }

    return {
      id: nextIdRef.current++,
      item: poolItem,
      x: bestX,
      y: -36,
      speed: 20 + Math.min(classifiedRef.current, 10) * 2.2,
    };
  }, []);

  // Initial spawn
  useEffect(() => {
    const first = createFallingItem();
    if (first) {
      itemsRef.current = [first];
      setItems([first]);
    }
  }, [createFallingItem]);

  // Animation loop without nested setState side-effects
  useEffect(() => {
    const interval = setInterval(() => {
      if (!isRunningRef.current || !fieldRef.current) return;
      const height = fieldRef.current.clientHeight || 260;

      const nextList: FallingItem[] = [];
      let fellItemName: string | null = null;
      let clearedSelection = false;

      for (const it of itemsRef.current) {
        const nextY = it.y + it.speed * 0.05;
        if (nextY > height - 46) {
          if (selectedIdRef.current === it.id) clearedSelection = true;
          fellItemName = it.item.name;
        } else {
          nextList.push({ ...it, y: nextY });
        }
      }

      if (nextList.length < 3 && (nextList.length === 0 || Math.random() < 0.05)) {
        const spawned = createFallingItem(nextList);
        if (spawned) nextList.push(spawned);
      }

      itemsRef.current = nextList;
      setItems(nextList);

      if (clearedSelection) setSelectedId(null);
      if (fellItemName) {
        setTipMessage({
          text: `Se cayó sin clasificar: ${fellItemName}. ¡Sé más veloz!`,
          type: 'bad',
        });
      }
    }, 50);

    return () => clearInterval(interval);
  }, [createFallingItem]);

  // Keep falling cards safely inside the courtyard when rotating mobile/tablet mid-game
  useEffect(() => {
    const clampItemsToViewport = () => {
      const el = fieldRef.current;
      if (!el || itemsRef.current.length === 0) return;
      const width = el.clientWidth || 320;
      const height = el.clientHeight || 220;
      const cardEstW = Math.min(185, Math.max(135, width * 0.42));
      const maxX = Math.max(8, width - cardEstW - 8);
      const maxY = Math.max(20, height - 42);
      const clamped = itemsRef.current.map((it) => ({
        ...it,
        x: Math.max(8, Math.min(maxX, it.x)),
        y: Math.min(maxY, it.y),
      }));
      itemsRef.current = clamped;
      setItems(clamped);
    };

    window.addEventListener('resize', clampItemsToViewport);
    window.addEventListener('orientationchange', clampItemsToViewport);
    return () => {
      window.removeEventListener('resize', clampItemsToViewport);
      window.removeEventListener('orientationchange', clampItemsToViewport);
    };
  }, []);

  const handleSelectItem = (it: FallingItem) => {
    if (!isRunningRef.current) return;
    soundService.playClick();
    setSelectedId(it.id);
    setTipMessage({
      text: `Seleccionaste: ${it.item.name}. Toca el contenedor correcto.`,
      type: 'info',
    });
  };

  const handleSelectBin = (binKey: string) => {
    if (!isRunningRef.current) return;

    if (!selectedId) {
      soundService.playError();
      setTipMessage({
        text: 'Primero toca un residuo que esté cayendo para seleccionarlo.',
        type: 'bad',
      });
      return;
    }

    const currentItem = itemsRef.current.find((x) => x.id === selectedId);
    if (!currentItem) return;

    const remaining = itemsRef.current.filter((x) => x.id !== selectedId);
    itemsRef.current = remaining;
    setItems(remaining);
    setSelectedId(null);

    const isCorrect = currentItem.item.binKey === binKey;
    const correctBinInfo = CL_BINS[currentItem.item.binKey];

    if (isCorrect) {
      soundService.playSuccess();
      if (
        currentItem.item.word &&
        !unlockedWordsRef.current.find((x) => x.maya === currentItem.item.word!.maya)
      ) {
        unlockedWordsRef.current = [...unlockedWordsRef.current, currentItem.item.word];
      }

      const updated = classifiedRef.current + 1;
      classifiedRef.current = updated;
      setClassified(updated);

      setTipMessage({
        text: `✔ ¡Correcto! ${currentItem.item.name} va en ${correctBinInfo.name}.`,
        type: 'ok',
      });

      if (updated >= WIN_TARGET) {
        isRunningRef.current = false;
        soundService.playFanfare();
        onSuccessRef.current(unlockedWordsRef.current);
      }
    } else {
      soundService.playError();
      const chosenBinInfo = CL_BINS[binKey];
      const nextMistakes = mistakesRef.current + 1;
      if (nextMistakes >= MAX_MISTAKES) {
        mistakesRef.current = 0;
        soundService.playLifeLoss();
        const nextLives = livesRef.current - 1;
        livesRef.current = nextLives;
        setLives(nextLives);
        if (nextLives <= 0) {
          isRunningRef.current = false;
          onFailureRef.current('Te quedaste sin vidas escolares. Repasa los contenedores y vuelve a intentarlo.');
          return;
        }
      } else {
        mistakesRef.current = nextMistakes;
      }

      setTipMessage({
        text: `✘ Incorrecto: ${currentItem.item.name} no va en ${chosenBinInfo.name}. ${correctBinInfo.desc}`,
        type: 'bad',
      });
    }
  };

  return (
    <div className="w-full max-w-4xl flex flex-col items-center gap-2.5">
      {/* School yard falling field */}
      <div
        ref={fieldRef}
        className="landscape-playfield-compact relative w-full h-[38dvh] min-h-[220px] max-h-[340px] rounded-2xl overflow-hidden border-3 sm:border-4 border-amber-400 bg-gradient-to-b from-sky-500 via-emerald-700 to-emerald-950 shadow-2xl select-none"
      >
        {/* Custom 16-bit Mayan eco-schoolyard pixel-art backdrop */}
        {!bgFailed ? (
          <img
            src="./assets/scenes/schoolyard_mayan_scene.jpg"
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setBgFailed(true)}
            className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-b from-sky-400 via-emerald-300 to-emerald-800 pointer-events-none" />
        )}

        {/* Subtle contrast scrim so falling waste cards stay sharp and legible */}
        <div
          className="absolute inset-0 bg-gradient-to-b from-slate-950/25 via-slate-950/10 to-slate-950/40 pointer-events-none"
          aria-hidden="true"
        />

        {/* Gentle ambient courtyard butterflies */}
        <span
          className="anim-butterfly-1 absolute top-[14%] left-[9%] text-base sm:text-lg opacity-80 pointer-events-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)]"
          aria-hidden="true"
        >
          🦋
        </span>
        <span
          className="anim-butterfly-2 absolute top-[20%] right-[11%] text-sm sm:text-base opacity-75 pointer-events-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)]"
          style={{ animationDelay: '1.2s' }}
          aria-hidden="true"
        >
          🦋
        </span>

        {/* Soft bottom cobblestone drop-zone guide line */}
        <div
          className="absolute bottom-0 inset-x-0 h-3 bg-gradient-to-t from-amber-500/35 to-transparent pointer-events-none z-10"
          aria-hidden="true"
        />

        {items.map((it) => {
          const isSelected = selectedId === it.id;
          return (
            <button
              key={it.id}
              type="button"
              onClick={() => handleSelectItem(it)}
              className={`absolute z-20 px-2.5 py-1.5 rounded-xl font-heading flex items-center gap-2 border-2 transition-colors cursor-pointer shadow-xl text-left ${
                isSelected
                  ? 'bg-amber-400 border-amber-600 text-slate-950 ring-4 ring-amber-300'
                  : 'bg-slate-900/95 border-amber-400/80 text-slate-100 hover:border-amber-300'
              }`}
              style={{ transform: `translate(${it.x}px, ${it.y}px)` }}
            >
              <span className="text-xl sm:text-2xl">{it.item.icon}</span>
              <div className="flex flex-col leading-tight">
                <span
                  className={`font-pixel text-[9px] sm:text-[11px] font-bold tracking-wide ${
                    isSelected ? 'text-amber-950' : 'text-amber-300'
                  }`}
                >
                  {it.item.mayaName}
                </span>
                <span
                  className={`text-[9px] sm:text-[10px] font-semibold whitespace-nowrap ${
                    isSelected ? 'text-slate-900' : 'text-slate-300'
                  }`}
                >
                  {it.item.name}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* 3 Classification Bins */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3 w-full">
        {Object.entries(CL_BINS).map(([key, bin]) => (
          <button
            key={key}
            type="button"
            onClick={() => handleSelectBin(key)}
            className={`p-2.5 sm:p-3 rounded-2xl border-2 flex flex-col items-center justify-center gap-1 font-heading font-bold text-white shadow-xl transition-transform hover:scale-[1.02] active:scale-95 cursor-pointer min-h-[68px] ${bin.color} ${bin.border}`}
          >
            <span className="text-xl sm:text-2xl">{bin.icon}</span>
            <span className="text-[11px] sm:text-sm leading-tight text-center">{bin.name}</span>
          </button>
        ))}
      </div>

      {/* Educational Feedback Tip */}
      <div
        className={`w-full max-w-2xl px-3.5 py-2 rounded-xl text-center text-xs sm:text-sm font-semibold border transition-all ${
          tipMessage.type === 'ok'
            ? 'bg-emerald-950/85 border-emerald-400 text-emerald-200'
            : tipMessage.type === 'bad'
            ? 'bg-red-950/85 border-red-400 text-red-200'
            : 'bg-slate-900/80 border-amber-400/50 text-amber-200'
        }`}
      >
        {tipMessage.text}
      </div>
    </div>
  );
};
