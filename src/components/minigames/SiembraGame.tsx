import React, { useEffect, useRef, useState } from 'react';
import { LevelConfig, VocabWord } from '../../types';
import { soundService } from '../../services/sound';

interface SiembraGameProps {
  level: LevelConfig;
  onSuccess: (unlockedWords: VocabWord[]) => void;
  onFailure: (message: string) => void;
  onUpdateStats: (lives: number, goalCount: number, goalTarget: number, timeLeft: number) => void;
  reviveSignal?: number;
}

type TileKind = 'empty' | 'seed' | 'golden' | 'pest' | 'tree';

interface CellState {
  id: number;
  kind: TileKind;
  isGoldenTree?: boolean;
}

interface Mission {
  title: string;
  goal: number;
  durationMs: number;
  gapMs: number;
  maxActive: number;
  pestChance: number;
  goldenChance: number;
}

const MISSIONS: Mission[] = [
  {
    title: 'Oleada 1 · Semillas rápidas (⭐)',
    goal: 4,
    durationMs: 1850,
    gapMs: 1150,
    maxActive: 2,
    pestChance: 0,
    goldenChance: 0.15,
  },
  {
    title: 'Oleada 2 · ¡Evita las plagas 🐛!',
    goal: 5,
    durationMs: 1500,
    gapMs: 920,
    maxActive: 3,
    pestChance: 0.28,
    goldenChance: 0.18,
  },
  {
    title: 'Oleada 3 · Gran reforestación del Mayab',
    goal: 6,
    durationMs: 1220,
    gapMs: 740,
    maxActive: 3,
    pestChance: 0.34,
    goldenChance: 0.22,
  },
];

const TOTAL_TREES_TARGET = MISSIONS.reduce((acc, m) => acc + m.goal, 0); // 15
const MAX_LIVES = 3;
const ROWS = 3;
const COLS = 5;
const TIME_LIMIT = 75; // 1 minuto 15 segundos

export const SiembraGame: React.FC<SiembraGameProps> = ({
  level,
  onSuccess,
  onFailure,
  onUpdateStats,
  reviveSignal = 0,
}) => {
  const [missionIndex, setMissionIndex] = useState(0);
  const [missionProgress, setMissionProgress] = useState(0);
  const [totalTrees, setTotalTrees] = useState(0);
  const [lives, setLives] = useState(MAX_LIVES);
  const [streak, setStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TIME_LIMIT);
  const [cells, setCells] = useState<CellState[]>(() =>
    Array.from({ length: ROWS * COLS }, (_, i) => ({
      id: i,
      kind: 'empty',
    }))
  );
  const [tipMessage, setTipMessage] = useState<{ text: string; type: 'info' | 'ok' | 'bad' }>({
    text: 'Toca ⭐ para sembrar che\' (árbol) y 🌟 (Ceiba x2). ¡No toques las plagas 🐛!',
    type: 'info',
  });

  const isRunningRef = useRef(true);
  const timeLeftRef = useRef(TIME_LIMIT);
  const cellsRef = useRef(cells);
  cellsRef.current = cells;
  const livesRef = useRef(MAX_LIVES);
  const missionProgRef = useRef(0);
  const totalTreesRef = useRef(0);
  const cellTimersRef = useRef<Set<number>>(new Set());
  const onSuccessRef = useRef(onSuccess);
  onSuccessRef.current = onSuccess;
  const onFailureRef = useRef(onFailure);
  onFailureRef.current = onFailure;

  const clearCellTimers = () => {
    cellTimersRef.current.forEach((id) => window.clearTimeout(id));
    cellTimersRef.current.clear();
  };

  // Sync to HUD
  useEffect(() => {
    onUpdateStats(lives, totalTrees, TOTAL_TREES_TARGET, timeLeft);
  }, [lives, totalTrees, timeLeft, onUpdateStats]);

  // Timer countdown (75s, kept alive for +30s revival)
  useEffect(() => {
    const timer = setInterval(() => {
      if (!isRunningRef.current) return;
      const next = Math.max(0, timeLeftRef.current - 1);
      timeLeftRef.current = next;
      setTimeLeft(next);
      if (next <= 0) {
        isRunningRef.current = false;
        clearCellTimers();
        soundService.playLifeLoss();
        onFailureRef.current('Se acabó el tiempo de siembra en la milpa. ¡Vuelve a intentarlo!');
      }
    }, 1000);
    return () => {
      clearInterval(timer);
      clearCellTimers();
    };
  }, []);

  // Revive with +30s extra time & full hearts while keeping planted trees
  useEffect(() => {
    if (reviveSignal <= 0) return;
    isRunningRef.current = true;
    livesRef.current = MAX_LIVES;
    setLives(MAX_LIVES);
    const cleared = cellsRef.current.map((c) =>
      c.kind === 'tree' ? c : { id: c.id, kind: 'empty' as TileKind }
    );
    cellsRef.current = cleared;
    setCells(cleared);
    const boosted = Math.max(0, timeLeftRef.current) + 30;
    timeLeftRef.current = boosted;
    setTimeLeft(boosted);
    setTipMessage({
      text: '⏱️ ¡+30s extra y vidas restauradas! Termina de reforestar la milpa.',
      type: 'ok',
    });
  }, [reviveSignal]);

  // Spawning seeds, golden ceibas, and pest traps
  useEffect(() => {
    clearCellTimers();
    const currentMission = MISSIONS[missionIndex];

    const spawnTile = () => {
      if (!isRunningRef.current) return;
      const activeCount = cellsRef.current.filter(
        (c) => c.kind === 'seed' || c.kind === 'golden' || c.kind === 'pest'
      ).length;
      if (activeCount >= currentMission.maxActive) return;

      const freeCells = cellsRef.current.filter((c) => c.kind === 'empty');
      if (freeCells.length === 0) return;

      const chosen = freeCells[Math.floor(Math.random() * freeCells.length)];
      const roll = Math.random();

      let nextKind: TileKind = 'seed';
      if (roll < currentMission.pestChance) {
        nextKind = 'pest';
      } else if (roll < currentMission.pestChance + currentMission.goldenChance) {
        nextKind = 'golden';
      }

      setCells((prev) =>
        prev.map((c) => (c.id === chosen.id ? { ...c, kind: nextKind } : c))
      );

      const ttl = nextKind === 'golden' ? Math.max(920, currentMission.durationMs - 220) : currentMission.durationMs;

      const timerId = window.setTimeout(() => {
        cellTimersRef.current.delete(timerId);
        if (!isRunningRef.current) return;
        setCells((prev) =>
          prev.map((c) => (c.id === chosen.id && c.kind === nextKind ? { ...c, kind: 'empty' } : c))
        );
      }, ttl);

      cellTimersRef.current.add(timerId);
    };

    const interval = setInterval(spawnTile, currentMission.gapMs);
    spawnTile();

    return () => {
      clearInterval(interval);
      clearCellTimers();
    };
  }, [missionIndex, reviveSignal]);

  const handleCellTap = (cell: CellState) => {
    if (!isRunningRef.current) return;

    if (cell.kind === 'pest') {
      soundService.playLifeLoss();
      setStreak(0);
      setCells((prev) => prev.map((c) => (c.id === cell.id ? { ...c, kind: 'empty' } : c)));
      const nextLives = Math.max(0, livesRef.current - 1);
      livesRef.current = nextLives;
      setLives(nextLives);
      setTipMessage({
        text: '🐛 ¡Tocaste una plaga de la milpa! Pierdes 1 ❤️.',
        type: 'bad',
      });

      if (nextLives <= 0) {
        isRunningRef.current = false;
        clearCellTimers();
        onFailureRef.current('Las plagas dañaron tus brotes y te quedaste sin vidas.');
      }
      return;
    }

    if (cell.kind !== 'seed' && cell.kind !== 'golden') {
      soundService.playClick();
      setStreak(0);
      setTipMessage({
        text:
          cell.kind === 'tree'
            ? 'Ahí ya florece un árbol sagrado (che\'). ¡Busca las ⭐!'
            : 'Tierra en descanso. Espera la ⭐ o la Ceiba 🌟.',
        type: 'bad',
      });
      return;
    }

    const isGolden = cell.kind === 'golden';
    const currentMission = MISSIONS[missionIndex];
    const gained = isGolden ? 2 : 1;

    if (isGolden) {
      soundService.playSuccess();
    } else {
      soundService.playPickup();
    }

    setCells((prev) =>
      prev.map((c) =>
        c.id === cell.id ? { ...c, kind: 'tree', isGoldenTree: isGolden } : c
      )
    );

    const nextStreak = streak + 1;
    setStreak(nextStreak);

    const remainingInMission = Math.max(0, currentMission.goal - missionProgRef.current);
    const effectiveMissionAdd = Math.min(gained, remainingInMission);
    const nextMissionProg = missionProgRef.current + effectiveMissionAdd;
    const nextTotalTrees = Math.min(TOTAL_TREES_TARGET, totalTreesRef.current + effectiveMissionAdd);

    missionProgRef.current = nextMissionProg;
    totalTreesRef.current = nextTotalTrees;
    setMissionProgress(nextMissionProg);
    setTotalTrees(nextTotalTrees);

    setTipMessage({
      text: isGolden
        ? '🌟 ¡Ceiba sagrada (Ya\'ax che\') sembrada! Cuenta doble (+2 🌳).'
        : nextStreak >= 3
        ? `🔥 ¡Racha x${nextStreak}! Che' (árbol) brotando en Lu'um.`
        : '🌳 ¡Árbol plantado! La tierra fértil (Lu\'um) revive.',
      type: 'ok',
    });

    if (nextMissionProg >= currentMission.goal) {
      const nextMission = missionIndex + 1;
      if (nextMission >= MISSIONS.length) {
        isRunningRef.current = false;
        clearCellTimers();
        soundService.playFanfare();
        onSuccessRef.current(level.vocab);
      } else {
        soundService.playSuccess();
        clearCellTimers();
        missionProgRef.current = 0;
        setMissionIndex(nextMission);
        setMissionProgress(0);
        setCells((prev) => prev.map((c) => ({ id: c.id, kind: 'empty' })));
        setTipMessage({
          text: `🎉 ¡Oleada superada! ${MISSIONS[nextMission].title}`,
          type: 'ok',
        });
      }
    }
  };

  const currentMission = MISSIONS[missionIndex];
  const missionPct = Math.min(100, Math.round((missionProgress / currentMission.goal) * 100));

  return (
    <div className="w-full max-w-4xl flex flex-col items-center gap-2.5 select-none">
      {/* Sky & Animated Milpa Landscape View */}
      <div className="relative w-full rounded-2xl sm:rounded-3xl overflow-hidden border-3 sm:border-4 border-amber-400 shadow-2xl flex flex-col bg-emerald-950">
        {/* Vibrant Animated Sky with Sun, Clouds & Butterflies */}
        <div className="relative h-14 sm:h-16 shrink-0 bg-gradient-to-b from-sky-400 via-sky-300 to-emerald-200 overflow-hidden flex items-center justify-between px-4 sm:px-6 border-b-2 border-lime-500/60">
          <div className="flex items-center gap-2">
            <span className="text-2xl sm:text-3xl anim-sun rounded-full">☀️</span>
            <span className="font-pixel text-[8px] sm:text-[10px] text-amber-900 bg-amber-200/80 px-2 py-0.5 rounded-lg border border-amber-500/60 shadow-sm">
              K&apos;iin · Sol
            </span>
          </div>

          <span className="anim-butterfly-1 text-lg sm:text-xl drop-shadow">🦋</span>

          <div className="flex items-center gap-3 sm:gap-5">
            <span className="text-xl sm:text-2xl opacity-90 anim-cloud-1">☁️</span>
            <span className="text-lg sm:text-xl opacity-80 anim-cloud-2 hidden sm:inline">☁️</span>
            {streak >= 2 && (
              <span className="px-2 py-0.5 rounded-lg bg-amber-500 text-slate-950 font-pixel text-[8px] sm:text-[9px] shadow animate-pulse">
                Racha x{streak}
              </span>
            )}
          </div>
        </div>

        {/* Farmland Milpa Field */}
        <div className="relative bg-gradient-to-b from-lime-600 via-green-700 to-emerald-950 py-3.5 px-3 sm:py-4 sm:px-6 flex flex-col items-center justify-center gap-2.5">
          {/* Scenic countryside details */}
          <div className="hidden md:flex flex-col items-center gap-1 absolute top-4 left-5 opacity-90 pointer-events-none">
            <span className="text-2xl animate-float">🌽</span>
            <span className="text-[10px] font-bold text-amber-200 bg-black/40 px-1.5 rounded">Ixi&apos;im</span>
          </div>
          <div className="hidden md:flex flex-col items-center gap-1 absolute bottom-4 left-6 opacity-90 pointer-events-none">
            <span className="text-2xl">🐄</span>
          </div>
          <div className="hidden md:flex flex-col items-center gap-1 absolute top-4 right-5 opacity-90 pointer-events-none">
            <span className="text-2xl animate-float" style={{ animationDelay: '0.8s' }}>🌻</span>
            <span className="text-[10px] font-bold text-amber-200 bg-black/40 px-1.5 rounded">Nikte&apos;</span>
          </div>
          <div className="hidden md:flex flex-col items-center gap-1 absolute bottom-4 right-6 opacity-90 pointer-events-none">
            <span className="text-2xl">🐑</span>
          </div>

          {/* Carved Wooden Furrow Bed */}
          <div className="landscape-siembra-bed relative w-full max-w-[330px] sm:max-w-[385px] p-2.5 sm:p-3 rounded-2xl bg-gradient-to-b from-[#4a2810] to-[#2e1808] border-3 sm:border-4 border-amber-700 shadow-[inset_0_3px_12px_rgba(0,0,0,0.65)]">
            <div className="grid grid-cols-5 gap-1.5 sm:gap-2.5">
              {cells.map((c) => {
                const isSeed = c.kind === 'seed';
                const isGolden = c.kind === 'golden';
                const isPest = c.kind === 'pest';
                const isTree = c.kind === 'tree';

                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => handleCellTap(c)}
                    className={`aspect-square rounded-xl border-2 flex flex-col items-center justify-center font-bold text-xl sm:text-2xl transition-all cursor-pointer shadow-md touch-manipulation ${
                      isTree
                        ? c.isGoldenTree
                          ? 'bg-gradient-to-b from-emerald-500 to-teal-800 border-amber-300 shadow-[0_0_16px_rgba(251,191,36,0.6)] scale-100'
                          : 'bg-gradient-to-b from-emerald-600 to-emerald-900 border-emerald-400 shadow-emerald-900/50 scale-100'
                        : isGolden
                        ? 'bg-gradient-to-b from-amber-300 via-yellow-400 to-amber-500 border-yellow-100 text-amber-950 scale-105 animate-bounce shadow-[0_0_20px_rgba(253,224,71,0.85)]'
                        : isSeed
                        ? 'bg-gradient-to-b from-amber-200 to-amber-400 border-amber-300 text-amber-950 scale-105 animate-pulse shadow-[0_0_14px_rgba(251,191,36,0.6)]'
                        : isPest
                        ? 'bg-gradient-to-b from-red-800 to-red-950 border-red-400 text-red-100 scale-105 shadow-[0_0_14px_rgba(239,68,68,0.65)] animate-pulse'
                        : 'bg-gradient-to-b from-[#6b3e1b] to-[#512d12] border-[#8c5429] text-amber-950 hover:border-amber-500/80'
                    }`}
                  >
                    {isTree ? (
                      <span>{c.isGoldenTree ? '🌴' : '🌳'}</span>
                    ) : isGolden ? (
                      <span>🌟</span>
                    ) : isSeed ? (
                      <span>⭐</span>
                    ) : isPest ? (
                      <span>🐛</span>
                    ) : (
                      <span className="opacity-35 text-base sm:text-lg">🌱</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Legend */}
          <div className="flex flex-wrap items-center justify-center gap-2 text-[10px] sm:text-[11px] font-semibold text-emerald-100 bg-black/35 px-3 py-1 rounded-xl border border-emerald-400/30">
            <span>⭐ +1 Árbol</span>
            <span className="text-amber-300">·</span>
            <span className="text-amber-200">🌟 Ceiba +2</span>
            <span className="text-amber-300">·</span>
            <span className="text-red-300">🐛 ¡No tocar! (-1 ❤️)</span>
          </div>
        </div>
      </div>

      {/* Mission Status + Progress Bar */}
      <div className="w-full max-w-xl px-3.5 py-2.5 rounded-2xl bg-slate-900/95 border-2 border-amber-400 text-center flex flex-col gap-1.5 shadow-xl">
        <div className="flex items-center justify-between gap-2">
          <h4 className="font-pixel text-[9px] sm:text-xs text-amber-300 text-left">
            {currentMission.title}
          </h4>
          <span className="font-mono text-xs font-bold text-emerald-300 tabular-nums shrink-0">
            {missionProgress}/{currentMission.goal}
          </span>
        </div>

        <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden border border-slate-700">
          <div
            className="h-full bg-gradient-to-r from-emerald-400 via-lime-400 to-amber-400 transition-all duration-300"
            style={{ width: `${missionPct}%` }}
          />
        </div>

        <p
          className={`text-xs font-medium ${
            tipMessage.type === 'ok'
              ? 'text-emerald-300'
              : tipMessage.type === 'bad'
              ? 'text-red-300'
              : 'text-slate-300'
          }`}
        >
          {tipMessage.text}
        </p>
      </div>
    </div>
  );
};
