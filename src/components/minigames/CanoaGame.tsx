import React, { useEffect, useRef, useState, useCallback } from 'react';
import { LevelConfig, VocabWord } from '../../types';
import { CL_POOL, CL_BINS, WasteItem } from '../../data/levels';
import { soundService } from '../../services/sound';

interface CanoaGameProps {
  level: LevelConfig;
  onSuccess: (unlockedWords: VocabWord[]) => void;
  onFailure: (message: string) => void;
  onUpdateStats: (lives: number, goalCount: number, goalTarget: number, timeLeft: number) => void;
  reviveSignal?: number;
}

type RiverItemKind = 'trash' | 'golden' | 'fish' | 'log' | 'lotus';

interface RiverItem {
  id: number;
  kind: RiverItemKind;
  x: number;
  y: number;
  baseY: number;
  waveAmp: number;
  waveFreq: number;
  wavePhase: number;
  speedMult: number;
  icon: string;
  name: string;
  binKey?: string;
  word?: VocabWord;
}

interface FloatingPopup {
  id: number;
  x: number;
  y: number;
  text: string;
  tone: 'ok' | 'gold' | 'bad' | 'warn' | 'boost';
}

const WIN_TARGET = 16;
const MAX_LIVES = 3;
const TIME_LIMIT = 60;
const MAX_ESCAPED = 5;
const BASE_BOAT_SPEED = 5.1;
const MAGNET_DURATION_MS = 4000;
const SLOW_DURATION_MS = 1050;
const INVULN_DURATION_MS = 1250;
const LOTUS_COOLDOWN_MS = 14000;

export const CanoaGame: React.FC<CanoaGameProps> = ({
  onSuccess,
  onFailure,
  onUpdateStats,
  reviveSignal = 0,
}) => {
  const riverRef = useRef<HTMLDivElement>(null);
  const [boatPos, setBoatPos] = useState({ x: 36, y: 110 });
  const [boatTilt, setBoatTilt] = useState(0);
  const [objects, setObjects] = useState<RiverItem[]>([]);
  const [popups, setPopups] = useState<FloatingPopup[]>([]);
  const [lives, setLives] = useState(MAX_LIVES);
  const [collected, setCollected] = useState(0);
  const [escaped, setEscaped] = useState(0);
  const [streak, setStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TIME_LIMIT);
  const [isRapidCurrent, setIsRapidCurrent] = useState(false);
  const [currentWarning, setCurrentWarning] = useState(false);
  const [magnetActive, setMagnetActive] = useState(false);
  const [slowActive, setSlowActive] = useState(false);
  const [invulnActive, setInvulnActive] = useState(false);
  const [riverShake, setRiverShake] = useState(false);
  const [tipMessage, setTipMessage] = useState<{ text: string; type: 'info' | 'ok' | 'bad' | 'warn' }>({
    text: 'Atrapa la basura (×2 la dorada). Esquiva peces (kay) y troncos, y no dejes escapar residuos.',
    type: 'info',
  });

  const boatRef = useRef(boatPos);
  boatRef.current = boatPos;
  const collectedRef = useRef(0);
  const escapedRef = useRef(0);
  const streakRef = useRef(0);
  const livesRef = useRef(MAX_LIVES);
  const unlockedWordsRef = useRef<VocabWord[]>([]);
  const objectsRef = useRef<RiverItem[]>([]);
  const keysRef = useRef<Record<string, boolean>>({});
  const touchDirRef = useRef<Record<string, boolean>>({});
  const targetPosRef = useRef<{ x: number; y: number } | null>(null);
  const isDraggingRef = useRef(false);
  const isRunningRef = useRef(true);
  const timeLeftRef = useRef(TIME_LIMIT);
  const nextIdRef = useRef(1);
  const popupIdRef = useRef(1);
  const tickCountRef = useRef(0);
  const elapsedMsRef = useRef(0);

  // Status timers (timestamps in performance.now())
  const magnetUntilRef = useRef(0);
  const slowUntilRef = useRef(0);
  const invulnUntilRef = useRef(0);
  const lastLotusSpawnRef = useRef(0);

  const onSuccessRef = useRef(onSuccess);
  onSuccessRef.current = onSuccess;
  const onFailureRef = useRef(onFailure);
  onFailureRef.current = onFailure;

  const pushPopup = useCallback((x: number, y: number, text: string, tone: FloatingPopup['tone']) => {
    const id = popupIdRef.current++;
    setPopups((prev) => [...prev.slice(-6), { id, x, y, text, tone }]);
    window.setTimeout(() => {
      setPopups((prev) => prev.filter((p) => p.id !== id));
    }, 760);
  }, []);

  const triggerShake = useCallback(() => {
    setRiverShake(true);
    window.setTimeout(() => setRiverShake(false), 260);
  }, []);

  // Sync state to parent HUD
  useEffect(() => {
    onUpdateStats(lives, collected, WIN_TARGET, timeLeft);
  }, [lives, collected, timeLeft, onUpdateStats]);

  // Countdown timer (kept alive for +30s revival; never calls onFailure inside updater)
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
    return () => clearInterval(timer);
  }, []);

  // Revive with +30s extra time, full hearts, reset escaped meter & safe bubble
  useEffect(() => {
    if (reviveSignal <= 0) return;
    const now = performance.now();
    isRunningRef.current = true;
    livesRef.current = MAX_LIVES;
    escapedRef.current = 0;
    slowUntilRef.current = 0;
    invulnUntilRef.current = now + 1800;
    setLives(MAX_LIVES);
    setEscaped(0);
    setSlowActive(false);
    setInvulnActive(true);

    // Clear hazards directly overlapping the boat so revival feels fair
    const bx = boatRef.current.x + 42;
    const by = boatRef.current.y + 30;
    const cleaned = objectsRef.current.filter((o) => {
      if (o.kind !== 'fish' && o.kind !== 'log') return true;
      return Math.hypot(o.x + 18 - bx, o.y + 18 - by) > 110;
    });
    objectsRef.current = cleaned;
    setObjects(cleaned);

    const boosted = Math.max(0, timeLeftRef.current) + 30;
    timeLeftRef.current = boosted;
    setTimeLeft(boosted);
    setTipMessage({
      text: '⏱️ ¡+30s extra y corazones restaurados! Sigue limpiando el río sagrado.',
      type: 'ok',
    });
  }, [reviveSignal]);

  // Keyboard controls (WASD / Arrows)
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

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // Clamp boat and floating river items smoothly when rotating mobile/tablet mid-game
  useEffect(() => {
    const handleViewportChange = () => {
      targetPosRef.current = null;
      isDraggingRef.current = false;
      const el = riverRef.current;
      if (!el) return;
      const w = el.clientWidth || 600;
      const h = el.clientHeight || 280;
      const maxX = Math.max(10, w - 92);
      const maxY = Math.max(12, h - 68);
      const nextBoat = {
        x: Math.max(8, Math.min(maxX, boatRef.current.x)),
        y: Math.max(12, Math.min(maxY, boatRef.current.y)),
      };
      boatRef.current = nextBoat;
      setBoatPos(nextBoat);

      if (objectsRef.current.length > 0) {
        const itemMaxY = Math.max(24, h - 52);
        const clampedItems = objectsRef.current.map((obj) => ({
          ...obj,
          baseY: Math.max(18, Math.min(itemMaxY, obj.baseY)),
          y: Math.max(18, Math.min(itemMaxY, obj.y)),
        }));
        objectsRef.current = clampedItems;
        setObjects(clampedItems);
      }
    };

    window.addEventListener('orientationchange', handleViewportChange);
    window.addEventListener('resize', handleViewportChange);
    return () => {
      window.removeEventListener('orientationchange', handleViewportChange);
      window.removeEventListener('resize', handleViewportChange);
    };
  }, []);

  // Pick a Y lane spaced away from recent right-edge items so fish don't stack directly on trash
  const pickSafeY = (riverH: number, spawnX: number, existing: RiverItem[]): number => {
    const minY = 24;
    const maxY = Math.max(minY + 30, riverH - 66);
    let bestY = minY + Math.random() * (maxY - minY);
    let bestClearance = -1;

    for (let attempt = 0; attempt < 5; attempt++) {
      const candidate = minY + Math.random() * (maxY - minY);
      let minDist = Infinity;
      for (const item of existing) {
        if (Math.abs(item.x - spawnX) < 110) {
          const d = Math.abs(item.baseY - candidate);
          if (d < minDist) minDist = d;
        }
      }
      if (minDist > 52) return candidate;
      if (minDist > bestClearance) {
        bestClearance = minDist;
        bestY = candidate;
      }
    }
    return bestY;
  };

  // Spawn a single river item with balanced progression
  const createItem = useCallback(
    (startX?: number, forceKind?: RiverItemKind, existing: RiverItem[] = []): RiverItem => {
      const riverH = riverRef.current?.clientHeight || 280;
      const riverW = riverRef.current?.clientWidth || 600;
      const progress = Math.min(1, collectedRef.current / WIN_TARGET);
      const now = performance.now();

      const spawnX = startX !== undefined ? startX : riverW + 24 + Math.random() * 90;
      const baseY = pickSafeY(riverH, spawnX, existing);

      let kind: RiverItemKind;
      if (forceKind) {
        kind = forceKind;
      } else {
        const trashOnScreen = existing.filter(
          (i) => i.kind === 'trash' || i.kind === 'golden'
        ).length;
        const lotusOnScreen = existing.some((i) => i.kind === 'lotus');
        const canSpawnLotus =
          !lotusOnScreen &&
          now > magnetUntilRef.current &&
          now - lastLotusSpawnRef.current > LOTUS_COOLDOWN_MS &&
          collectedRef.current >= 2;

        if (trashOnScreen < 2) {
          kind = Math.random() < 0.18 ? 'golden' : 'trash';
        } else {
          const r = Math.random();
          const fishChance = 0.24 + progress * 0.07;
          const logChance = 0.13 + progress * 0.06;
          const lotusChance = canSpawnLotus ? 0.07 : 0;
          const goldenChance = 0.11;

          if (r < fishChance) {
            kind = 'fish';
          } else if (r < fishChance + logChance) {
            kind = 'log';
          } else if (r < fishChance + logChance + lotusChance) {
            kind = 'lotus';
            lastLotusSpawnRef.current = now;
          } else if (r < fishChance + logChance + lotusChance + goldenChance) {
            kind = 'golden';
          } else {
            kind = 'trash';
          }
        }
      }

      if (kind === 'fish') {
        const isTropical = Math.random() < 0.35;
        return {
          id: nextIdRef.current++,
          kind: 'fish',
          x: spawnX,
          y: baseY,
          baseY,
          waveAmp: 13 + Math.random() * 11,
          waveFreq: 0.05 + Math.random() * 0.028,
          wavePhase: Math.random() * Math.PI * 2,
          speedMult: 1.12 + Math.random() * 0.16,
          icon: isTropical ? '🐠' : '🐟',
          name: 'Pez sagrado (kay)',
        };
      }

      if (kind === 'log') {
        const isRock = Math.random() < 0.4;
        return {
          id: nextIdRef.current++,
          kind: 'log',
          x: spawnX,
          y: baseY,
          baseY,
          waveAmp: 2.5,
          waveFreq: 0.03,
          wavePhase: Math.random() * Math.PI * 2,
          speedMult: 0.85 + Math.random() * 0.15,
          icon: isRock ? '🪨' : '🪵',
          name: isRock ? 'Roca (tuunich)' : 'Tronco (che\')',
        };
      }

      if (kind === 'lotus') {
        return {
          id: nextIdRef.current++,
          kind: 'lotus',
          x: spawnX,
          y: baseY,
          baseY,
          waveAmp: 9,
          waveFreq: 0.05,
          wavePhase: Math.random() * Math.PI * 2,
          speedMult: 1.05,
          icon: '🌸',
          name: 'Flor nikte\'',
          word: { maya: "nikte'", es: 'flor', en: 'flower', img: '🌸' },
        };
      }

      const poolItem: WasteItem = CL_POOL[Math.floor(Math.random() * CL_POOL.length)];
      if (kind === 'golden') {
        return {
          id: nextIdRef.current++,
          kind: 'golden',
          x: spawnX,
          y: baseY,
          baseY,
          waveAmp: 9,
          waveFreq: 0.045,
          wavePhase: Math.random() * Math.PI * 2,
          speedMult: 1.2,
          icon: poolItem.icon,
          name: `${poolItem.name} ×2`,
          binKey: poolItem.binKey,
          word: poolItem.word,
        };
      }

      return {
        id: nextIdRef.current++,
        kind: 'trash',
        x: spawnX,
        y: baseY,
        baseY,
        waveAmp: 4 + Math.random() * 5,
        waveFreq: 0.035 + Math.random() * 0.02,
        wavePhase: Math.random() * Math.PI * 2,
        speedMult: 0.94 + Math.random() * 0.16,
        icon: poolItem.icon,
        name: poolItem.name,
        binKey: poolItem.binKey,
        word: poolItem.word,
      };
    },
    []
  );

  // Initial population of river items on start
  useEffect(() => {
    const riverW = riverRef.current?.clientWidth || 600;
    const initialItems: RiverItem[] = [];
    const seeds: Array<{ frac: number; kind: RiverItemKind }> = [
      { frac: 0.48, kind: 'trash' },
      { frac: 0.68, kind: 'fish' },
      { frac: 0.86, kind: 'trash' },
      { frac: 1.05, kind: 'log' },
      { frac: 1.24, kind: 'golden' },
      { frac: 1.44, kind: 'trash' },
    ];
    for (const seed of seeds) {
      initialItems.push(createItem(riverW * seed.frac, seed.kind, initialItems));
    }
    objectsRef.current = initialItems;
    setObjects(initialItems);
  }, [createItem]);

  // Main game tick (stable interval using refs so pickups never stutter)
  useEffect(() => {
    const TICK_MS = 32;
    const interval = setInterval(() => {
      if (!isRunningRef.current || !riverRef.current) return;

      const now = performance.now();
      tickCountRef.current += 1;
      elapsedMsRef.current += TICK_MS;

      const riverW = riverRef.current.clientWidth;
      const riverH = riverRef.current.clientHeight;
      const isCompact = riverW < 520;
      const boatW = isCompact ? 80 : 108;
      const boatH = isCompact ? 54 : 74;

      // Update status flags cleanly
      const hasMagnet = now < magnetUntilRef.current;
      const hasSlow = now < slowUntilRef.current;
      const hasInvuln = now < invulnUntilRef.current;

      setMagnetActive((prev) => (prev !== hasMagnet ? hasMagnet : prev));
      setSlowActive((prev) => (prev !== hasSlow ? hasSlow : prev));
      setInvulnActive((prev) => (prev !== hasInvuln ? hasInvuln : prev));

      // Periodic Rapid Current (Chak iik'): every 17s, 2s warning then 4.5s rapid burst (after initial 11s)
      let rapid = false;
      let warning = false;
      if (elapsedMsRef.current > 11000) {
        const cycle = (elapsedMsRef.current - 11000) % 17000;
        if (cycle < 2000) {
          warning = true;
        } else if (cycle < 6500) {
          rapid = true;
        }
      }
      setCurrentWarning((prev) => (prev !== warning ? warning : prev));
      setIsRapidCurrent((prev) => (prev !== rapid ? rapid : prev));

      // 1. Move boat with magnet / slow / rapid drift modifiers
      let dx = 0;
      let dy = 0;
      if (keysRef.current['arrowright'] || keysRef.current['d'] || touchDirRef.current['right']) dx += 1;
      if (keysRef.current['arrowleft'] || keysRef.current['a'] || touchDirRef.current['left']) dx -= 1;
      if (keysRef.current['arrowdown'] || keysRef.current['s'] || touchDirRef.current['down']) dy += 1;
      if (keysRef.current['arrowup'] || keysRef.current['w'] || touchDirRef.current['up']) dy -= 1;

      if (dx !== 0 && dy !== 0) {
        const inv = 1 / Math.SQRT2;
        dx *= inv;
        dy *= inv;
      }

      const speedFactor = (hasMagnet ? 1.25 : 1) * (hasSlow ? 0.54 : 1);
      const effectiveBoatSpeed = BASE_BOAT_SPEED * speedFactor;

      if (targetPosRef.current && dx === 0 && dy === 0) {
        const diffX = targetPosRef.current.x - boatRef.current.x;
        const diffY = targetPosRef.current.y - boatRef.current.y;
        const dist = Math.hypot(diffX, diffY);
        if (dist > effectiveBoatSpeed) {
          dx = diffX / dist;
          dy = diffY / dist;
        } else {
          if (!isDraggingRef.current) {
            targetPosRef.current = null;
          }
        }
      }

      const currentPushX = rapid ? -0.78 : -0.12;
      const nextBoatX = Math.max(
        6,
        Math.min(riverW - boatW - 4, boatRef.current.x + dx * effectiveBoatSpeed + currentPushX)
      );
      const nextBoatY = Math.max(
        10,
        Math.min(riverH - boatH - 4, boatRef.current.y + dy * effectiveBoatSpeed)
      );

      boatRef.current = { x: nextBoatX, y: nextBoatY };
      setBoatPos({ x: nextBoatX, y: nextBoatY });
      setBoatTilt(Math.round(dy * 6));

      // 2. Move river objects & detect collisions
      const progress = collectedRef.current / WIN_TARGET;
      const baseRiverSpeed = (2.75 + progress * 1.65) * (rapid ? 1.26 : 1);
      const boatCenter = { x: nextBoatX + boatW * 0.5, y: nextBoatY + boatH * 0.56 };
      const updatedList: RiverItem[] = [];
      const minY = 18;
      const maxY = Math.max(minY + 30, riverH - 52);

      for (const obj of objectsRef.current) {
        if (!isRunningRef.current) break;

        let nextX = obj.x - baseRiverSpeed * obj.speedMult;
        let nextBaseY = obj.baseY;
        const waveOffset =
          Math.sin(tickCountRef.current * obj.waveFreq + obj.wavePhase) * obj.waveAmp;
        let nextY = Math.max(minY, Math.min(maxY, nextBaseY + waveOffset));

        // Gentle lotus magnet pulls collectible trash (never fish or logs!)
        if (hasMagnet && (obj.kind === 'trash' || obj.kind === 'golden')) {
          const toBoatX = boatCenter.x - (nextX + 18);
          const toBoatY = boatCenter.y - (nextY + 18);
          const magDist = Math.hypot(toBoatX, toBoatY);
          if (magDist < 145 && magDist > 1) {
            const pull = (1 - magDist / 145) * 4.4;
            nextX += (toBoatX / magDist) * pull;
            nextBaseY += (toBoatY / magDist) * pull;
            nextY = Math.max(minY, Math.min(maxY, nextBaseY + waveOffset * 0.4));
          }
        }

        const objCenter = { x: nextX + 18, y: nextY + 18 };
        const dist = Math.hypot(boatCenter.x - objCenter.x, boatCenter.y - objCenter.y);
        const hitRadius =
          obj.kind === 'fish'
            ? isCompact
              ? 26
              : 30
            : obj.kind === 'log'
            ? isCompact
              ? 27
              : 32
            : isCompact
            ? 39
            : 44;

        if (dist < hitRadius) {
          if (obj.kind === 'fish') {
            if (hasInvuln) {
              // Phase safely past during invulnerability frames
              updatedList.push({ ...obj, x: nextX, y: nextY, baseY: nextBaseY });
              continue;
            }
            soundService.playLifeLoss();
            triggerShake();
            invulnUntilRef.current = now + INVULN_DURATION_MS;
            streakRef.current = 0;
            setStreak(0);
            setInvulnActive(true);

            const nextLives = livesRef.current - 1;
            livesRef.current = nextLives;
            setLives(nextLives);
            pushPopup(nextX, Math.max(12, nextY - 12), '-1 ❤️ kay', 'bad');
            setTipMessage({
              text: '¡Cuidado! Atrapaste un pez sagrado (kay). Pierdes una vida.',
              type: 'bad',
            });
            if (nextLives <= 0) {
              isRunningRef.current = false;
              onFailureRef.current(
                'Te quedaste sin vidas. Recuerda: ¡esquiva a los peces sagrados (kay)!'
              );
            }
            continue;
          }

          if (obj.kind === 'log') {
            if (hasSlow || hasInvuln) {
              updatedList.push({ ...obj, x: nextX, y: nextY, baseY: nextBaseY });
              continue;
            }
            soundService.playError();
            triggerShake();
            slowUntilRef.current = now + SLOW_DURATION_MS;
            streakRef.current = 0;
            setStreak(0);
            setSlowActive(true);
            boatRef.current = {
              x: Math.max(6, boatRef.current.x - 14),
              y: boatRef.current.y,
            };
            setBoatPos(boatRef.current);
            pushPopup(nextX, Math.max(12, nextY - 12), '¡Choque! Lento', 'warn');
            setTipMessage({
              text: `Chocaste con ${obj.name}. Tu Cheém va más lento por un momento.`,
              type: 'warn',
            });
            continue;
          }

          if (obj.kind === 'lotus') {
            soundService.playSuccess();
            magnetUntilRef.current = now + MAGNET_DURATION_MS;
            setMagnetActive(true);
            if (obj.word && !unlockedWordsRef.current.find((x) => x.maya === obj.word!.maya)) {
              unlockedWordsRef.current = [...unlockedWordsRef.current, obj.word];
            }
            pushPopup(nextX, Math.max(12, nextY - 12), '🌸 ¡Imán + Turbo!', 'boost');
            setTipMessage({
              text: "🌸 ¡Flor nikte' recogida! Tu Cheém atrae basura y navega más rápido.",
              type: 'ok',
            });
            continue;
          }

          // Trash or Golden Trash (x2)
          const points = obj.kind === 'golden' ? 2 : 1;
          if (obj.kind === 'golden') {
            soundService.playSuccess();
          } else {
            soundService.playPickup();
          }

          if (obj.word && !unlockedWordsRef.current.find((x) => x.maya === obj.word!.maya)) {
            unlockedWordsRef.current = [...unlockedWordsRef.current, obj.word];
          }

          const nextStreak = streakRef.current + 1;
          streakRef.current = nextStreak;
          setStreak(nextStreak);

          const nextScore = Math.min(WIN_TARGET, collectedRef.current + points);
          collectedRef.current = nextScore;
          setCollected(nextScore);

          pushPopup(
            nextX,
            Math.max(12, nextY - 12),
            obj.kind === 'golden' ? '+2 ¡Doble!' : nextStreak >= 3 ? `+1 🔥×${nextStreak}` : '+1',
            obj.kind === 'golden' ? 'gold' : 'ok'
          );

          const binName = obj.binKey ? CL_BINS[obj.binKey]?.name : 'su contenedor';
          setTipMessage({
            text:
              obj.kind === 'golden'
                ? `★ ¡Residuo prioritario ×2! ${obj.name.replace(' ×2', '')} (${binName}).`
                : `✔ ${obj.name} recogido (${binName}).`,
            type: 'ok',
          });

          if (nextScore >= WIN_TARGET) {
            isRunningRef.current = false;
            soundService.playFanfare();
            onSuccessRef.current(unlockedWordsRef.current);
          }
          continue;
        }

        // Check if escaped past the left bank
        if (nextX <= -48) {
          if (obj.kind === 'trash' || obj.kind === 'golden') {
            const nextEsc = escapedRef.current + 1;
            if (nextEsc >= MAX_ESCAPED) {
              escapedRef.current = 0;
              setEscaped(0);
              streakRef.current = 0;
              setStreak(0);
              soundService.playLifeLoss();
              triggerShake();

              const nextLives = livesRef.current - 1;
              livesRef.current = nextLives;
              setLives(nextLives);
              pushPopup(14, Math.max(16, Math.min(riverH - 40, nextY)), '-1 ❤️ ¡Escapó!', 'bad');
              setTipMessage({
                text: `Se escaparon ${MAX_ESCAPED} residuos y contaminaron el río. Pierdes una vida.`,
                type: 'bad',
              });
              if (nextLives <= 0) {
                isRunningRef.current = false;
                onFailureRef.current(
                  'Demasiada basura escapó corriente abajo. ¡Detén los residuos a tiempo!'
                );
              }
            } else {
              escapedRef.current = nextEsc;
              setEscaped(nextEsc);
              if (nextEsc === MAX_ESCAPED - 1) {
                setTipMessage({
                  text: `⚠️ ¡Atención! ${nextEsc}/${MAX_ESCAPED} residuos escapados. Uno más cuesta una vida.`,
                  type: 'warn',
                });
              }
            }
          }
          continue;
        }

        updatedList.push({ ...obj, x: nextX, y: nextY, baseY: nextBaseY });
      }

      const desiredCount = collectedRef.current >= 6 ? 8 : 7;
      if (updatedList.length < desiredCount && isRunningRef.current) {
        updatedList.push(createItem(riverW + 28 + Math.random() * 110, undefined, updatedList));
      }

      objectsRef.current = updatedList;
      setObjects(updatedList);
    }, TICK_MS);

    return () => clearInterval(interval);
  }, [createItem, pushPopup, triggerShake]);

  const updatePointerTarget = (clientX: number, clientY: number) => {
    if (!riverRef.current) return;
    const rect = riverRef.current.getBoundingClientRect();
    const isCompact = rect.width < 520;
    targetPosRef.current = {
      x: clientX - rect.left - (isCompact ? 40 : 54),
      y: clientY - rect.top - (isCompact ? 28 : 38),
    };
  };

  const handleRiverPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = true;
    updatePointerTarget(e.clientX, e.clientY);
  };

  const handleRiverPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    updatePointerTarget(e.clientX, e.clientY);
  };

  const handleRiverPointerUp = () => {
    isDraggingRef.current = false;
  };

  const stopDir = (dir: string) => () => {
    touchDirRef.current[dir] = false;
  };
  const startDir = (dir: string) => () => {
    targetPosRef.current = null;
    touchDirRef.current[dir] = true;
  };

  const escapedDanger = escaped >= MAX_ESCAPED - 1;

  return (
    <div className="w-full max-w-4xl flex flex-col items-center gap-2">
      {/* Compact Unboxed Status Line above River */}
      <div className="w-full flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-1 text-[11px] sm:text-xs font-semibold text-slate-200">
        <div className="flex items-center gap-2">
          <span className={escapedDanger ? 'text-red-300 font-bold' : 'text-sky-200'}>
            Escapados:{' '}
            <span className="font-mono tabular-nums">
              {escaped}/{MAX_ESCAPED}
            </span>
          </span>
          <div
            className="w-16 sm:w-20 h-1.5 rounded-full bg-slate-800/90 overflow-hidden"
            aria-hidden="true"
          >
            <div
              className={`h-full transition-all duration-200 ${
                escapedDanger
                  ? 'bg-red-500'
                  : escaped >= 2
                  ? 'bg-amber-400'
                  : 'bg-sky-400'
              }`}
              style={{ width: `${(escaped / MAX_ESCAPED) * 100}%` }}
            />
          </div>
          {streak >= 2 && (
            <>
              <span className="text-slate-500" aria-hidden="true">
                ·
              </span>
              <span className="text-amber-300 font-bold tabular-nums">Racha ×{streak}</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 text-[11px]">
          {magnetActive && (
            <span className="text-pink-300 font-bold">🌸 Imán + Turbo activo</span>
          )}
          {!magnetActive && slowActive && (
            <span className="text-amber-300 font-bold">🪵 Frenado por tronco</span>
          )}
          {!magnetActive && !slowActive && isRapidCurrent && (
            <span className="text-cyan-200 font-bold">🌊 Corriente rápida (Chak iik&apos;)</span>
          )}
          {!magnetActive && !slowActive && !isRapidCurrent && currentWarning && (
            <span className="text-amber-200 font-semibold">⚠️ Viene corriente fuerte...</span>
          )}
          {!magnetActive && !slowActive && !isRapidCurrent && !currentWarning && (
            <span className="text-slate-300 hidden sm:inline">
              ★ Dorada ×2 · 🌸 Imán · 🪵 Frena · 🐟 Evitar
            </span>
          )}
        </div>
      </div>

      {/* Play Area: River with flowing waste, golden bonus trash, logs, lotus & zigzag fish */}
      <div
        ref={riverRef}
        onPointerDown={handleRiverPointerDown}
        onPointerMove={handleRiverPointerMove}
        onPointerUp={handleRiverPointerUp}
        onPointerCancel={handleRiverPointerUp}
        onPointerLeave={handleRiverPointerUp}
        className={`landscape-playfield-compact relative w-full h-[42dvh] min-h-[240px] max-h-[370px] rounded-2xl overflow-hidden border-3 sm:border-4 shadow-2xl river-pattern cursor-crosshair select-none touch-none transition-colors duration-300 ${
          isRapidCurrent
            ? 'river-pattern-rapid border-cyan-300'
            : escapedDanger
            ? 'border-red-400'
            : 'border-amber-400'
        } ${riverShake ? 'anim-river-shake' : ''}`}
      >
        {/* Top & bottom lush riverbanks */}
        <div className="absolute top-0 left-0 right-0 h-4 bg-gradient-to-b from-emerald-900 to-transparent opacity-90 pointer-events-none z-10" />
        <div className="absolute bottom-0 left-0 right-0 h-4 bg-gradient-to-t from-emerald-900 to-transparent opacity-90 pointer-events-none z-10" />

        {/* Subtle danger edge on the left when escaped waste approaches limit */}
        {escapedDanger && (
          <div className="absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-red-600/45 to-transparent pointer-events-none z-10" />
        )}

        {/* Water current streaks (stronger during rapid current) */}
        <div
          className={`absolute inset-0 pointer-events-none z-0 transition-opacity duration-300 ${
            isRapidCurrent ? 'opacity-75' : 'opacity-35'
          }`}
        >
          <div className="absolute top-[22%] left-[18%] w-32 h-1 bg-white/80 rounded-full animate-pulse" />
          <div className="absolute top-[52%] left-[55%] w-28 h-1 bg-cyan-100/80 rounded-full animate-pulse" />
          <div className="absolute top-[74%] right-[22%] w-36 h-1 bg-white/80 rounded-full animate-pulse" />
          {isRapidCurrent && (
            <>
              <div className="absolute top-[36%] left-[38%] w-44 h-1 bg-cyan-200 rounded-full animate-pulse" />
              <div className="absolute top-[64%] left-[12%] w-40 h-1 bg-white rounded-full animate-pulse" />
              <div className="absolute top-[14%] right-[12%] w-32 h-0.5 bg-cyan-100 rounded-full animate-pulse" />
            </>
          )}
        </div>

        {/* Animated Sailboat (Cheém) */}
        <div
          className={`absolute z-30 flex items-center justify-center pointer-events-none filter drop-shadow-[0_8px_12px_rgba(0,0,0,0.65)] ${
            invulnActive ? 'opacity-55 animate-pulse' : 'opacity-100'
          }`}
          style={{
            transform: `translate(${boatPos.x}px, ${boatPos.y}px) rotate(${boatTilt}deg)`,
            transition: 'opacity 120ms ease',
          }}
        >
          <div className="relative anim-boat-float flex items-center">
            {/* Soft magnet aura when nikte' flower is active */}
            {magnetActive && (
              <div
                className="absolute -inset-5 rounded-full border-2 border-dashed border-pink-300/85 bg-pink-400/10 pointer-events-none animate-spin"
                style={{ animationDuration: '5s' }}
              />
            )}

            {/* Wake foam behind the hull */}
            <div className="absolute -left-6 top-9 flex items-center gap-1.5 opacity-85 pointer-events-none">
              <span
                className={`h-1.5 rounded-full animate-pulse ${
                  magnetActive ? 'w-7 bg-pink-200' : 'w-5 bg-white/80'
                }`}
              />
              <span className="w-2.5 h-1 bg-cyan-200/90 rounded-full animate-ping" />
            </div>

            <svg
              className="w-20 sm:w-28 h-14 sm:h-20 overflow-visible"
              viewBox="0 0 140 94"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <linearGradient id="hullPlankGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f59e0b" />
                  <stop offset="45%" stopColor="#d97706" />
                  <stop offset="100%" stopColor="#854d0e" />
                </linearGradient>
                <linearGradient id="cabinWoodGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#78350f" />
                  <stop offset="100%" stopColor="#451a03" />
                </linearGradient>
                <linearGradient id="sailAmberGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#fde047" />
                  <stop offset="40%" stopColor="#f59e0b" />
                  <stop offset="100%" stopColor="#d97706" />
                </linearGradient>
              </defs>
              <ellipse cx="68" cy="80" rx="56" ry="6" fill="#024970" opacity="0.45" />
              <path
                d="M18 64 C26 80, 108 80, 126 56 L123 53 C106 73, 30 73, 18 64 Z"
                fill="#78350f"
              />
              <path
                d="M18 64 C35 77, 105 77, 126 56 C115 54, 88 53, 30 53 C22 53, 19 58, 18 64 Z"
                fill="url(#hullPlankGrad)"
                stroke="#92400e"
                strokeWidth="1.2"
              />
              <path
                d="M20 62 C38 71, 102 71, 122 58"
                stroke="#b45309"
                strokeWidth="1.2"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M23 67 C42 74, 96 74, 116 63"
                stroke="#78350f"
                strokeWidth="1.2"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M16 60 Q70 65 128 53 L126 50 Q70 62 18 57 Z"
                fill="#fef3c7"
                stroke="#f59e0b"
                strokeWidth="1"
              />
              <rect
                x="36"
                y="50"
                width="44"
                height="12"
                rx="2"
                fill="url(#cabinWoodGrad)"
                stroke="#451a03"
                strokeWidth="1"
              />
              <rect x="34" y="48" width="48" height="3" rx="1.5" fill="#d97706" />
              <g>
                <circle cx="43" cy="56" r="3" fill="#fde047" stroke="#451a03" strokeWidth="1" />
                <circle cx="51" cy="56" r="3" fill="#fde047" stroke="#451a03" strokeWidth="1" />
                <circle cx="59" cy="56" r="3" fill="#fde047" stroke="#451a03" strokeWidth="1" />
                <circle cx="67" cy="56" r="3" fill="#fde047" stroke="#451a03" strokeWidth="1" />
              </g>
              <g transform="translate(100, 60)">
                <circle cx="0" cy="0" r="6.5" fill="#ffffff" stroke="#b91c1c" strokeWidth="3" />
                <circle cx="0" cy="0" r="2.8" fill="#b91c1c" />
                <line x1="-5.5" y1="0" x2="-2.8" y2="0" stroke="#ffffff" strokeWidth="1.5" />
                <line x1="2.8" y1="0" x2="5.5" y2="0" stroke="#ffffff" strokeWidth="1.5" />
                <line x1="0" y1="-5.5" x2="0" y2="-2.8" stroke="#ffffff" strokeWidth="1.5" />
                <line x1="0" y1="2.8" x2="0" y2="5.5" stroke="#ffffff" strokeWidth="1.5" />
              </g>
              <line
                x1="74"
                y1="6"
                x2="74"
                y2="50"
                stroke="#78350f"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <line x1="74" y1="8" x2="124" y2="52" stroke="#d97706" strokeWidth="0.9" opacity="0.8" />
              <line x1="74" y1="8" x2="20" y2="58" stroke="#d97706" strokeWidth="0.9" opacity="0.8" />
              <path d="M74 6 L94 10 L74 14 Z" fill="#dc2626" />
              <path
                d="M72 18 C52 32, 28 42, 16 56 C38 52, 60 48, 72 46 Z"
                fill="url(#sailAmberGrad)"
                stroke="#b45309"
                strokeWidth="1"
              />
              <path
                d="M66 24 C52 34, 32 43, 24 52 C38 48, 56 46, 66 43 Z"
                fill="#dc2626"
              />
              <path
                d="M71 13 C61 25, 51 37, 47 48 C56 48, 66 48, 72 47 Z"
                fill="#f8fafc"
                stroke="#cbd5e1"
                strokeWidth="0.9"
              />
              <path
                d="M68 19 C65 22, 62 25, 60 27 L64 27 C66 25, 68 22, 70 19 Z"
                fill="#dc2626"
              />
              <path
                d="M63 30 C60 34, 57 37, 55 39 L61 39 C62 36, 64 33, 66 30 Z"
                fill="#dc2626"
              />
              <path
                d="M55 41 C53 44, 51 45, 50 47 L57 47 C58 45, 59 43, 60 41 Z"
                fill="#dc2626"
              />
              <path
                d="M76 16 C92 28, 108 38, 116 50 C102 48, 88 47, 76 46 Z"
                fill="url(#sailAmberGrad)"
                stroke="#b45309"
                strokeWidth="1"
              />
              <path
                d="M80 22 C92 31, 102 38, 108 46 C98 45, 88 44, 80 43 Z"
                fill="#dc2626"
              />
            </svg>
          </div>
        </div>

        {/* River Floating Items */}
        {objects.map((obj) => (
          <div
            key={obj.id}
            className="absolute z-20 pointer-events-none flex items-center justify-center w-10 h-10"
            style={{ transform: `translate(${obj.x}px, ${obj.y}px)` }}
          >
            {obj.kind === 'golden' && (
              <span className="absolute -inset-0.5 rounded-full ring-2 ring-amber-300 bg-amber-300/20 shadow-[0_0_12px_rgba(251,191,36,0.9)]" />
            )}
            {obj.kind === 'lotus' && (
              <span className="absolute -inset-0.5 rounded-full ring-2 ring-pink-300 bg-pink-300/20 shadow-[0_0_14px_rgba(244,114,182,0.9)] animate-pulse" />
            )}
            {obj.kind === 'fish' && (
              <span className="absolute -inset-0.5 rounded-full ring-1 ring-red-300/60 bg-red-500/10" />
            )}

            <span
              className={`relative text-2xl sm:text-3xl filter drop-shadow-[0_3px_4px_rgba(0,0,0,0.55)] ${
                obj.kind === 'log' ? 'scale-105' : ''
              }`}
            >
              {obj.icon}
            </span>

            {obj.kind === 'golden' && (
              <span className="absolute -top-2 -right-1.5 text-[10px] font-black text-amber-200 [text-shadow:0_1px_3px_#000]">
                ×2
              </span>
            )}
          </div>
        ))}

        {/* Floating Score / Effect Popups */}
        {popups.map((p) => (
          <div
            key={p.id}
            className={`absolute z-40 pointer-events-none font-heading font-black text-xs sm:text-sm whitespace-nowrap [text-shadow:0_2px_4px_rgba(0,0,0,0.9)] ${
              p.tone === 'gold'
                ? 'text-amber-300'
                : p.tone === 'bad'
                ? 'text-red-300'
                : p.tone === 'warn'
                ? 'text-orange-200'
                : p.tone === 'boost'
                ? 'text-pink-200'
                : 'text-emerald-200'
            }`}
            style={{ transform: `translate(${p.x}px, ${p.y}px)` }}
          >
            <span className="inline-block anim-river-popup">{p.text}</span>
          </div>
        ))}
      </div>

      {/* Bottom Dock: Feedback Banner + Compact Arcade D-Pad */}
      <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-2.5">
        <div
          className={`flex-1 w-full px-3.5 py-2.5 rounded-xl text-center sm:text-left text-xs sm:text-sm font-semibold border transition-all ${
            tipMessage.type === 'ok'
              ? 'bg-emerald-950/85 border-emerald-400 text-emerald-200'
              : tipMessage.type === 'bad'
              ? 'bg-red-950/85 border-red-400 text-red-200'
              : tipMessage.type === 'warn'
              ? 'bg-amber-950/85 border-amber-400 text-amber-100'
              : 'bg-slate-900/85 border-amber-400/50 text-amber-200'
          }`}
        >
          <p>{tipMessage.text}</p>
          <span className="text-[10px] text-slate-300/85 block mt-0.5">
            Toca o arrastra en el agua, usa WASD/flechas o el control direccional.
          </span>
        </div>

        {/* Compact Tactile Arcade D-Pad */}
        <div className="grid grid-cols-3 gap-1.5 w-36 shrink-0">
            <div />
            <button
              type="button"
              aria-label="Mover arriba"
              onPointerDown={startDir('up')}
              onPointerUp={stopDir('up')}
              onPointerLeave={stopDir('up')}
              onPointerCancel={stopDir('up')}
              className="h-10 rounded-xl bg-slate-800 active:bg-amber-500 border-2 border-amber-400 text-amber-200 active:text-slate-950 flex items-center justify-center font-bold text-base shadow-md active:translate-y-0.5 transition-all touch-none cursor-pointer"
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
              className="h-10 rounded-xl bg-slate-800 active:bg-amber-500 border-2 border-amber-400 text-amber-200 active:text-slate-950 flex items-center justify-center font-bold text-base shadow-md active:translate-y-0.5 transition-all touch-none cursor-pointer"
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
              className="h-10 rounded-xl bg-slate-800 active:bg-amber-500 border-2 border-amber-400 text-amber-200 active:text-slate-950 flex items-center justify-center font-bold text-base shadow-md active:translate-y-0.5 transition-all touch-none cursor-pointer"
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
              className="h-10 rounded-xl bg-slate-800 active:bg-amber-500 border-2 border-amber-400 text-amber-200 active:text-slate-950 flex items-center justify-center font-bold text-base shadow-md active:translate-y-0.5 transition-all touch-none cursor-pointer"
            >
              ▶
            </button>
          </div>
      </div>
    </div>
  );
};
