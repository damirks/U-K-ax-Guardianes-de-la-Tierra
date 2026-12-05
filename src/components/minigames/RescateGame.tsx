import React, { useEffect, useRef, useState, useMemo } from 'react';
import { LevelConfig, VocabWord } from '../../types';
import { soundService } from '../../services/sound';
import { Flame, Sparkles } from 'lucide-react';

interface RescateGameProps {
  level: LevelConfig;
  onSuccess: (unlockedWords: VocabWord[]) => void;
  onFailure: (message: string) => void;
  onUpdateStats: (lives: number, goalCount: number, goalTarget: number, timeLeft: number) => void;
  reviveSignal?: number;
}

interface EndangeredAnimalDef {
  id: string;
  name: string;
  mayaName: string;
  emoji: string;
  xPct: number;
  yPct: number;
  vx: number;
  vy: number;
  agility: number;
  word?: VocabWord;
}

interface AnimalState extends EndangeredAnimalDef {
  isRescued: boolean;
  isFleeing?: boolean;
}

interface PlantedTorch {
  id: string;
  xPct: number;
  yPct: number;
  x: number;
  y: number;
  animalName: string;
  mayaName: string;
  animalEmoji: string;
}

// 9 endangered species well spread out across the jungle, always moving and actively fleeing your flashlight
const SANCTUARY_ANIMALS: EndangeredAnimalDef[] = [
  {
    id: 'baalam',
    name: 'Jaguar',
    mayaName: 'Báalam',
    emoji: '🐆',
    xPct: 0.12,
    yPct: 0.16,
    vx: 0.0038,
    vy: 0.0029,
    agility: 1.25,
    word: { maya: 'báalam', es: 'jaguar', img: '🐆' },
  },
  {
    id: 'kook',
    name: 'Guacamaya roja',
    mayaName: "K'óok'",
    emoji: '🦜',
    xPct: 0.88,
    yPct: 0.16,
    vx: -0.0041,
    vy: 0.0030,
    agility: 1.3,
    word: { maya: "k'óok'", es: 'guacamaya roja', img: '🦜' },
  },
  {
    id: 'maax',
    name: 'Mono araña',
    mayaName: "Ma'ax",
    emoji: '🐒',
    xPct: 0.50,
    yPct: 0.15,
    vx: 0.0042,
    vy: 0.0032,
    agility: 1.35,
    word: { maya: "ma'ax", es: 'mono araña', img: '🐒' },
  },
  {
    id: 'kuuts',
    name: 'Pavo ocelado',
    mayaName: 'Kuuts',
    emoji: '🦃',
    xPct: 0.13,
    yPct: 0.84,
    vx: 0.0032,
    vy: -0.0031,
    agility: 1.1,
    word: { maya: 'kuuts', es: 'pavo de monte', img: '🦃' },
  },
  {
    id: 'aak',
    name: 'Tortuga',
    mayaName: 'Áak',
    emoji: '🐢',
    xPct: 0.87,
    yPct: 0.84,
    vx: -0.0026,
    vy: -0.0024,
    agility: 0.9,
    word: { maya: 'áak', es: 'tortuga', img: '🐢' },
  },
  {
    id: 'keej',
    name: 'Venado cola blanca',
    mayaName: 'Kéej',
    emoji: '🦌',
    xPct: 0.22,
    yPct: 0.48,
    vx: -0.0040,
    vy: 0.0035,
    agility: 1.4,
    word: { maya: 'kéej', es: 'venado', img: '🦌' },
  },
  {
    id: 'tunkuruchu',
    name: 'Tecolote maya',
    mayaName: "Tunkuruchu'",
    emoji: '🦉',
    xPct: 0.78,
    yPct: 0.48,
    vx: -0.0035,
    vy: -0.0033,
    agility: 1.2,
    word: { maya: "tunkuruchu'", es: 'tecolote', img: '🦉' },
  },
  {
    id: 'kaan',
    name: 'Serpiente coralillo',
    mayaName: 'Kaan',
    emoji: '🐍',
    xPct: 0.48,
    yPct: 0.86,
    vx: 0.0037,
    vy: -0.0029,
    agility: 1.15,
    word: { maya: 'kaan', es: 'serpiente', img: '🐍' },
  },
  {
    id: 'tsimin',
    name: 'Tapir',
    mayaName: "Tsíimin k'áax",
    emoji: '🐗',
    xPct: 0.34,
    yPct: 0.72,
    vx: 0.0033,
    vy: 0.0031,
    agility: 1.15,
    word: { maya: "tsíimin k'áax", es: 'tapir', img: '🐗' },
  },
];

const RESCUE_TARGET = SANCTUARY_ANIMALS.length;
const TIME_LIMIT = 75;
const RANGER_SPEED = 5.3;

export const RescateGame: React.FC<RescateGameProps> = ({
  onSuccess,
  onFailure,
  onUpdateStats,
  reviveSignal = 0,
}) => {
  const jungleRef = useRef<HTMLDivElement>(null);
  const [arenaSize, setArenaSize] = useState({ width: 640, height: 320 });
  const [rangerPos, setRangerPos] = useState({ x: 320, y: 165 });
  const [animalStates, setAnimalStates] = useState<AnimalState[]>(() =>
    SANCTUARY_ANIMALS.map((a) => ({ ...a, isRescued: false }))
  );
  const [torchesData, setTorchesData] = useState<
    Array<{ id: string; xPct: number; yPct: number; animalName: string; mayaName: string; animalEmoji: string }>
  >([]);
  const [timeLeft, setTimeLeft] = useState(TIME_LIMIT);
  const [tipMessage, setTipMessage] = useState<{ text: string; type: 'info' | 'ok' | 'bad' }>({
    text: '¡Cuidado! Los 9 animales siempre caminan y escapan cuando los alumbras. ¡Acorrálalos!',
    type: 'info',
  });

  const isRunningRef = useRef(true);
  const timeLeftRef = useRef(TIME_LIMIT);
  const arenaSizeRef = useRef(arenaSize);
  const rangerRef = useRef({ x: 320, y: 165 });
  const animalsRef = useRef<AnimalState[]>(
    SANCTUARY_ANIMALS.map((a) => ({ ...a, isRescued: false }))
  );
  const hasCenteredRef = useRef(false);
  const rescuedIdsRef = useRef<string[]>([]);
  const unlockedWordsRef = useRef<VocabWord[]>([]);
  const targetPosRef = useRef<{ x: number; y: number } | null>(null);
  const keysRef = useRef<{ [key: string]: boolean }>({});
  const touchDirRef = useRef<{ [key: string]: boolean }>({});
  const winTimeoutRef = useRef<number | null>(null);

  const onSuccessRef = useRef(onSuccess);
  onSuccessRef.current = onSuccess;
  const onFailureRef = useRef(onFailure);
  onFailureRef.current = onFailure;

  // Measure arena live via ResizeObserver so animals & ranger scale to any mobile/desktop viewport
  useEffect(() => {
    const el = jungleRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const nextSize = { width: rect.width, height: rect.height };
        arenaSizeRef.current = nextSize;
        setArenaSize(nextSize);
        if (!hasCenteredRef.current) {
          hasCenteredRef.current = true;
          const startPos = { x: rect.width * 0.5, y: rect.height * 0.52 };
          rangerRef.current = startPos;
          setRangerPos(startPos);
        } else {
          const clampedX = Math.max(24, Math.min(rect.width - 24, rangerRef.current.x));
          const clampedY = Math.max(24, Math.min(rect.height - 24, rangerRef.current.y));
          rangerRef.current = { x: clampedX, y: clampedY };
          setRangerPos({ x: clampedX, y: clampedY });
        }
      }
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    const handleOrientation = () => {
      targetPosRef.current = null;
      requestAnimationFrame(updateSize);
    };
    window.addEventListener('orientationchange', handleOrientation);
    return () => {
      ro.disconnect();
      window.removeEventListener('orientationchange', handleOrientation);
    };
  }, []);

  const torches: PlantedTorch[] = useMemo(
    () =>
      torchesData.map((t) => ({
        ...t,
        x: Math.round(t.xPct * arenaSize.width),
        y: Math.round(t.yPct * arenaSize.height),
      })),
    [torchesData, arenaSize]
  );

  const rescuedCount = torchesData.length;

  // Jungle stays dark until all 9 torches are lit
  const ambientDarknessOpacity = useMemo(() => {
    const fraction = rescuedCount / RESCUE_TARGET;
    return Math.max(0.45, 0.96 - fraction * 0.51);
  }, [rescuedCount]);

  useEffect(() => {
    onUpdateStats(3, rescuedCount, RESCUE_TARGET, timeLeft);
  }, [rescuedCount, timeLeft, onUpdateStats]);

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
        onFailureRef.current(
          '¡Los animales escaparon en la noche! Sigue practicando y enciende las 9 antorchas a tiempo.'
        );
      }
    }, 1000);
    return () => {
      clearInterval(timer);
      if (winTimeoutRef.current) window.clearTimeout(winTimeoutRef.current);
    };
  }, []);

  // Revive with +30s extra time keeping already lit torches
  useEffect(() => {
    if (reviveSignal <= 0) return;
    isRunningRef.current = true;
    const boosted = Math.max(0, timeLeftRef.current) + 30;
    timeLeftRef.current = boosted;
    setTimeLeft(boosted);
    setTipMessage({
      text: '⏱️ ¡+30s extra! Sigue iluminando a los animales que faltan.',
      type: 'ok',
    });
  }, [reviveSignal]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (['arrowup', 'w', 'arrowdown', 's', 'arrowleft', 'a', 'arrowright', 'd'].includes(key)) {
        e.preventDefault();
        keysRef.current[key] = true;
        targetPosRef.current = null;
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      keysRef.current[key] = false;
    };

    window.addEventListener('keydown', handleKeyDown, { passive: false });
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // Main game tick loop: ranger movement + autonomous wandering + active evasion + anti-clumping spread
  useEffect(() => {
    const tickInterval = setInterval(() => {
      if (!isRunningRef.current || !jungleRef.current) return;
      const { width: W, height: H } = arenaSizeRef.current;

      // 1. Ranger movement
      let dx = 0;
      let dy = 0;
      if (keysRef.current['arrowright'] || keysRef.current['d'] || touchDirRef.current['right']) dx += 1;
      if (keysRef.current['arrowleft'] || keysRef.current['a'] || touchDirRef.current['left']) dx -= 1;
      if (keysRef.current['arrowdown'] || keysRef.current['s'] || touchDirRef.current['down']) dy += 1;
      if (keysRef.current['arrowup'] || keysRef.current['w'] || touchDirRef.current['up']) dy -= 1;

      if (targetPosRef.current && dx === 0 && dy === 0) {
        const diffX = targetPosRef.current.x - rangerRef.current.x;
        const diffY = targetPosRef.current.y - rangerRef.current.y;
        if (Math.abs(diffX) > RANGER_SPEED) dx = Math.sign(diffX);
        if (Math.abs(diffY) > RANGER_SPEED) dy = Math.sign(diffY);
        if (dx === 0 && dy === 0) targetPosRef.current = null;
      }

      const nextX = Math.max(24, Math.min(W - 24, rangerRef.current.x + dx * RANGER_SPEED));
      const nextY = Math.max(24, Math.min(H - 24, rangerRef.current.y + dy * RANGER_SPEED));
      rangerRef.current = { x: nextX, y: nextY };
      setRangerPos({ x: nextX, y: nextY });

      // 2. Active fleeing, wandering, anti-clumping spread & rescue collision
      const curBeamRadius = Math.max(72, Math.min(104, W * 0.16));
      const detectRadius = curBeamRadius * 1.25;
      const rescueRadius = Math.max(25, Math.min(34, W * 0.048));
      let newlyRescued: AnimalState | null = null;
      const snapshot = animalsRef.current;

      animalsRef.current = snapshot.map((an, idx) => {
        if (an.isRescued) return an;

        let nvx = an.vx + (Math.random() - 0.5) * 0.0007;
        let nvy = an.vy + (Math.random() - 0.5) * 0.0007;

        // Separation force so animals spread out instead of clumping on the same spot
        for (let j = 0; j < snapshot.length; j++) {
          if (j === idx || snapshot[j].isRescued) continue;
          const ox = an.xPct - snapshot[j].xPct;
          const oy = an.yPct - snapshot[j].yPct;
          const sep = Math.hypot(ox, oy);
          if (sep > 0.001 && sep < 0.22) {
            const push = ((0.22 - sep) / 0.22) * 0.0014;
            nvx += (ox / sep) * push;
            nvy += (oy / sep) * push;
          }
        }

        // Evasion force: run away when the guardian's light gets near!
        const axPx = an.xPct * W;
        const ayPx = an.yPct * H;
        const awayX = axPx - nextX;
        const awayY = ayPx - nextY;
        const distToRanger = Math.hypot(awayX, awayY);
        const isFleeing = distToRanger < detectRadius;

        if (isFleeing && distToRanger > 1) {
          const fleeStrength = 0.0038 * an.agility;
          const ux = awayX / distToRanger;
          const uy = awayY / distToRanger;
          // Evade directly away + slight diagonal weave so chasing feels dynamic
          nvx += ux * fleeStrength - uy * 0.0009;
          nvy += uy * fleeStrength + ux * 0.0009;
        }

        // Clamp speed smoothly (faster when fleeing, steady when roaming)
        const maxSpeed = (isFleeing ? 0.0086 : 0.0048) * an.agility;
        const speedMag = Math.hypot(nvx, nvy);
        if (speedMag > maxSpeed) {
          nvx = (nvx / speedMag) * maxSpeed;
          nvy = (nvy / speedMag) * maxSpeed;
        } else if (speedMag < 0.0022) {
          const scale = 0.0028 / Math.max(0.0001, speedMag);
          nvx *= scale;
          nvy *= scale;
        }

        let nx = an.xPct + nvx;
        let ny = an.yPct + nvy;

        // Soft bounce off jungle edges (and steer back inside if cornered while fleeing)
        if (nx <= 0.07 || nx >= 0.93) {
          nvx = -nvx * 0.95;
          nx = Math.max(0.07, Math.min(0.93, nx));
        }
        if (ny <= 0.10 || ny >= 0.90) {
          nvy = -nvy * 0.95;
          ny = Math.max(0.10, Math.min(0.90, ny));
        }

        const newDist = Math.hypot(nx * W - nextX, ny * H - nextY);
        if (!newlyRescued && newDist < rescueRadius) {
          newlyRescued = { ...an, xPct: nx, yPct: ny, vx: nvx, vy: nvy, isRescued: true };
          return newlyRescued;
        }

        return { ...an, xPct: nx, yPct: ny, vx: nvx, vy: nvy, isFleeing };
      });

      setAnimalStates(animalsRef.current);

      if (newlyRescued) {
        const rescued = newlyRescued as AnimalState;
        soundService.playSuccess();
        rescuedIdsRef.current = [...rescuedIdsRef.current, rescued.id];
        setTorchesData((prev) => [
          ...prev,
          {
            id: rescued.id,
            xPct: rescued.xPct,
            yPct: rescued.yPct,
            animalName: rescued.name,
            mayaName: rescued.mayaName,
            animalEmoji: rescued.emoji,
          },
        ]);

        let msg = `🔥 ¡Antorcha plantada! ${rescued.emoji} ${rescued.name} (${rescued.mayaName}) a salvo.`;
        if (rescued.word) {
          msg += ` En maya: ${rescued.word.maya} = ${rescued.word.es}.`;
          if (!unlockedWordsRef.current.find((x) => x.maya === rescued.word!.maya)) {
            unlockedWordsRef.current = [...unlockedWordsRef.current, rescued.word];
          }
        }
        setTipMessage({ text: msg, type: 'ok' });

        if (rescuedIdsRef.current.length >= RESCUE_TARGET) {
          isRunningRef.current = false;
          soundService.playFanfare();
          winTimeoutRef.current = window.setTimeout(() => {
            onSuccessRef.current(unlockedWordsRef.current);
          }, 950);
        }
      }
    }, 36);

    return () => clearInterval(tickInterval);
  }, []);

  const handlePointer = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!jungleRef.current) return;
    const rect = jungleRef.current.getBoundingClientRect();
    targetPosRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const stopDir = (dir: string) => () => {
    touchDirRef.current[dir] = false;
  };
  const startDir = (dir: string) => () => {
    targetPosRef.current = null;
    touchDirRef.current[dir] = true;
  };

  const flashlightRadius = Math.max(72, Math.min(104, arenaSize.width * 0.16));
  const torchLightRadius = Math.max(82, Math.min(116, arenaSize.width * 0.175));

  return (
    <div className="w-full max-w-4xl flex flex-col items-center gap-2.5 select-none">
      {/* Dark Jungle Play Area */}
      <div
        ref={jungleRef}
        onPointerDown={handlePointer}
        onPointerMove={(e) => {
          if (e.buttons > 0) handlePointer(e);
        }}
        className="landscape-playfield-compact relative w-full h-[44dvh] min-h-[250px] max-h-[380px] rounded-2xl sm:rounded-3xl overflow-hidden border-3 border-emerald-500/60 bg-gradient-to-b from-[#062014] via-[#04160d] to-[#020b06] shadow-2xl touch-none cursor-crosshair"
      >
        {/* Background Jungle Environment Details */}
        <div className="absolute inset-0 pointer-events-none z-0">
          <div className="absolute top-4 left-1/2 -translate-x-1/2 opacity-30 flex flex-col items-center">
            <span className="text-4xl sm:text-5xl text-amber-500/40">𓉞</span>
            <span className="font-pixel text-[8px] sm:text-[9px] text-emerald-400/50">K&apos;ÁAX SAGRADO</span>
          </div>
          <div className="absolute top-6 left-8 text-3xl opacity-50">🌴</div>
          <div className="absolute top-12 right-10 text-3xl opacity-50">🌿</div>
          <div className="absolute bottom-8 left-12 text-3xl opacity-50">🍃</div>
          <div className="absolute bottom-10 right-14 text-3xl opacity-50">🌴</div>
          <div className="absolute top-1/4 left-1/3 w-2 h-2 bg-amber-300 rounded-full animate-ping" />
          <div className="absolute top-2/3 right-1/4 w-2 h-2 bg-emerald-300 rounded-full animate-ping" style={{ animationDelay: '1.2s' }} />
        </div>

        {/* Roaming & Fleeing Endangered Animals */}
        {animalStates.map((an) => {
          if (an.isRescued) return null;
          const ax = an.xPct * arenaSize.width;
          const ay = an.yPct * arenaSize.height;
          const distToRanger = Math.hypot(ax - rangerPos.x, ay - rangerPos.y);
          const isNearTorch = torches.some((t) => Math.hypot(ax - t.x, ay - t.y) < torchLightRadius);
          const isSpotted = distToRanger < flashlightRadius + 6 || isNearTorch;

          return (
            <div
              key={an.id}
              className={`absolute z-20 transition-opacity duration-150 pointer-events-none flex flex-col items-center ${
                isSpotted ? 'opacity-100 scale-105' : 'opacity-0 scale-75'
              }`}
              style={{
                left: `${ax}px`,
                top: `${ay}px`,
                transform: 'translate(-50%, -50%)',
              }}
            >
              <div
                className="relative text-2xl sm:text-3xl filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.9)]"
                style={{ transform: an.vx < 0 ? 'scaleX(-1)' : 'scaleX(1)' }}
              >
                <span>{an.emoji}</span>
                {an.isFleeing ? (
                  <span className="absolute -top-2.5 -right-2 text-[10px] font-black text-amber-300 animate-bounce">
                    💨
                  </span>
                ) : (
                  <span className="absolute -top-2 -right-2 text-[10px] animate-ping">🐾</span>
                )}
              </div>
              <span className="mt-0.5 font-pixel text-[7px] px-2 py-0.5 rounded-md bg-slate-950/90 text-amber-300 border border-amber-400/60 whitespace-nowrap shadow-md">
                {an.mayaName}
              </span>
            </div>
          );
        })}

        {/* Planted Static Torches */}
        {torches.map((torch) => (
          <div
            key={torch.id}
            className="absolute z-[25] pointer-events-none flex flex-col items-center animate-in zoom-in-75 duration-300"
            style={{
              left: `${torch.x}px`,
              top: `${torch.y}px`,
              transform: 'translate(-50%, -50%)',
            }}
          >
            <div className="absolute -inset-10 bg-amber-400/20 rounded-full blur-xl animate-pulse pointer-events-none" />
            <div className="relative flex items-center gap-1 px-2 py-1 rounded-xl bg-slate-950/90 border-2 border-amber-400 shadow-[0_0_16px_rgba(251,191,36,0.45)]">
              <span className="text-base sm:text-lg anim-torch-fire">🔥</span>
              <span className="text-lg sm:text-xl">{torch.animalEmoji}</span>
              <span className="font-pixel text-[7px] text-emerald-300 whitespace-nowrap hidden sm:inline">
                {torch.mayaName}
              </span>
            </div>
          </div>
        ))}

        {/* Dynamic SVG Darkness Mask */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-30">
          <defs>
            <radialGradient id="flashlight-grad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#000000" stopOpacity="1" />
              <stop offset="65%" stopColor="#000000" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="1" />
            </radialGradient>
            <radialGradient id="torch-grad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#000000" stopOpacity="1" />
              <stop offset="70%" stopColor="#000000" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="1" />
            </radialGradient>
            <mask id="jungle-fog-mask">
              <rect width="100%" height="100%" fill="#ffffff" />
              <circle cx={rangerPos.x} cy={rangerPos.y} r={flashlightRadius} fill="url(#flashlight-grad)" />
              {torches.map((t) => (
                <circle key={t.id} cx={t.x} cy={t.y} r={torchLightRadius} fill="url(#torch-grad)" />
              ))}
            </mask>
          </defs>
          <rect
            width="100%"
            height="100%"
            fill="#020a05"
            opacity={ambientDarknessOpacity}
            mask="url(#jungle-fog-mask)"
            className="transition-opacity duration-700"
          />
        </svg>

        {/* Flashlight Glow Ring around Player */}
        <div
          className="absolute z-[35] -translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none border border-amber-300/30 shadow-[0_0_28px_rgba(254,240,138,0.2)]"
          style={{
            left: `${rangerPos.x}px`,
            top: `${rangerPos.y}px`,
            width: `${flashlightRadius * 2}px`,
            height: `${flashlightRadius * 2}px`,
          }}
        />

        {/* Ranger / Player Character */}
        <div
          className="absolute z-40 -translate-x-1/2 -translate-y-1/2 text-2xl sm:text-3xl filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.9)] pointer-events-none flex flex-col items-center"
          style={{ left: `${rangerPos.x}px`, top: `${rangerPos.y}px` }}
        >
          <span>🧑🏽‍🌾</span>
          <span className="font-pixel text-[7px] text-amber-300 bg-slate-950/90 px-1.5 py-0.5 rounded-md border border-amber-400/50">
            Guardián
          </span>
        </div>
      </div>

      {/* Bottom Dock: Info Banner + Torches + Compact D-Pad */}
      <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-2.5">
        <div className="flex-1 w-full flex flex-col gap-1.5">
          <div
            className={`px-3.5 py-2 rounded-xl text-center sm:text-left text-xs sm:text-sm font-semibold border-2 transition-all shadow-md ${
              tipMessage.type === 'ok'
                ? 'bg-emerald-950/90 border-emerald-400 text-emerald-200'
                : tipMessage.type === 'bad'
                ? 'bg-red-950/90 border-red-400 text-red-200'
                : 'bg-slate-900/90 border-emerald-600/50 text-slate-200'
            }`}
          >
            {tipMessage.text}
          </div>

          <div className="flex items-center justify-between gap-2 text-[11px] text-emerald-300/80 px-1">
            <span>Toca la selva, usa WASD/flechas o los botones:</span>
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-950/80 border border-amber-400/70 text-amber-200 font-pixel text-[10px] shrink-0">
              <Flame className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              <span>
                {torches.length}/{RESCUE_TARGET}
              </span>
              {torches.length === RESCUE_TARGET && <Sparkles className="w-3.5 h-3.5 text-emerald-400 animate-spin" />}
            </span>
          </div>
        </div>

        {/* Compact D-Pad */}
        <div className="grid grid-cols-3 gap-1.5 w-36 shrink-0">
          <div />
          <button
            type="button"
            aria-label="Mover arriba"
            onPointerDown={startDir('up')}
            onPointerUp={stopDir('up')}
            onPointerLeave={stopDir('up')}
            onPointerCancel={stopDir('up')}
            className="h-10 rounded-xl bg-slate-800/90 active:bg-emerald-600 border-2 border-emerald-500/60 active:border-amber-400 text-emerald-200 active:text-white flex items-center justify-center font-bold text-base shadow-md active:scale-95 transition-all touch-none cursor-pointer"
          >
            ▲
          </button>
          <div />

          <button
            type="button"
            aria-label="Mover izquierda"
            onPointerDown={startDir('left')}
            onPointerUp={stopDir('left')}
            onPointerLeave={stopDir('left')}
            onPointerCancel={stopDir('left')}
            className="h-10 rounded-xl bg-slate-800/90 active:bg-emerald-600 border-2 border-emerald-500/60 active:border-amber-400 text-emerald-200 active:text-white flex items-center justify-center font-bold text-base shadow-md active:scale-95 transition-all touch-none cursor-pointer"
          >
            ◀
          </button>
          <button
            type="button"
            aria-label="Mover abajo"
            onPointerDown={startDir('down')}
            onPointerUp={stopDir('down')}
            onPointerLeave={stopDir('down')}
            onPointerCancel={stopDir('down')}
            className="h-10 rounded-xl bg-slate-800/90 active:bg-emerald-600 border-2 border-emerald-500/60 active:border-amber-400 text-emerald-200 active:text-white flex items-center justify-center font-bold text-base shadow-md active:scale-95 transition-all touch-none cursor-pointer"
          >
            ▼
          </button>
          <button
            type="button"
            aria-label="Mover derecha"
            onPointerDown={startDir('right')}
            onPointerUp={stopDir('right')}
            onPointerLeave={stopDir('right')}
            onPointerCancel={stopDir('right')}
            className="h-10 rounded-xl bg-slate-800/90 active:bg-emerald-600 border-2 border-emerald-500/60 active:border-amber-400 text-emerald-200 active:text-white flex items-center justify-center font-bold text-base shadow-md active:scale-95 transition-all touch-none cursor-pointer"
          >
            ▶
          </button>
        </div>
      </div>
    </div>
  );
};
