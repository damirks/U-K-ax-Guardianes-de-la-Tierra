import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import {
  CheckCircle2,
  XCircle,
  RotateCcw,
  ArrowLeft,
  HeartCrack,
  Sparkles,
  Flame,
} from 'lucide-react';
import { CompanionCharacter, NarrationLang, VocabWord } from '../types';
import { UNIQUE_DICTIONARY } from '../data/dictionary';
import { soundService } from '../services/sound';
import { ParticleBurst } from './ParticleBurst';
import { NPCAvatar } from './NPCAvatar';

interface VocabModalProps {
  npcName: string;
  levelVocab?: VocabWord[];
  failureReason?: string;
  attemptsLeft?: number;
  language: NarrationLang;
  companion?: CompanionCharacter;
  onContinue: (unlockedWord?: VocabWord) => void;
  onRevive?: (unlockedWord?: VocabWord) => void;
  onBackToMap?: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export const VocabModal: React.FC<VocabModalProps> = ({
  npcName,
  levelVocab = [],
  failureReason,
  attemptsLeft = 3,
  language,
  companion,
  onContinue,
  onRevive,
  onBackToMap,
}) => {
  const [targetWord, setTargetWord] = useState<VocabWord | null>(null);
  const [options, setOptions] = useState<string[]>([]);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [spriteFailed, setSpriteFailed] = useState(false);

  // Smooth side-to-side animated patrol for the companion character
  const stageRef = useRef<HTMLDivElement>(null);
  const moverRef = useRef<HTMLDivElement>(null);
  const flipRef = useRef<HTMLDivElement>(null);

  const effectiveFailureReason =
    failureReason ||
    (language === 'es'
      ? 'Te has quedado sin vidas en este santuario.'
      : 'You ran out of hearts in this sanctuary.');

  useEffect(() => {
    // Pick words from the official dictionary
    const validWords = UNIQUE_DICTIONARY.filter(
      (w) => w.maya && w.es && w.es.length > 2 && w.es.length <= 50
    );

    // Prioritize words related to the level or random from dictionary
    const pool = levelVocab.length > 0 ? [...levelVocab, ...validWords] : validWords;
    const target = pool[Math.floor(Math.random() * pool.length)] || validWords[0];

    // Generate 3 unique distractors from the dictionary
    const otherMeanings = Array.from(
      new Set(
        validWords
          .map((w) => w.es)
          .filter((e) => e.toLowerCase().trim() !== target.es.toLowerCase().trim())
      )
    );

    const shuffledOthers = otherMeanings.sort(() => Math.random() - 0.5).slice(0, 3);
    const opts = [target.es, ...shuffledOthers].sort(() => Math.random() - 0.5);

    setTargetWord(target);
    setOptions(opts);
    setSelectedOption(null);
    setIsAnswered(false);
  }, [levelVocab, language, npcName]);

  useEffect(() => {
    if (!companion) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      if (moverRef.current) moverRef.current.style.transform = 'translate3d(36%, 0, 0)';
      if (flipRef.current) flipRef.current.style.transform = 'scaleX(1)';
      return;
    }

    let rafId = 0;
    let x = 14;
    let dir: 1 | -1 = 1;
    let lastTs = performance.now();
    const speedPxPerSec = 44;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;

      const stage = stageRef.current;
      const mover = moverRef.current;
      const flip = flipRef.current;

      if (stage && mover && flip) {
        const spriteW = mover.offsetWidth || 68;
        const maxX = Math.max(18, stage.clientWidth - spriteW - 10);
        x += dir * speedPxPerSec * dt;

        if (x >= maxX) {
          x = maxX;
          dir = -1;
        } else if (x <= 10) {
          x = 10;
          dir = 1;
        }

        mover.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`;
        flip.style.transform = `scaleX(${dir})`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [companion?.id]);

  const handleSelectOption = (opt: string) => {
    if (isAnswered || !targetWord) return;
    setIsAnswered(true);
    setSelectedOption(opt);

    if (opt.toLowerCase().trim() === targetWord.es.toLowerCase().trim()) {
      soundService.playSuccess();
    } else {
      soundService.playError();
    }
  };

  if (!targetWord) return null;

  const isCorrectChoice =
    selectedOption &&
    targetWord &&
    selectedOption.toLowerCase().trim() === targetWord.es.toLowerCase().trim();

  const guideIntro = companion
    ? language === 'es'
      ? companion.retryLineEs ||
        'Responde esta palabra sagrada en maaya t\'aan para recuperar fuerzas.'
      : companion.retryLineEn ||
        'Answer this sacred maaya t\'aan word to regain your strength.'
    : language === 'es'
    ? 'Responde la palabra maya para recuperar fuerzas.'
    : 'Answer the Maya word question to regain strength.';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto"
    >
      {/* Warm ember & emerald backdrop glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(245,158,11,0.22),rgba(16,185,129,0.12)_45%,transparent_75%)]"
      />

      {isAnswered && isCorrectChoice && <ParticleBurst variant="burst" />}

      <motion.div
        initial={{ opacity: 0, scale: 0.88, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-lg max-h-[94dvh] overflow-y-auto overflow-x-hidden rounded-3xl border-3 border-amber-400/90 bg-gradient-to-b from-[#1a3424] via-[#0e2116] to-[#06120b] shadow-[0_0_65px_rgba(245,158,11,0.28)] text-center text-slate-100 flex flex-col select-none my-auto"
      >
        {/* Top Mayan Stepped Gold Accent Strip */}
        <div
          aria-hidden="true"
          className="h-2 w-full bg-gradient-to-r from-amber-600 via-yellow-300 to-emerald-400 shrink-0"
        />

        <div className="p-4 sm:p-5 flex flex-col items-center gap-3">
          {/* Header Banner + Attempts Remaining */}
          <div className="w-full flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-red-500/20 border border-red-400/60">
              <HeartCrack className="w-4 h-4 text-red-400 animate-pulse shrink-0" />
              <span className="font-pixel text-[9px] sm:text-[10px] text-amber-200 uppercase tracking-wide">
                {language === 'es' ? '¡Has perdido tus vidas!' : 'Out of Hearts!'}
              </span>
            </div>

            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-950/85 border border-amber-400/50 text-[11px] font-semibold text-amber-200">
              <Flame className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              <span className="tabular-nums">
                {language === 'es'
                  ? `Intentos: ${attemptsLeft}/3`
                  : `Tries: ${attemptsLeft}/3`}
              </span>
            </div>
          </div>

          <p className="w-full text-xs text-slate-200/90 bg-black/30 px-3 py-1.5 rounded-xl border border-white/10 line-clamp-2">
            {effectiveFailureReason}
          </p>

          {/* Animated Companion Encouragement Stage */}
          <div className="w-full rounded-2xl border-2 border-emerald-500/55 bg-gradient-to-r from-[#092116] via-[#0d2a1c] to-[#0a2318] p-2.5 sm:p-3 flex flex-col sm:flex-row items-center gap-3 shadow-inner">
            {companion && !spriteFailed ? (
              <div
                ref={stageRef}
                className="relative w-full sm:w-32 h-20 rounded-xl bg-gradient-to-b from-[#071911] to-[#113723] border border-amber-400/40 overflow-hidden shrink-0"
              >
                <span
                  aria-hidden="true"
                  className="anim-firefly-1 absolute top-2.5 left-4 w-1.5 h-1.5 rounded-full bg-amber-300 shadow-[0_0_8px_#fde047]"
                />
                <span
                  aria-hidden="true"
                  className="anim-firefly-2 absolute top-3.5 right-4 w-1.5 h-1.5 rounded-full bg-emerald-300 shadow-[0_0_8px_#6ee7b7]"
                />
                <div
                  aria-hidden="true"
                  className="absolute bottom-0 inset-x-0 h-2.5 bg-gradient-to-t from-amber-950 via-emerald-800 to-emerald-500/70 border-t border-emerald-300/40"
                />
                <div
                  ref={moverRef}
                  className="absolute bottom-1 left-0 w-16 h-16 flex items-end justify-center will-change-transform"
                >
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-1/2 w-10 h-1.5 rounded-full bg-black/60 blur-[1px] anim-companion-shadow"
                  />
                  <div ref={flipRef} className="w-full h-full flex items-end justify-center">
                    <img
                      src={companion.sprite}
                      alt={companion.name}
                      referrerPolicy="no-referrer"
                      onError={() => setSpriteFailed(true)}
                      className="w-16 h-16 object-contain drop-shadow-[0_4px_6px_rgba(0,0,0,0.8)] anim-companion-walk"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <NPCAvatar variant="guide" name={npcName || 'Ixchel'} size="sm" speaking />
            )}

            <div className="flex-1 text-center sm:text-left min-w-0">
              <div className="flex items-center justify-center sm:justify-start gap-1.5 mb-0.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="font-pixel text-[9px] text-amber-300 uppercase tracking-wider">
                  {companion
                    ? `${companion.name} · ${language === 'es' ? 'Prueba Maya' : 'Maya Trial'}`
                    : `${language === 'es' ? 'Sabiduría de' : 'Wisdom of'} ${npcName || 'Ixchel'}`}
                </span>
              </div>
              <p className="text-xs text-emerald-100/95 leading-snug font-medium">
                “{guideIntro}”
              </p>
            </div>
          </div>

          {/* Illuminated Mayan Stela Word Tablet */}
          <div className="relative w-full overflow-hidden rounded-2xl border-2 border-amber-400/90 bg-gradient-to-br from-[#3e260c] via-[#5c3614] to-[#2e1a07] p-3.5 sm:p-4 shadow-[inset_0_2px_0_rgba(254,240,138,0.4),0_8px_22px_rgba(0,0,0,0.55)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(251,191,36,0.22),transparent_70%)]"
            />
            <div className="relative flex flex-col items-center">
              <span className="font-pixel text-[8px] sm:text-[9px] text-amber-300 uppercase tracking-widest mb-1">
                {language === 'es'
                  ? "✦ Palabra Sagrada en Maaya T'aan ✦"
                  : "✦ Sacred Maaya T'aan Word ✦"}
              </span>
              <div className="font-pixel text-xl sm:text-2xl text-yellow-100 drop-shadow-[0_3px_0_rgba(43,19,6,0.95)] flex items-center justify-center gap-2.5 my-1">
                <span>«{targetWord.maya}»</span>
                {targetWord.img && (
                  <span className="text-2xl sm:text-3xl drop-shadow-md">{targetWord.img}</span>
                )}
              </div>
              <span className="text-xs font-heading font-bold text-amber-200/95 mt-0.5">
                {language === 'es' ? '¿Qué significa esta palabra?' : 'What does this word mean?'}
              </span>
            </div>
          </div>

          {/* 2x2 Tactile Carved Answer Options */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full">
            {options.map((opt, idx) => {
              const isSelected = selectedOption === opt;
              const isCorrect = opt.toLowerCase().trim() === targetWord.es.toLowerCase().trim();
              const letter = OPTION_LETTERS[idx] || String(idx + 1);

              let cardStyle =
                'bg-gradient-to-b from-[#133522] to-[#0b2115] border-emerald-500/60 hover:border-amber-400 hover:-translate-y-0.5 hover:shadow-[0_6px_18px_rgba(251,191,36,0.22)] text-slate-100';
              let badgeStyle = 'bg-emerald-950 border-emerald-400/60 text-amber-300';

              if (isAnswered) {
                if (isCorrect) {
                  cardStyle =
                    'bg-gradient-to-b from-emerald-600 to-emerald-800 border-emerald-300 text-white font-bold ring-2 ring-emerald-300/70 shadow-lg';
                  badgeStyle = 'bg-emerald-950 border-emerald-200 text-emerald-300';
                } else if (isSelected) {
                  cardStyle =
                    'bg-gradient-to-b from-red-800 to-red-950 border-red-400 text-red-100 font-bold shadow-lg';
                  badgeStyle = 'bg-red-950 border-red-300 text-red-300';
                } else {
                  cardStyle = 'bg-[#06130c]/70 border-slate-800 text-slate-500 opacity-45';
                  badgeStyle = 'bg-slate-900 border-slate-700 text-slate-500';
                }
              }

              return (
                <button
                  key={opt}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => handleSelectOption(opt)}
                  className={`p-3 rounded-2xl border-2 font-heading font-semibold text-xs sm:text-sm text-left transition-all cursor-pointer shadow-md flex items-center justify-between gap-2 min-h-[50px] ${cardStyle}`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-7 h-7 rounded-lg border font-pixel text-[10px] flex items-center justify-center shrink-0 ${badgeStyle}`}
                    >
                      {letter}
                    </span>
                    <span className="line-clamp-2 leading-snug">{opt}</span>
                  </div>
                  {isAnswered && isCorrect && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-200 shrink-0" />
                  )}
                  {isAnswered && isSelected && !isCorrect && (
                    <XCircle className="w-4 h-4 text-red-200 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Feedback & Actions */}
          {isAnswered && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full flex flex-col gap-2.5 pt-1"
            >
              <div
                className={`p-2.5 rounded-2xl text-xs font-semibold border-2 text-center leading-snug shadow-inner ${
                  isCorrectChoice
                    ? 'bg-emerald-950/90 border-emerald-400 text-emerald-200'
                    : 'bg-amber-950/90 border-amber-400/80 text-amber-200'
                }`}
              >
                {isCorrectChoice ? (
                  <div className="flex flex-col gap-0.5">
                    <span>
                      ✨ {language === 'es' ? '¡Excelente sabiduría!' : 'Great wisdom!'}{' '}
                      <strong>«{targetWord.maya}»</strong> = <strong>{targetWord.es}</strong>.
                    </span>
                    {attemptsLeft > 0 && onRevive && (
                      <span className="text-[11px] font-bold text-amber-300">
                        {language === 'es'
                          ? '⏱️ ¡Segunda oportunidad! Continúas con +30 segundos extra y corazones restaurados.'
                          : '⏱️ Second chance! Resume right here with +30 extra seconds and restored hearts.'}
                      </span>
                    )}
                  </div>
                ) : (
                  <span>
                    💡 <strong>«{targetWord.maya}»</strong> {language === 'es' ? 'significa' : 'means'}{' '}
                    <strong>{targetWord.es}</strong>.
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  if (isCorrectChoice && attemptsLeft > 0 && onRevive) {
                    onRevive(targetWord);
                  } else {
                    onContinue(isCorrectChoice ? targetWord : undefined);
                  }
                }}
                className={`btn-pixel w-full py-3 text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-lg ${
                  isCorrectChoice && attemptsLeft > 0 && onRevive
                    ? 'btn-pixel-emerald card-shimmer'
                    : 'btn-pixel-gold card-shimmer'
                }`}
              >
                <RotateCcw className="w-4 h-4" />
                <span>
                  {isCorrectChoice && attemptsLeft > 0 && onRevive
                    ? language === 'es'
                      ? 'Continuar nivel (+30s extra) ▶'
                      : 'Resume level (+30s extra) ▶'
                    : attemptsLeft <= 0
                      ? language === 'es'
                        ? 'Continuar'
                        : 'Continue'
                      : language === 'es'
                        ? 'Volver a intentar desde el inicio'
                        : 'Retry stage from start'}
                </span>
              </button>

              {onBackToMap && (
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    onBackToMap();
                  }}
                  className="flex items-center justify-center gap-1.5 py-1.5 text-xs text-slate-400 hover:text-emerald-300 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{language === 'es' ? 'Regresar al mapa' : 'Back to map'}</span>
                </button>
              )}
            </motion.div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};
