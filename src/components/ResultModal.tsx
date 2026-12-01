import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, RotateCcw, CheckCircle2, Sparkles, ShieldAlert } from 'lucide-react';
import { CompanionCharacter, NarrationLang } from '../types';
import { soundService } from '../services/sound';
import { ParticleBurst } from './ParticleBurst';

interface ResultModalProps {
  won: boolean;
  message: string;
  attemptsLeft: number;
  isGrandFinale: boolean;
  language: NarrationLang;
  companion?: CompanionCharacter;
  onRetry: () => void;
  onContinue: () => void;
  onBackToMap: () => void;
}

export const ResultModal: React.FC<ResultModalProps> = ({
  won,
  message,
  attemptsLeft,
  isGrandFinale,
  language,
  companion,
  onRetry,
  onContinue,
  onBackToMap,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  // Smooth side-to-side animated patrol & celebration inside the modal stage
  const trackRef = useRef<HTMLDivElement>(null);
  const moverRef = useRef<HTMLDivElement>(null);
  const flipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!companion) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      if (moverRef.current) moverRef.current.style.transform = 'translate3d(42%, 0, 0)';
      if (flipRef.current) flipRef.current.style.transform = 'scaleX(1)';
      return;
    }

    let rafId = 0;
    let x = 24;
    let dir: 1 | -1 = 1;
    let lastTs = performance.now();
    const speedPxPerSec = won ? 74 : 46;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;

      const track = trackRef.current;
      const mover = moverRef.current;
      const flip = flipRef.current;

      if (track && mover && flip) {
        const spriteW = mover.offsetWidth || 88;
        const maxX = Math.max(24, track.clientWidth - spriteW - 14);
        x += dir * speedPxPerSec * dt;

        if (x >= maxX) {
          x = maxX;
          dir = -1;
        } else if (x <= 14) {
          x = 14;
          dir = 1;
        }

        mover.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`;
        flip.style.transform = `scaleX(${dir})`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [companion?.id, won]);

  const headline = won
    ? isGrandFinale
      ? language === 'es'
        ? '¡Todos los Santuarios Protegidos!'
        : 'All Sanctuaries Protected!'
      : language === 'es'
      ? '¡Santuario Superado con Éxito!'
      : 'Sanctuary Completed!'
    : language === 'es'
    ? '¡Intento Terminado!'
    : 'Attempt Finished!';

  const companionSpeech = companion
    ? won
      ? language === 'es'
        ? companion.victoryLineEs || message
        : companion.victoryLineEn || message
      : language === 'es'
      ? companion.retryLineEs || message
      : companion.retryLineEn || message
    : message;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto"
    >
      {/* Dramatic Atmospheric Backdrop Glow */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 ${
          won
            ? 'bg-[radial-gradient(circle_at_50%_45%,rgba(251,191,36,0.24),rgba(16,185,129,0.1)_45%,transparent_75%)]'
            : 'bg-[radial-gradient(circle_at_50%_45%,rgba(239,68,68,0.18),transparent_70%)]'
        }`}
      />

      {won && <ParticleBurst variant="burst" />}

      <motion.div
        initial={{ opacity: 0, scale: 0.84, y: 26 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
        className={`relative w-full max-w-lg max-h-[92vh] overflow-y-auto overflow-x-hidden p-5 sm:p-6 rounded-3xl text-center text-slate-100 flex flex-col items-center my-auto shadow-2xl border-3 ${
          won
            ? 'bg-gradient-to-b from-[#153523] via-[#0b1f15] to-[#050f0a] border-amber-400 shadow-[0_0_70px_rgba(251,191,36,0.35)]'
            : 'bg-gradient-to-b from-[#2b1416] via-[#170c0f] to-[#090608] border-red-400/70 shadow-[0_0_60px_rgba(239,68,68,0.28)]'
        }`}
      >
        {/* Top Mayan Banner Stamp */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full border font-pixel text-[9px] uppercase tracking-widest mb-3 ${
            won
              ? 'bg-amber-400/20 border-amber-300/70 text-amber-200'
              : 'bg-red-500/20 border-red-400/60 text-red-200'
          }`}
        >
          {won ? (
            <>
              <Sparkles className="w-3 h-3 text-amber-300" />
              <span>
                {isGrandFinale
                  ? language === 'es'
                    ? 'Hazaña Legendaria'
                    : 'Legendary Feat'
                  : language === 'es'
                  ? 'Misión Cumplida'
                  : 'Mission Accomplished'}
              </span>
              <Sparkles className="w-3 h-3 text-amber-300" />
            </>
          ) : (
            <>
              <ShieldAlert className="w-3 h-3 text-red-300" />
              <span>{language === 'es' ? 'Desafío Interrumpido' : 'Challenge Paused'}</span>
            </>
          )}
        </motion.div>

        {/* Animated Companion Celebration / Patrol Stage */}
        {companion ? (
          <div className="w-full mb-3.5 flex flex-col items-center">
            <div
              ref={trackRef}
              className={`relative w-full h-[132px] sm:h-[148px] rounded-2xl border-2 overflow-hidden shadow-inner ${
                won
                  ? 'bg-gradient-to-b from-[#0b2b1d] via-[#0e3524] to-[#13462c] border-amber-300/65'
                  : 'bg-gradient-to-b from-[#1e1013] via-[#140b0d] to-[#0e0708] border-red-400/40'
              }`}
            >
              {/* Spinning victory starburst rays behind character */}
              {won && (
                <div
                  aria-hidden="true"
                  className="anim-rays-spin absolute -top-12 left-1/2 -translate-x-1/2 w-56 h-56 rounded-full opacity-40 pointer-events-none"
                  style={{
                    background:
                      'conic-gradient(from 0deg, transparent 0deg, rgba(251,191,36,0.45) 20deg, transparent 40deg, transparent 90deg, rgba(52,211,153,0.4) 110deg, transparent 130deg, transparent 180deg, rgba(251,191,36,0.45) 200deg, transparent 220deg, transparent 270deg, rgba(52,211,153,0.4) 290deg, transparent 310deg)',
                    filter: 'blur(2px)',
                  }}
                />
              )}

              {/* Twinkling celebratory fireflies */}
              <span
                aria-hidden="true"
                className="anim-firefly-1 absolute top-4 left-8 w-2 h-2 rounded-full bg-amber-300 shadow-[0_0_10px_#fde047]"
              />
              <span
                aria-hidden="true"
                className="anim-firefly-2 absolute top-6 right-10 w-2 h-2 rounded-full bg-emerald-300 shadow-[0_0_10px_#6ee7b7]"
              />

              {/* Mossy jungle floor */}
              <div
                aria-hidden="true"
                className={`absolute bottom-0 inset-x-0 h-4 border-t ${
                  won
                    ? 'bg-gradient-to-t from-amber-950 via-emerald-800 to-emerald-500/80 border-emerald-300/60'
                    : 'bg-gradient-to-t from-stone-950 via-stone-800 to-amber-900/60 border-amber-500/40'
                }`}
              />

              {/* Moving Companion Sprite */}
              <div
                ref={moverRef}
                className="absolute bottom-2 left-0 w-24 h-24 sm:w-28 sm:h-28 flex items-end justify-center will-change-transform"
              >
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 left-1/2 w-16 h-2 rounded-full bg-black/60 blur-[1px] anim-companion-shadow"
                />
                <div ref={flipRef} className="w-full h-full flex items-end justify-center">
                  {!imgFailed ? (
                    <img
                      src={companion.sprite}
                      alt={companion.name}
                      referrerPolicy="no-referrer"
                      onError={() => setImgFailed(true)}
                      className={`w-24 h-24 sm:w-28 sm:h-28 object-contain drop-shadow-[0_6px_8px_rgba(0,0,0,0.75)] ${
                        won ? 'anim-companion-excited' : 'anim-companion-walk'
                      }`}
                    />
                  ) : (
                    <span className="text-5xl anim-companion-excited">
                      {won ? '🌟' : '🍂'}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Companion Name Tag */}
            <div className="-mt-3.5 relative z-10 inline-flex items-center gap-1.5 px-3.5 py-1 rounded-xl bg-slate-950 border-2 border-amber-400 shadow-lg">
              <span className="font-pixel text-[9px] sm:text-[10px] text-amber-300">
                {companion.name}
              </span>
              <span className="text-[11px] text-emerald-300 font-semibold">
                · {language === 'es' ? companion.roleEs : companion.roleEn}
              </span>
            </div>
          </div>
        ) : (
          <div className="relative flex items-center justify-center w-24 h-24 mb-3">
            <span className={`text-5xl ${won ? 'anim-dramatic-slam' : 'anim-leaf-sway'}`}>
              {won ? (isGrandFinale ? '🏆' : '🌟') : '🍂'}
            </span>
          </div>
        )}

        {/* Headline */}
        <motion.h3
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.16 }}
          className={`font-pixel text-sm sm:text-base mb-2.5 leading-snug ${
            won ? 'text-amber-200 drop-shadow-[0_2px_8px_rgba(251,191,36,0.45)]' : 'text-red-200'
          }`}
        >
          {headline}
        </motion.h3>

        {/* Cool Companion Speech Bubble + Summary */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.22 }}
          className={`p-3.5 rounded-2xl text-xs sm:text-sm text-slate-100 mb-5 w-full leading-relaxed border text-left flex flex-col gap-2 ${
            won
              ? 'bg-[#071910]/90 border-emerald-400/50'
              : 'bg-black/50 border-red-400/40'
          }`}
        >
          <p className="font-heading font-bold text-amber-200 text-sm leading-snug">
            “{companionSpeech}”
          </p>
          <p className="text-xs text-slate-300 border-t border-white/10 pt-2">
            {message}
          </p>
          {!won && (
            <p className="text-amber-300 font-semibold font-pixel text-[10px]">
              {language === 'es'
                ? `Oportunidades restantes: ${attemptsLeft} de 3`
                : `Attempts left: ${attemptsLeft} of 3`}
            </p>
          )}
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.28 }}
          className="flex flex-col gap-2.5 w-full"
        >
          {won ? (
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                onContinue();
              }}
              className="btn-pixel btn-pixel-gold card-shimmer w-full py-3.5 text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-lg"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {isGrandFinale
                  ? language === 'es'
                    ? 'Ver Gran Celebración Final 🏆'
                    : 'View Grand Final Celebration 🏆'
                  : language === 'es'
                  ? 'Continuar al Mapa de Escenarios ▶'
                  : 'Continue to Stage Map ▶'}
              </span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  onRetry();
                }}
                className="btn-pixel btn-pixel-gold card-shimmer w-full py-3.5 text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-lg"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{language === 'es' ? 'Volver a intentar nivel' : 'Retry stage'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  onBackToMap();
                }}
                className="flex items-center justify-center gap-2 py-2 text-xs text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{language === 'es' ? 'Volver a escenarios' : 'Back to stages'}</span>
              </button>
            </>
          )}
        </motion.div>
      </motion.div>
    </motion.div>
  );
};
