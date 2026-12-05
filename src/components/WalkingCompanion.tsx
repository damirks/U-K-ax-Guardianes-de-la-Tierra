import React, { useEffect, useRef, useState } from 'react';
import { RefreshCw, Sparkles, Lightbulb } from 'lucide-react';
import { CompanionCharacter, NarrationLang } from '../types';
import { soundService } from '../services/sound';

interface WalkingCompanionProps {
  companion: CompanionCharacter;
  language: NarrationLang;
  variant?: 'stage' | 'intro';
  className?: string;
}

export const WalkingCompanion: React.FC<WalkingCompanionProps> = ({
  companion,
  language,
  variant = 'stage',
  className = '',
}) => {
  const tips = language === 'es' ? companion.tipsEs : companion.tipsEn;
  const role = language === 'es' ? companion.roleEs : companion.roleEn;

  const [tipIndex, setTipIndex] = useState(0);
  const [imgFailed, setImgFailed] = useState(false);

  // Reset tip index & fallback state when level/companion changes
  useEffect(() => {
    setTipIndex(0);
    setImgFailed(false);
  }, [companion.id]);

  // Continuous side-to-side patrolling loop using GPU compositor transform only
  const trackRef = useRef<HTMLDivElement>(null);
  const moverRef = useRef<HTMLDivElement>(null);
  const flipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      if (moverRef.current) moverRef.current.style.transform = 'translate3d(10px, 0, 0)';
      if (flipRef.current) flipRef.current.style.transform = 'scaleX(1)';
      return;
    }

    let rafId = 0;
    let x = 8;
    let dir: 1 | -1 = 1;
    let lastTs = performance.now();
    const speedPxPerSec = variant === 'intro' ? 48 : 56;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;

      const track = trackRef.current;
      const mover = moverRef.current;
      const flip = flipRef.current;

      if (track && mover && flip) {
        const spriteW = mover.offsetWidth || 64;
        const maxX = Math.max(12, track.clientWidth - spriteW - 8);

        x += dir * speedPxPerSec * dt;
        if (x >= maxX) {
          x = maxX;
          dir = -1;
        } else if (x <= 8) {
          x = 8;
          dir = 1;
        }

        mover.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`;
        flip.style.transform = `scaleX(${dir})`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [companion.id, variant]);

  const currentTip = tips[tipIndex] || '';

  const handleNextTip = () => {
    soundService.playClick();
    const nextIdx = (tipIndex + 1) % Math.max(1, tips.length);
    setTipIndex(nextIdx);
  };

  if (variant === 'intro') {
    return (
      <div
        className={`w-full rounded-2xl bg-gradient-to-r from-emerald-950/90 via-slate-900/95 to-emerald-950/90 border border-emerald-500/45 p-3 shadow-inner flex flex-col gap-2 ${className}`}
      >
        <div className="flex items-center justify-between gap-2 text-left">
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="font-pixel text-[9px] sm:text-[10px] text-amber-300 truncate">
              {companion.name}
            </span>
            <span className="text-[11px] text-emerald-300/90 truncate">· {role}</span>
          </div>
          <span className="text-[10px] font-semibold text-slate-400 shrink-0">
            {language === 'es' ? 'Guía en movimiento' : 'Live Guide'}
          </span>
        </div>

        {/* Dedicated Ground Patrol Track */}
        <div
          ref={trackRef}
          onClick={handleNextTip}
          role="button"
          tabIndex={0}
          aria-label={
            language === 'es'
              ? `Toca a ${companion.name} para ver otro consejo`
              : `Tap ${companion.name} for another tip`
          }
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleNextTip();
            }
          }}
          className="relative w-full h-22 rounded-xl bg-gradient-to-b from-sky-950/40 via-emerald-950/60 to-emerald-900/80 border border-emerald-500/30 overflow-hidden cursor-pointer select-none"
        >
          {/* Mossy pixel ground strip */}
          <div
            aria-hidden="true"
            className="absolute bottom-0 inset-x-0 h-3.5 bg-gradient-to-t from-amber-950 via-emerald-800 to-emerald-600/80 border-t border-emerald-400/50"
          />

          {/* Moving character container */}
          <div
            ref={moverRef}
            className="absolute bottom-2 left-0 w-18 h-18 flex items-end justify-center will-change-transform"
          >
            <span
              aria-hidden="true"
              className="absolute bottom-0 left-1/2 w-11 h-2 rounded-full bg-black/55 blur-[1px] anim-companion-shadow"
            />
            <div ref={flipRef} className="w-full h-full flex items-end justify-center">
              {!imgFailed ? (
                <img
                  src={companion.sprite}
                  alt={`${companion.name} - ${role}`}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="h-18 w-18 object-contain drop-shadow-[0_4px_6px_rgba(0,0,0,0.65)] anim-companion-walk"
                />
              ) : (
                <span className="text-4xl anim-companion-walk">🧭</span>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Stage Variant:
  // - Mobile Portrait (< 900px): Ultra-compact vertical full-width card (~95px tall) so HUD + minigame + walking companion all fit cleanly in portrait mode
  // - PC (>= 900px): Dedicated vertical companion panel in the right column beside the minigame
  return (
    <aside
      aria-label={language === 'es' ? 'Compañero guía del minijuego' : 'Minigame companion guide'}
      className={`w-full rounded-2xl bg-gradient-to-br from-[#0b2519]/95 via-slate-900/95 to-[#092016]/95 border-2 border-emerald-500/50 shadow-xl p-2 sm:p-2.5 min-[900px]:p-3.5 flex flex-col gap-1.5 min-[900px]:gap-3 ${className}`}
    >
      {/* Header Row: Name, Role & Tip Counter + Mobile Next Tip Button */}
      <div className="flex items-center justify-between gap-2 text-left border-b border-emerald-500/25 pb-1.5 min-[900px]:pb-2">
        <div className="min-w-0 flex flex-col gap-0.5">
          <div className="flex items-center gap-1.5 min-w-0">
            <Sparkles className="w-3 h-3 min-[900px]:w-3.5 min-[900px]:h-3.5 text-amber-400 shrink-0" />
            <span className="font-pixel text-[9px] sm:text-[10px] min-[900px]:text-[11px] text-amber-300 truncate">
              {companion.name}
            </span>
            <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-full bg-emerald-950/90 border border-emerald-500/40 text-emerald-300 tabular-nums shrink-0">
              {tipIndex + 1}/{tips.length}
            </span>
          </div>
          <span className="text-[10px] sm:text-[11px] min-[900px]:text-xs text-emerald-300/90 font-semibold truncate">
            {role}
          </span>
        </div>

        {/* Compact Next Tip button on Mobile Portrait (< 900px) */}
        <button
          type="button"
          onClick={handleNextTip}
          className="min-[900px]:hidden flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-950/90 hover:bg-emerald-900 border border-emerald-400/50 text-emerald-200 text-[11px] font-heading font-bold transition-colors cursor-pointer whitespace-nowrap min-h-[30px] shrink-0"
        >
          <RefreshCw className="w-3 h-3 shrink-0" />
          <span>{language === 'es' ? 'Consejo' : 'Tip'}</span>
        </button>
      </div>

      {/* Animated Patrol Stage (Slim full-width trail on mobile portrait; tall showcase on PC sidebar) */}
      <div
        ref={trackRef}
        onClick={handleNextTip}
        role="button"
        tabIndex={0}
        aria-label={
          language === 'es'
            ? `Toca a ${companion.name} para ver otro consejo`
            : `Tap ${companion.name} for another tip`
        }
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleNextTip();
          }
        }}
        className="landscape-companion-track min-[900px]:order-2 order-3 relative w-full h-[52px] sm:h-[60px] min-[900px]:h-[155px] xl:h-[175px] rounded-xl bg-gradient-to-b from-[#071a22]/90 via-[#0a271b]/95 to-[#103826] border border-emerald-400/40 overflow-hidden cursor-pointer select-none shadow-inner"
      >
        <span
          aria-hidden="true"
          className="hidden min-[900px]:block absolute top-2.5 left-4 w-1.5 h-1.5 rounded-full bg-amber-300/80 shadow-[0_0_8px_#fde047] animate-pulse"
        />
        <span
          aria-hidden="true"
          className="hidden min-[900px]:block absolute top-5 right-5 w-1.5 h-1.5 rounded-full bg-emerald-300/80 shadow-[0_0_8px_#6ee7b7] animate-pulse"
        />

        <span
          aria-hidden="true"
          className="hidden min-[900px]:inline-flex items-center gap-1 absolute top-2 right-2 px-2 py-0.5 rounded-full bg-slate-950/75 border border-emerald-500/35 text-[9px] text-emerald-200/85 font-semibold pointer-events-none"
        >
          {language === 'es' ? 'Guía activo' : 'Active guide'}
        </span>

        {/* Mossy Jungle Ground */}
        <div
          aria-hidden="true"
          className="absolute bottom-0 inset-x-0 h-2.5 min-[900px]:h-4 bg-gradient-to-t from-amber-950 via-emerald-800 to-emerald-500/70 border-t border-emerald-400/50"
        />

        {/* Patrolling Character Sprite */}
        <div
          ref={moverRef}
          className="absolute bottom-1 min-[900px]:bottom-2 left-0 w-11 h-11 sm:w-13 sm:h-13 min-[900px]:w-24 min-[900px]:h-24 xl:w-28 xl:h-28 flex items-end justify-center will-change-transform"
        >
          <span
            aria-hidden="true"
            className="absolute bottom-0 left-1/2 w-7 sm:w-8 min-[900px]:w-16 h-1.5 min-[900px]:h-2 rounded-full bg-black/60 blur-[1px] anim-companion-shadow"
          />
          <div ref={flipRef} className="w-full h-full flex items-end justify-center">
            {!imgFailed ? (
              <img
                src={companion.sprite}
                alt={`${companion.name} - ${role}`}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-11 h-11 sm:w-13 sm:h-13 min-[900px]:w-24 min-[900px]:h-24 xl:w-28 xl:h-28 object-contain drop-shadow-[0_4px_6px_rgba(0,0,0,0.75)] anim-companion-walk"
              />
            ) : (
              <span className="text-3xl min-[900px]:text-6xl anim-companion-walk">🧭</span>
            )}
          </div>
        </div>
      </div>

      {/* Tip Speech Bubble + Desktop Next Tip Action */}
      <div className="landscape-companion-tip min-[900px]:order-3 order-2 flex flex-col gap-2 text-left">
        <div className="rounded-xl bg-slate-950/75 border border-emerald-500/30 px-2.5 py-1.5 min-[900px]:p-3 flex flex-col justify-center">
          <div className="hidden min-[900px]:flex items-center gap-1.5 text-[11px] font-bold text-amber-300 mb-1">
            <Lightbulb className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>
              {language === 'es' ? 'Consejo del guardián' : 'Guardian tip'}
            </span>
          </div>
          <p className="text-[11px] sm:text-xs min-[900px]:text-[13px] text-slate-100 font-heading font-medium leading-snug min-[900px]:leading-relaxed">
            “{currentTip}”
          </p>
        </div>

        {/* Desktop Next Tip button (>= 900px) */}
        <button
          type="button"
          onClick={handleNextTip}
          className="hidden min-[900px]:flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-950/90 hover:bg-emerald-900 border border-emerald-400/50 hover:border-emerald-300 text-emerald-200 text-xs font-heading font-bold transition-colors cursor-pointer whitespace-nowrap min-h-[38px]"
        >
          <RefreshCw className="w-3.5 h-3.5 shrink-0" />
          <span>{language === 'es' ? 'Otro consejo' : 'Next tip'}</span>
        </button>
      </div>
    </aside>
  );
};
