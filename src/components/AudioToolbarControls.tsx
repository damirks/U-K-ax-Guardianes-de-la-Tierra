import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Home, Volume2, VolumeX, SlidersHorizontal, Globe, RotateCw } from 'lucide-react';
import { NarrationLang } from '../types';
import { soundService } from '../services/sound';
import {
  toggleScreenOrientation,
  getManualRotateMessage,
  getLockedRotateMessage,
} from '../utils/orientation';

interface AudioToolbarControlsProps {
  language: NarrationLang;
  onChangeLanguage: (lang: NarrationLang) => void;
  musicVolume: number;
  onChangeMusicVolume: (volume: number) => void;
  isMuted: boolean;
  onToggleMute: () => void;
  onReturnHome?: () => void;
  compact?: boolean;
}

export const AudioToolbarControls: React.FC<AudioToolbarControlsProps> = ({
  language,
  onChangeLanguage,
  musicVolume,
  onChangeMusicVolume,
  isMuted,
  onToggleMute,
  onReturnHome,
  compact = false,
}) => {
  const [showVolumePopover, setShowVolumePopover] = useState(false);
  const [rotateToast, setRotateToast] = useState<string | null>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const handleRotateScreen = async () => {
    soundService.playClick();
    const result = await toggleScreenOrientation();
    const message =
      result.status === 'locked'
        ? getLockedRotateMessage(result.target, language)
        : getManualRotateMessage(result.target, language);
    setRotateToast(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setRotateToast(null);
      toastTimerRef.current = null;
    }, result.status === 'locked' ? 2000 : 3800);
  };

  useEffect(() => {
    if (!showVolumePopover) return;
    const handleOutside = (e: PointerEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setShowVolumePopover(false);
      }
    };
    window.addEventListener('pointerdown', handleOutside);
    return () => window.removeEventListener('pointerdown', handleOutside);
  }, [showVolumePopover]);

  const volumePct = isMuted ? 0 : Math.round(musicVolume * 100);

  return (
    <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
      {/* Return to Initial Screen Button */}
      {onReturnHome && (
        <button
          type="button"
          onClick={() => {
            soundService.playClick();
            onReturnHome();
          }}
          title={language === 'es' ? 'Volver a la pantalla de inicio' : 'Return to home screen'}
          aria-label={language === 'es' ? 'Volver a la pantalla de inicio' : 'Return to home screen'}
          className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-amber-200 border border-amber-400/45 hover:border-amber-400 text-xs font-heading font-bold transition-colors cursor-pointer shrink-0 whitespace-nowrap min-h-[38px]"
        >
          <Home className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span className={compact ? 'hidden md:inline' : 'hidden sm:inline'}>
            {language === 'es' ? 'Inicio' : 'Home'}
          </span>
        </button>
      )}

      {/* Bilingual Text Translation Switcher (ES / EN) */}
      <div
        role="group"
        aria-label={language === 'es' ? 'Idioma de textos y guía' : 'Text and guide language'}
        className="inline-flex items-center p-0.5 rounded-xl bg-slate-900/90 border border-emerald-500/45 shrink-0 min-h-[38px]"
      >
        <Globe className="w-3.5 h-3.5 text-emerald-400 ml-1.5 mr-1 hidden sm:block shrink-0" />
        <button
          type="button"
          onClick={() => {
            soundService.playClick();
            onChangeLanguage('es');
          }}
          className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap min-h-[30px] ${
            language === 'es'
              ? 'bg-emerald-500 text-slate-950 shadow-sm'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          ES
        </button>
        <button
          type="button"
          onClick={() => {
            soundService.playClick();
            onChangeLanguage('en');
          }}
          className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap min-h-[30px] ${
            language === 'en'
              ? 'bg-amber-400 text-slate-950 shadow-sm'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          EN
        </button>
      </div>

      {/* Music Volume Control (Desktop inline slider + Mobile compact popover) */}
      <div className="relative flex items-center gap-1.5" ref={popoverRef}>
        <div className="hidden lg:flex items-center gap-2 px-2.5 py-1 rounded-xl bg-slate-900/90 border border-emerald-500/40 min-h-[38px]">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={
              isMuted
                ? language === 'es'
                  ? 'Activar música'
                  : 'Unmute music'
                : language === 'es'
                ? 'Silenciar música'
                : 'Mute music'
            }
            className="text-amber-300 hover:text-amber-200 cursor-pointer shrink-0 flex items-center justify-center"
          >
            {isMuted || musicVolume === 0 ? (
              <VolumeX className="w-4 h-4 text-red-400" />
            ) : (
              <Volume2 className="w-4 h-4 text-amber-300" />
            )}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={isMuted ? 0 : musicVolume}
            onChange={(e) => onChangeMusicVolume(parseFloat(e.target.value))}
            aria-label={language === 'es' ? 'Volumen de la música' : 'Music volume'}
            className="w-16 xl:w-20 accent-amber-400 cursor-pointer h-1.5 bg-slate-700 rounded-lg"
          />
          <span className="text-[10px] font-mono text-amber-200 tabular-nums w-8 text-right">
            {volumePct}%
          </span>
        </div>

        {/* Mobile / Tablet compact rotate, volume popover trigger + quick mute */}
        <div className="flex lg:hidden items-center gap-1">
          <button
            type="button"
            onClick={handleRotateScreen}
            title={language === 'es' ? 'Girar pantalla (vertical / horizontal)' : 'Rotate screen (portrait / landscape)'}
            aria-label={language === 'es' ? 'Girar pantalla' : 'Rotate screen'}
            className="p-2 rounded-xl bg-slate-900/90 border border-emerald-500/45 text-emerald-300 hover:border-amber-400 hover:text-amber-300 transition-colors cursor-pointer min-h-[38px] min-w-[38px] flex items-center justify-center"
          >
            <RotateCw className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setShowVolumePopover((v) => !v)}
            aria-label={language === 'es' ? 'Ajustar volumen de música' : 'Adjust music volume'}
            className="p-2 rounded-xl bg-slate-900/90 border border-emerald-500/45 text-amber-300 hover:border-amber-400 transition-colors cursor-pointer min-h-[38px] min-w-[38px] flex items-center justify-center"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={
              isMuted
                ? language === 'es'
                  ? 'Activar sonido'
                  : 'Unmute sound'
                : language === 'es'
                ? 'Silenciar sonido'
                : 'Mute sound'
            }
            className="p-2 rounded-xl bg-slate-900/90 border border-emerald-500/45 text-amber-300 hover:border-amber-400 transition-colors cursor-pointer min-h-[38px] min-w-[38px] flex items-center justify-center"
          >
            {isMuted || musicVolume === 0 ? (
              <VolumeX className="w-4 h-4 text-red-400" />
            ) : (
              <Volume2 className="w-4 h-4 text-amber-300" />
            )}
          </button>
        </div>

        {showVolumePopover && (
          <div className="lg:hidden absolute right-0 top-11 z-50 w-56 p-3 rounded-2xl bg-slate-900/95 border-2 border-amber-400/80 shadow-2xl backdrop-blur-md flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs font-heading font-bold text-amber-200">
              <span>{language === 'es' ? 'Volumen música' : 'Music volume'}</span>
              <span className="font-mono text-amber-300 tabular-nums">{volumePct}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={isMuted ? 0 : musicVolume}
              onChange={(e) => onChangeMusicVolume(parseFloat(e.target.value))}
              aria-label={language === 'es' ? 'Volumen de la música' : 'Music volume'}
              className="w-full accent-amber-400 cursor-pointer h-2 bg-slate-700 rounded-lg"
            />
          </div>
        )}
      </div>

      {rotateToast &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="status"
            aria-live="polite"
            className="anim-orient-toast fixed bottom-4 left-1/2 z-[120] max-w-[min(92vw,360px)] px-3.5 py-2 rounded-xl bg-slate-950/95 border-2 border-amber-400/80 text-amber-100 text-xs font-heading font-semibold shadow-2xl backdrop-blur-md flex items-center gap-2 pointer-events-none"
          >
            <RotateCw className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span>{rotateToast}</span>
          </div>,
          document.body
        )}
    </div>
  );
};
