import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Mail,
  Instagram,
  Facebook,
  RotateCcw,
  GraduationCap,
  Lock,
  CheckCircle2,
  ChevronRight,
  User,
  Sparkles,
  MessageSquare,
  RefreshCw,
  Trophy,
  Play,
  Compass,
  X,
  AlertTriangle,
  BookOpen,
  Search,
} from 'lucide-react';
import { LevelConfig, NarrationLang, PlayerProfile, VocabWord } from '../types';
import { ACHIEVEMENTS } from '../data/achievements';
import { DICTIONARY } from '../data/dictionary';
import { soundService } from '../services/sound';
import { NPCAvatar } from './NPCAvatar';
import { AudioToolbarControls } from './AudioToolbarControls';

interface MapSelectScreenProps {
  levels: LevelConfig[];
  completed: Record<string, boolean>;
  attemptsUsed: Record<string, number>;
  playerProfile: PlayerProfile;
  unlockedAchievements: string[];
  allGlossary: VocabWord[];
  onUpdateProfile: (profile: PlayerProfile) => void;
  onResetProgress: () => void;
  onSelectLevel: (levelIndex: number) => void;
  onStartQuiz: () => void;
  onReturnHome: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  language: NarrationLang;
  onChangeLanguage: (lang: NarrationLang) => void;
  musicVolume: number;
  onChangeMusicVolume: (volume: number) => void;
}

const AVATAR_OPTIONS = ['🧑🏽‍🌾', '🧝🏽', '🧑🏽', '👩🏽‍🌾', '🧒🏽', '🐆'];

const MAYAN_NPC_QUOTES = [
  {
    quote:
      "¡Bix a beel, noble Guardián! Cada palabra que aprendes en maaya t'aan mantiene encendido el fuego sagrado de nuestros abuelos.",
    quoteEn:
      "Bix a beel, noble Guardian! Every word you learn in maaya t'aan keeps the sacred wisdom of our ancestors alive.",
    tag: 'Lengua Maya',
    tagEn: 'Maya Language',
  },
  {
    quote:
      "La Madre Tierra (Lu'um) no nos pertenece; nosotros pertenecemos a ella. Cuidar cada rincón del monte (K'áax) es honrar la vida.",
    quoteEn:
      "Mother Earth (Lu'um) does not belong to us; we belong to her. Protecting every corner of the forest (K'áax) honors life.",
    tag: "Cuidado de Lu'um",
    tagEn: "Care for Lu'um",
  },
  {
    quote:
      "El agua (Ja') de los cenotes es la sangre del Mayab. Protege los ríos para que los peces (kay) naden en aguas limpias.",
    quoteEn:
      "The water (Ja') of the cenotes is the lifeblood of Mayab. Protect our rivers so fish (kay) swim in crystal waters.",
    tag: "Protección del Ja'",
    tagEn: "Protecting Ja'",
  },
  {
    quote:
      "Sembrar un árbol (Che') es dar tributo a la sagrada Ceiba (Ya'ax che'), el árbol cósmico que sostiene el cielo y la tierra.",
    quoteEn:
      "Planting a tree (Che') honors the sacred Ceiba (Ya'ax che'), the cosmic tree connecting sky and earth.",
    tag: 'Reforestación',
    tagEn: 'Reforestation',
  },
  {
    quote:
      "El jaguar (Báalam) y las especies del K'áax son nuestros hermanos. Cuidar su hábitat es preservar el equilibrio del mundo.",
    quoteEn:
      "The jaguar (Báalam) and forest wildlife are our kin. Protecting their habitat keeps nature in balance.",
    tag: 'Fauna del Monte',
    tagEn: 'Forest Wildlife',
  },
  {
    quote:
      "El maaya t'aan nació del viento (iik'), del trueno (cháak) y del canto de las aves (ch'íich'). ¡Pronúncialo con orgullo!",
    quoteEn:
      "Maaya t'aan was born from the wind (iik'), thunder (cháak), and birdsong (ch'íich'). Speak it with pride!",
    tag: 'Voz Ancestral',
    tagEn: 'Ancestral Voice',
  },
  {
    quote:
      "¡Ko'one'ex! Avanza con valentía por los 9 santuarios. Con cada reto superado, la selva recupera su esplendor.",
    quoteEn:
      "Ko'one'ex! Step boldly through all 9 sanctuaries. With every challenge won, the jungle blooms anew.",
    tag: 'Ánimo de Guardián',
    tagEn: 'Guardian Spirit',
  },
];

type DictFilter = 'sanctuaries' | 'learned' | 'dictionary';

export const MapSelectScreen: React.FC<MapSelectScreenProps> = ({
  levels,
  completed,
  attemptsUsed,
  playerProfile,
  unlockedAchievements = [],
  allGlossary = [],
  onUpdateProfile,
  onResetProgress,
  onSelectLevel,
  onStartQuiz,
  onReturnHome,
  isMuted,
  onToggleMute,
  language,
  onChangeLanguage,
  musicVolume,
  onChangeMusicVolume,
}) => {
  const [activeTab, setActiveTab] = useState<0 | 1 | 2 | 3>(0);
  const [showContact, setShowContact] = useState(false);
  const [showAchievementsModal, setShowAchievementsModal] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [nameInput, setNameInput] = useState(playerProfile.name || '');
  const [npcInput, setNpcInput] = useState(playerProfile.npcGuide || 'Ixchel');
  const [avatarChoice, setAvatarChoice] = useState(playerProfile.avatar || '🧑🏽‍🌾');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [bgFailed, setBgFailed] = useState(false);

  // Dictionary section state (Tab 3 + Word of the Day spotlight)
  const [dictQuery, setDictQuery] = useState('');
  const [dictFilter, setDictFilter] = useState<DictFilter>('dictionary');
  const [selectedLetter, setSelectedLetter] = useState<string | null>(null);
  const [spotlightIndex, setSpotlightIndex] = useState(0);

  // NPC dialogue cycle state + speaking animation
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const speakTimeoutRef = useRef<number | null>(null);

  // Fallback tracker for peeking companion sprites inside sanctuary cards
  const [failedPeekerSprites, setFailedPeekerSprites] = useState<Record<string, boolean>>({});

  useEffect(() => {
    soundService.init();
    if (!isMuted) {
      soundService.playJungleAmbience();
    }
    return () => {
      soundService.stopJungleAmbience();
    };
  }, [isMuted]);

  useEffect(() => {
    const quoteTimer = setInterval(() => {
      setQuoteIndex((prev) => (prev + 1) % MAYAN_NPC_QUOTES.length);
    }, 11000);
    return () => {
      clearInterval(quoteTimer);
      if (speakTimeoutRef.current) window.clearTimeout(speakTimeoutRef.current);
    };
  }, []);

  // Build unique Sanctuary Vocabulary list for Diccionario
  const sanctuaryWords = useMemo(() => {
    const map = new Map<string, VocabWord>();
    levels.forEach((lvl) => {
      lvl.vocab.forEach((w) => {
        if (!map.has(w.maya)) {
          map.set(w.maya, {
            ...w,
            category: language === 'es' ? lvl.name : lvl.nameEn,
          });
        }
      });
    });
    return Array.from(map.values());
  }, [levels, language]);

  // Combined complete Maya dictionary (all DICTIONARY entries + any extra sanctuary words)
  const fullDictionaryWords = useMemo(() => {
    const existingKeys = new Set(DICTIONARY.map((w) => w.maya.trim().toLowerCase()));
    const extraSanctuaryWords = sanctuaryWords.filter(
      (w) => !existingKeys.has(w.maya.trim().toLowerCase())
    );
    return [...DICTIONARY, ...extraSanctuaryWords];
  }, [sanctuaryWords]);

  const normalizeInitial = (word: string) => {
    const first = word
      .trim()
      .charAt(0)
      .toUpperCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    return first;
  };

  const activeDictionarySource = useMemo(() => {
    return dictFilter === 'sanctuaries'
      ? sanctuaryWords
      : dictFilter === 'learned'
      ? allGlossary
      : fullDictionaryWords;
  }, [dictFilter, sanctuaryWords, allGlossary, fullDictionaryWords]);

  const availableLetters = useMemo(() => {
    const set = new Set<string>();
    activeDictionarySource.forEach((w) => {
      const ch = normalizeInitial(w.maya);
      if (ch >= 'A' && ch <= 'Z') set.add(ch);
    });
    return Array.from(set).sort();
  }, [activeDictionarySource]);

  const featuredWord = sanctuaryWords[spotlightIndex % Math.max(1, sanctuaryWords.length)];

  const filteredDictWords = useMemo(() => {
    const cleanQ = dictQuery.trim().toLowerCase();
    return activeDictionarySource.filter((w) => {
      if (selectedLetter && normalizeInitial(w.maya) !== selectedLetter) {
        return false;
      }
      if (!cleanQ) return true;
      const maya = w.maya.toLowerCase();
      const es = w.es.toLowerCase();
      const en = (w.en || '').toLowerCase();
      return maya.includes(cleanQ) || es.includes(cleanQ) || en.includes(cleanQ);
    });
  }, [activeDictionarySource, dictQuery, selectedLetter]);

  const currentQuote = MAYAN_NPC_QUOTES[quoteIndex];
  const currentQuoteText = language === 'es' ? currentQuote.quote : currentQuote.quoteEn;

  const handleNextQuote = () => {
    soundService.playClick();
    const nextIdx = (quoteIndex + 1) % MAYAN_NPC_QUOTES.length;
    setQuoteIndex(nextIdx);
    setIsSpeaking(true);
    if (speakTimeoutRef.current) window.clearTimeout(speakTimeoutRef.current);
    speakTimeoutRef.current = window.setTimeout(() => setIsSpeaking(false), 750);
  };

  const isLevelUnlocked = (idx: number) => {
    if (idx === 0) return true;
    return levels.slice(0, idx).every((l) => !!completed[l.id]);
  };

  const guardianName =
    playerProfile.name?.trim() || (language === 'es' ? 'Guardián' : 'Guardian');
  const completedCount = levels.filter((l) => completed[l.id]).length;
  const nextLevelIndex = levels.findIndex((l) => !completed[l.id]);
  const nextLevel = nextLevelIndex >= 0 ? levels[nextLevelIndex] : null;
  const progressPct = Math.round((completedCount / levels.length) * 100);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = nameInput.trim().slice(0, 22);
    if (!cleanName) return;
    soundService.playSuccess();
    onUpdateProfile({
      ...playerProfile,
      name: cleanName,
      avatar: avatarChoice,
      npcGuide: npcInput.trim().slice(0, 22) || 'Ixchel',
    });
    setIsEditingProfile(false);
  };

  return (
    <div className="relative min-h-[100dvh] w-full bg-[#04140d] text-slate-100 flex flex-col items-center pb-8 pt-4 px-3 sm:px-5 select-none overflow-x-hidden">
      {/* FULL-BLEED MAYAN VALLEY PIXEL-ART BACKDROP + READABILITY SCRIM */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
        {!bgFailed ? (
          <img
            src="./assets/scenes/map_mayan_valley_scene.jpg"
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setBgFailed(true)}
            className="w-full h-full object-cover object-center opacity-45"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-b from-[#091f16] via-[#05140e] to-[#020906]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-[#04130c]/75 via-[#04130c]/55 to-[#020906]/90" />

        {/* Floating Animated Butterflies & Glowing Fireflies */}
        <span className="anim-butterfly-glide absolute top-[12%] left-[7%] text-2xl sm:text-3xl opacity-80 drop-shadow-[0_3px_8px_rgba(251,191,36,0.5)]">
          🦋
        </span>
        <span
          className="anim-butterfly-1 absolute top-[19%] right-[11%] text-xl sm:text-2xl opacity-75 drop-shadow-[0_3px_8px_rgba(52,211,153,0.5)]"
          style={{ animationDelay: '0.9s' }}
        >
          🦋
        </span>
        <span
          className="anim-butterfly-2 absolute top-[52%] left-[4%] text-lg sm:text-2xl opacity-70 drop-shadow-[0_3px_8px_rgba(251,191,36,0.45)]"
          style={{ animationDelay: '1.8s' }}
        >
          🦋
        </span>
        <span
          className="anim-butterfly-1 absolute bottom-[28%] right-[6%] text-xl sm:text-2xl opacity-75 drop-shadow-[0_3px_8px_rgba(56,189,248,0.45)]"
          style={{ animationDelay: '2.4s' }}
        >
          🦋
        </span>
        <span
          className="anim-butterfly-glide absolute bottom-[12%] left-[18%] text-lg opacity-65 hidden sm:inline-block"
          style={{ animationDelay: '3.6s' }}
        >
          🦋
        </span>

        {/* Glowing Fireflies (Luciérnagas) */}
        <span className="anim-map-firefly absolute top-[18%] left-[14%] w-2.5 h-2.5 rounded-full bg-amber-300 shadow-[0_0_14px_#fde047]" />
        <span
          className="anim-map-firefly absolute top-[34%] left-[5%] w-2 h-2 rounded-full bg-lime-300 shadow-[0_0_12px_#bef264]"
          style={{ animationDelay: '0.8s' }}
        />
        <span
          className="anim-map-firefly absolute top-[46%] left-[12%] w-1.5 h-1.5 rounded-full bg-emerald-300 shadow-[0_0_12px_#6ee7b7]"
          style={{ animationDelay: '1.4s' }}
        />
        <span
          className="anim-firefly-1 absolute top-[26%] right-[16%] w-2 h-2 rounded-full bg-yellow-200 shadow-[0_0_14px_#fef08a]"
          style={{ animationDelay: '0.5s' }}
        />
        <span
          className="anim-map-firefly absolute top-[36%] right-[8%] w-2.5 h-2.5 rounded-full bg-amber-300 shadow-[0_0_14px_#fde047]"
          style={{ animationDelay: '2.1s' }}
        />
        <span
          className="anim-firefly-2 absolute top-[62%] right-[12%] w-2 h-2 rounded-full bg-lime-200 shadow-[0_0_12px_#d9f99d]"
          style={{ animationDelay: '1.1s' }}
        />
        <span
          className="anim-map-firefly absolute bottom-[22%] left-[22%] w-2.5 h-2.5 rounded-full bg-amber-200 shadow-[0_0_14px_#fde047]"
          style={{ animationDelay: '3.1s' }}
        />
        <span
          className="anim-firefly-3 absolute bottom-[16%] right-[24%] w-2 h-2 rounded-full bg-emerald-300 shadow-[0_0_12px_#6ee7b7]"
          style={{ animationDelay: '1.7s' }}
        />
        <span
          className="anim-map-firefly absolute bottom-[36%] left-[44%] w-1.5 h-1.5 rounded-full bg-yellow-300 shadow-[0_0_12px_#fde047]"
          style={{ animationDelay: '2.6s' }}
        />
        <span
          className="anim-firefly-1 absolute top-[72%] left-[9%] w-2 h-2 rounded-full bg-amber-300 shadow-[0_0_14px_#fbbf24]"
          style={{ animationDelay: '2.9s' }}
        />
      </div>

      {/* Mayan stepped top accent bar */}
      <div className="fixed top-0 inset-x-0 h-1.5 bg-gradient-to-r from-amber-500 via-emerald-400 to-amber-500 z-50 pointer-events-none shadow-md" />

      {/* ======================================================================
          3-ZONE NAVIGATION HEADER BAR
          ====================================================================== */}
      <header className="relative z-20 w-full max-w-6xl flex flex-wrap lg:flex-nowrap items-center justify-between gap-2 pb-3 mb-4 border-b border-emerald-700/60">
        {/* Left: Brand & Sanctuary Subtitle */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-600 to-amber-600 p-0.5 shadow-md shrink-0">
            <div className="w-full h-full rounded-[10px] bg-slate-950 flex items-center justify-center">
              <Compass className="w-4 h-4 text-amber-300" />
            </div>
          </div>
          <div className="min-w-0">
            <span className="font-pixel text-[10px] sm:text-xs text-amber-300 uppercase tracking-wider block truncate drop-shadow">
              U K'áax
            </span>
            <span className="text-[11px] text-emerald-200/90 hidden sm:block truncate">
              {language === 'es' ? 'Aldea Maya de los Guardianes' : 'Mayan Village of Guardians'}
            </span>
          </div>
        </div>

        {/* Center: Overall Sanctuary Progress Meter */}
        <div className="hidden lg:flex items-center gap-3 px-4 py-1.5 rounded-2xl bg-slate-950/85 border border-emerald-500/45 shadow-md backdrop-blur-md">
          <span className="text-[11px] font-semibold text-emerald-200 whitespace-nowrap">
            {language === 'es' ? 'Santuarios:' : 'Sanctuaries:'}{' '}
            <strong className="text-amber-300 font-mono tabular-nums">
              {completedCount}/{levels.length}
            </strong>
          </span>
          <div className="w-28 h-2 rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-400 to-amber-400 transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <span className="text-[10px] font-mono font-bold text-amber-300 tabular-nums">{progressPct}%</span>
        </div>

        {/* Right: Utility Controls + Diccionario shortcut + Logros + Return Home + ES/EN + Music Volume */}
        <div className="flex flex-wrap sm:flex-nowrap items-center justify-end gap-1.5 sm:gap-2 shrink-0 ml-auto">
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              setActiveTab(3);
            }}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl border transition-all text-xs font-heading font-bold whitespace-nowrap cursor-pointer min-h-[38px] ${
              activeTab === 3
                ? 'bg-emerald-500 border-amber-300 text-slate-950 shadow-lg'
                : 'bg-slate-900/90 border-emerald-400/60 text-emerald-200 hover:border-amber-400 hover:bg-slate-800'
            }`}
            title={language === 'es' ? 'Abrir Diccionario Maaya T\'aan' : 'Open Maaya T\'aan Dictionary'}
          >
            <BookOpen className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden lg:inline">{language === 'es' ? 'Diccionario' : 'Dictionary'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              setShowContact(true);
            }}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl bg-slate-900/90 border border-amber-500/45 text-amber-200 hover:border-amber-400 hover:bg-slate-800 transition-colors text-xs font-heading font-bold whitespace-nowrap cursor-pointer min-h-[38px]"
          >
            <Mail className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="hidden xl:inline">{language === 'es' ? 'Contacto' : 'Contact'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              setShowAchievementsModal(true);
            }}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl bg-amber-500/20 border border-amber-400/75 text-amber-200 hover:bg-amber-500/30 transition-all text-xs font-pixel whitespace-nowrap cursor-pointer min-h-[38px]"
            title={language === 'es' ? 'Sagrario de Logros de Guardián' : 'Guardian Achievements'}
          >
            <Trophy className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="text-[10px] sm:text-xs font-bold tabular-nums">
              {unlockedAchievements.length}/{ACHIEVEMENTS.length}
            </span>
          </button>

          <AudioToolbarControls
            language={language}
            onChangeLanguage={onChangeLanguage}
            musicVolume={musicVolume}
            onChangeMusicVolume={onChangeMusicVolume}
            isMuted={isMuted}
            onToggleMute={onToggleMute}
            onReturnHome={onReturnHome}
            compact
          />
        </div>
      </header>

      {/* MAIN CONTENT SHELL */}
      <main className="relative z-10 w-full max-w-6xl flex flex-col gap-5">
        {/* ====================================================================
            2-COLUMN HUB HERO: PROFILE + QUICK PLAY (LEFT) | REAL NPC GUIDE (RIGHT)
            ==================================================================== */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* LEFT: GUARDIAN PROFILE CARD */}
          <div className="lg:col-span-5 rounded-3xl bg-gradient-to-br from-[#0e2d1f]/95 via-[#081d13]/95 to-[#0b271a]/95 border-2 border-emerald-500/50 p-4 sm:p-5 shadow-xl backdrop-blur-md flex flex-col justify-between gap-3.5">
            {isEditingProfile ? (
              <form onSubmit={handleSaveProfile} className="flex flex-col gap-3">
                <div className="flex items-center justify-between border-b border-emerald-500/30 pb-2">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-amber-400" />
                    <h2 className="font-pixel text-[11px] text-amber-300">
                      {language === 'es' ? 'Editar Guardián' : 'Edit Guardian'}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsEditingProfile(false)}
                    className="text-xs text-slate-400 hover:text-amber-300 cursor-pointer"
                  >
                    {language === 'es' ? 'Cancelar' : 'Cancel'}
                  </button>
                </div>

                <div>
                  <label htmlFor="pname" className="block text-[11px] font-semibold text-slate-300 mb-1">
                    {language === 'es' ? 'Tu nombre:' : 'Your name:'}
                  </label>
                  <input
                    id="pname"
                    type="text"
                    maxLength={22}
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-800 border border-emerald-500/60 text-slate-100 text-xs focus:outline-none focus:border-amber-400"
                    required
                  />
                </div>

                <div>
                  <span className="block text-[11px] font-semibold text-slate-300 mb-1">
                    {language === 'es' ? 'Tu avatar:' : 'Your avatar:'}
                  </span>
                  <div className="grid grid-cols-6 gap-1.5">
                    {AVATAR_OPTIONS.map((av) => (
                      <button
                        key={av}
                        type="button"
                        onClick={() => setAvatarChoice(av)}
                        className={`text-xl p-1 rounded-lg border-2 transition-all cursor-pointer ${
                          avatarChoice === av
                            ? 'border-amber-400 bg-amber-400/20 scale-105'
                            : 'border-slate-700 bg-slate-800/60 hover:border-slate-500'
                        }`}
                      >
                        {av}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <NPCAvatar variant="guide" size="xs" name={npcInput} />
                  <div className="flex-1">
                    <label htmlFor="pnpc" className="block text-[11px] font-semibold text-slate-300 mb-0.5">
                      {language === 'es' ? 'Nombre de tu Guía Maya:' : 'Mayan Guide Name:'}
                    </label>
                    <input
                      id="pnpc"
                      type="text"
                      maxLength={22}
                      value={npcInput}
                      onChange={(e) => setNpcInput(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-800 border border-emerald-500/60 text-slate-100 text-xs focus:outline-none focus:border-amber-400"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn-pixel btn-pixel-emerald w-full py-2.5 text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>{language === 'es' ? 'Guardar cambios' : 'Save changes'}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </form>
            ) : (
              <>
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-13 h-13 rounded-2xl bg-emerald-950/80 border-2 border-emerald-400/60 flex items-center justify-center text-3xl shadow-inner shrink-0">
                      {playerProfile.avatar}
                    </div>
                    <div className="min-w-0">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-300/80 block">
                        {language === 'es' ? 'Guardián del Mayab' : 'Guardian of Mayab'}
                      </span>
                      <h2 className="font-heading font-extrabold text-lg text-amber-200 truncate">
                        {playerProfile.name || (language === 'es' ? 'Guardián' : 'Guardian')}
                      </h2>
                      <p className="text-xs text-slate-300 mt-0.5 truncate">
                        <strong className="text-emerald-300 tabular-nums">
                          {completedCount}/{levels.length}
                        </strong>{' '}
                        {language === 'es' ? 'santuarios' : 'sanctuaries'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        setIsEditingProfile(true);
                      }}
                      className="px-2.5 py-1.5 text-[11px] text-amber-300 hover:text-amber-200 font-semibold cursor-pointer rounded-xl bg-slate-900/60 border border-amber-400/35 hover:border-amber-400 transition-colors"
                    >
                      {language === 'es' ? 'Editar' : 'Edit'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        setShowResetConfirm(true);
                      }}
                      title={language === 'es' ? 'Reiniciar progreso' : 'Reset progress'}
                      aria-label={language === 'es' ? 'Reiniciar progreso' : 'Reset progress'}
                      className="p-2 text-slate-400 hover:text-red-400 transition-colors cursor-pointer rounded-xl bg-slate-900/60 border border-slate-700/70 hover:border-red-400/50"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Primary Quick-Launch CTA */}
                <div className="pt-2 border-t border-emerald-500/20 flex items-center justify-between gap-3">
                  {nextLevel ? (
                    <button
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        onSelectLevel(nextLevelIndex);
                      }}
                      className="btn-pixel btn-pixel-gold card-shimmer w-full py-3 px-4 rounded-2xl text-xs flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <Play className="w-4 h-4 shrink-0 fill-current" />
                        <span className="truncate">
                          {language === 'es' ? `Jugar: ${nextLevel.name}` : `Play: ${nextLevel.nameEn}`}
                        </span>
                      </span>
                      <ChevronRight className="w-4 h-4 shrink-0" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        onStartQuiz();
                      }}
                      className="btn-pixel btn-pixel-emerald card-shimmer w-full py-3 px-4 rounded-2xl text-xs flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <GraduationCap className="w-4 h-4 shrink-0" />
                        <span>
                          {language === 'es' ? 'Desafío MayaTets' : 'MayaTets Challenge'}
                        </span>
                      </span>
                      <ChevronRight className="w-4 h-4 shrink-0" />
                    </button>
                  )}
                </div>
              </>
            )}
          </div>

          {/* RIGHT: REAL ILLUSTRATED NPC GUIDE BANNER */}
          <div
            onClick={handleNextQuote}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleNextQuote();
              }
            }}
            className="lg:col-span-7 group rounded-3xl bg-gradient-to-r from-[#123824]/95 via-[#0c2719]/95 to-[#153e28]/95 border-2 border-emerald-500/50 hover:border-emerald-400 p-4 sm:p-5 shadow-xl backdrop-blur-md flex items-center gap-4 cursor-pointer transition-all"
          >
            <div className="flex flex-col items-center shrink-0">
              <div className="relative anim-npc-guide">
                <NPCAvatar
                  variant="guide"
                  size="lg"
                  name={playerProfile.npcGuide || 'Ixchel'}
                  speaking={isSpeaking}
                />
                <span
                  aria-hidden="true"
                  className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 font-pixel text-[8px] text-amber-300 bg-slate-950/95 px-2.5 py-0.5 rounded-full border border-amber-400/80 whitespace-nowrap shadow-md"
                >
                  {playerProfile.npcGuide || 'Ixchel'}
                </span>
              </div>
            </div>

            <div className="flex-1 min-w-0 flex flex-col justify-between gap-2 text-left">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span className="font-pixel text-[9px] sm:text-[10px] text-amber-300 uppercase tracking-wider">
                    {language === 'es' ? 'Guía Ancestral Maya' : 'Ancestral Mayan Guide'}
                  </span>
                </div>
                <span className="text-[10px] font-semibold text-emerald-200 px-2.5 py-0.5 rounded-md bg-emerald-950/90 border border-emerald-500/40 whitespace-nowrap">
                  {language === 'es' ? currentQuote.tag : currentQuote.tagEn}
                </span>
              </div>

              <p className="text-xs sm:text-sm text-slate-100 font-heading font-medium leading-relaxed">
                “{language === 'es' ? `¡${guardianName}! ` : `${guardianName}! `}{currentQuoteText}”
              </p>

              <div className="flex items-center justify-between text-[11px] text-amber-300/85 pt-2 border-t border-emerald-500/20 gap-2 flex-wrap">
                <span className="flex items-center gap-1 tabular-nums">
                  <MessageSquare className="w-3 h-3 text-amber-400" />
                  <span>
                    {language === 'es'
                      ? `Consejo ${quoteIndex + 1}/${MAYAN_NPC_QUOTES.length}`
                      : `Tip ${quoteIndex + 1}/${MAYAN_NPC_QUOTES.length}`}
                  </span>
                </span>
                <span className="flex items-center gap-1 text-amber-300 font-bold">
                  <RefreshCw className="w-3 h-3 text-amber-400 group-hover:rotate-180 transition-transform duration-500" />
                  <span className="hidden sm:inline">
                    {language === 'es' ? 'Toca para otro consejo' : 'Tap for next tip'}
                  </span>
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* ====================================================================
            CLEAN SEGMENTED SECTION TABS (INCLUDING 04. DICCIONARIO)
            ==================================================================== */}
        <nav
          aria-label="Secciones de la aldea"
          className="flex items-center justify-center"
        >
          <div className="inline-flex flex-wrap justify-center gap-1.5 p-1.5 rounded-2xl bg-slate-950/85 border border-emerald-700/60 shadow-inner backdrop-blur-md">
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                setActiveTab(0);
              }}
              className={`px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl font-heading font-bold text-[11px] sm:text-sm transition-all cursor-pointer whitespace-nowrap min-h-[38px] sm:min-h-[40px] ${
                activeTab === 0
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-700 text-white shadow-md'
                  : 'text-emerald-200/80 hover:text-emerald-100 hover:bg-emerald-950/60'
              }`}
            >
              {language === 'es' ? '01. Santuarios 1–6' : '01. Sanctuaries 1–6'}
            </button>

            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                setActiveTab(1);
              }}
              className={`px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl font-heading font-bold text-[11px] sm:text-sm transition-all cursor-pointer whitespace-nowrap min-h-[38px] sm:min-h-[40px] ${
                activeTab === 1
                  ? 'bg-gradient-to-r from-amber-600 to-orange-700 text-white shadow-md'
                  : 'text-emerald-200/80 hover:text-emerald-100 hover:bg-emerald-950/60'
              }`}
            >
              {language === 'es' ? '02. Gran Templo y MayaTets' : '02. Grand Temple & Quiz'}
            </button>

            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                setActiveTab(2);
              }}
              className={`px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl font-heading font-bold text-[11px] sm:text-sm transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap min-h-[38px] sm:min-h-[40px] ${
                activeTab === 2
                  ? 'bg-gradient-to-r from-yellow-600 to-amber-700 text-white shadow-md'
                  : 'text-emerald-200/80 hover:text-emerald-100 hover:bg-emerald-950/60'
              }`}
            >
              <Trophy className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span>
                {language === 'es' ? '03. Logros' : '03. Achievements'} ({unlockedAchievements.length}/{ACHIEVEMENTS.length})
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                setActiveTab(3);
              }}
              className={`px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl font-heading font-bold text-[11px] sm:text-sm transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap min-h-[38px] sm:min-h-[40px] ${
                activeTab === 3
                  ? 'bg-gradient-to-r from-amber-500 to-emerald-600 text-slate-950 font-black shadow-md'
                  : 'text-amber-200/90 hover:text-amber-100 hover:bg-emerald-950/60'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span>{language === 'es' ? '04. Diccionario' : '04. Dictionary'}</span>
            </button>
          </div>
        </nav>

        {/* ====================================================================
            TAB 0 & 1: SANCTUARY LEVEL GRID
            ==================================================================== */}
        {(activeTab === 0 || activeTab === 1) && (
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 w-full">
            {levels.map((lvl, index) => {
              const isVisible = activeTab === 0 ? index < 6 : index >= 6;
              if (!isVisible) return null;

              const unlocked = isLevelUnlocked(index);
              const isDone = !!completed[lvl.id];
              const tries = Math.max(0, 3 - (attemptsUsed[lvl.id] || 0));
              const stageNum = String(index + 1).padStart(2, '0');
              const imgFailed = !!failedImages[lvl.id];

              return (
                <button
                  key={lvl.id}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => {
                    soundService.playClick();
                    onSelectLevel(index);
                  }}
                  className={`group relative text-left p-4 rounded-3xl border-2 transition-all duration-300 overflow-hidden flex flex-col justify-between ${
                    unlocked
                      ? 'mayan-stone-card card-shimmer hover:-translate-y-1 hover:shadow-2xl hover:shadow-emerald-900/50 hover:border-emerald-400/80 cursor-pointer'
                      : 'bg-[#040e09]/85 border-emerald-950/60 opacity-60 cursor-not-allowed'
                  }`}
                >
                  {/* Top metadata row: Stage Index + Status */}
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="font-mono text-[11px] font-bold text-amber-300/90 tracking-wider">
                      {language === 'es' ? `SANTUARIO ${stageNum}` : `SANCTUARY ${stageNum}`}
                    </span>
                    {isDone ? (
                      <span className="px-2.5 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-400/60 text-emerald-300 font-pixel text-[8px] flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>{language === 'es' ? 'Protegido' : 'Protected'}</span>
                      </span>
                    ) : unlocked ? (
                      <span className="text-[11px] text-slate-300 font-semibold">
                        {language === 'es' ? 'Intentos:' : 'Tries:'}{' '}
                        <strong className="text-amber-300 font-mono tabular-nums">{tries}/3</strong>
                      </span>
                    ) : (
                      <span className="text-[11px] text-slate-500 font-semibold flex items-center gap-1">
                        <Lock className="w-3 h-3" /> {language === 'es' ? 'Bloqueado' : 'Locked'}
                      </span>
                    )}
                  </div>

                  {/* Level Artwork Frame + Peeking Companion */}
                  <div className="relative w-full h-36 mb-3 rounded-2xl overflow-hidden bg-gradient-to-b from-[#030e08] via-[#05170e] to-[#04120a] flex items-center justify-center border border-emerald-800/45 group-hover:border-emerald-500/60 transition-colors shadow-inner">
                    {unlocked && !imgFailed ? (
                      <img
                        src={lvl.art}
                        alt={language === 'es' ? lvl.name : lvl.nameEn}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [lvl.id]: true }))
                        }
                        className="w-full h-full object-contain p-2 group-hover:scale-105 transition-transform duration-300 drop-shadow-md"
                      />
                    ) : unlocked && imgFailed ? (
                      <span className="text-5xl">{lvl.icon}</span>
                    ) : (
                      <div className="flex flex-col items-center gap-1.5 text-slate-400">
                        <Lock className="w-8 h-8 text-amber-500/70" />
                        <span className="text-[9px] font-pixel uppercase tracking-widest">
                          {language === 'es' ? 'Supera el nivel anterior' : 'Finish previous stage'}
                        </span>
                      </div>
                    )}

                    {/* Peeking Animated Minigame Companion */}
                    {!failedPeekerSprites[lvl.companion.id] && (
                      <div className="absolute right-1.5 bottom-0.5 flex items-end gap-1 pointer-events-none">
                        {index === nextLevelIndex && (
                          <span className="mb-7 px-2 py-0.5 rounded-lg bg-amber-400 text-slate-950 font-heading font-extrabold text-[10px] shadow-md whitespace-nowrap">
                            {language === 'es'
                              ? `¡Vamos, ${guardianName}!`
                              : `Go, ${guardianName}!`}
                          </span>
                        )}
                        <img
                          src={lvl.companion.sprite}
                          alt={lvl.companion.name}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedPeekerSprites((prev) => ({
                              ...prev,
                              [lvl.companion.id]: true,
                            }))
                          }
                          className={`w-12 h-12 sm:w-14 sm:h-14 object-contain drop-shadow-[0_3px_6px_rgba(0,0,0,0.85)] ${
                            unlocked ? 'anim-companion-walk' : 'opacity-55 grayscale-[45%]'
                          }`}
                        />
                      </div>
                    )}
                  </div>

                  {/* Level Copy */}
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <h3 className="font-heading font-extrabold text-base text-amber-200 group-hover:text-amber-100 truncate">
                        {language === 'es' ? lvl.name : lvl.nameEn}
                      </h3>
                      <span className="text-lg shrink-0" aria-hidden="true">
                        {lvl.icon}
                      </span>
                    </div>
                    <p className="font-heading font-bold text-xs text-emerald-400 mb-1">
                      {language === 'es' ? lvl.minigame : lvl.minigameEn}
                    </p>
                    <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                      {language === 'es' ? lvl.tagline : lvl.taglineEn}
                    </p>
                  </div>

                  {/* Action Footer */}
                  <div className="mt-3 pt-2.5 border-t border-emerald-800/40 flex items-center justify-between text-xs">
                    <span className="text-[11px] text-slate-400 truncate flex items-center gap-1.5">
                      <span>{lvl.companion.name}</span>
                      <span>·</span>
                      <span>
                        {lvl.vocab.length} {language === 'es' ? 'palabras' : 'words'}
                      </span>
                    </span>
                    {unlocked && (
                      <span className="px-3 py-1 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 group-hover:from-emerald-400 group-hover:to-teal-500 text-slate-950 font-bold text-xs shadow-md transition-all flex items-center gap-1 whitespace-nowrap">
                        <span>
                          {isDone
                            ? language === 'es'
                              ? 'Rejugar'
                              : 'Replay'
                            : language === 'es'
                            ? 'Entrar'
                            : 'Play'}
                        </span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </section>
        )}

        {/* EYE-CATCHING DICCIONARIO MAAYA T'AAN CALLOUT BANNER IN TAB 0 */}
        {activeTab === 0 && (
          <section className="w-full p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-[#281b0b]/95 via-[#10291b]/95 to-[#0a2117]/95 border-2 border-amber-400/75 shadow-2xl backdrop-blur-md flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
            <div className="flex flex-col sm:flex-row items-center gap-3.5 min-w-0">
              <div className="p-3 rounded-2xl bg-amber-400/20 text-amber-300 border border-amber-400/50 shrink-0">
                <BookOpen className="w-7 h-7" />
              </div>
              <div className="min-w-0">
                <h3 className="font-pixel text-xs sm:text-sm text-amber-300 mb-1">
                  {language === 'es'
                    ? "Códice y Diccionario · Maaya T'aan"
                    : "Codex & Dictionary · Maaya T'aan"}
                </h3>
                <p className="text-xs text-slate-200/90 leading-relaxed max-w-xl">
                  {language === 'es'
                    ? `Consulta las ${fullDictionaryWords.length} palabras mayas de nuestro diccionario, repasa el vocabulario de cada santuario y colecciona las que descubras.`
                    : `Browse all ${fullDictionaryWords.length} Maya words in our dictionary, review each sanctuary's vocabulary, and collect the words you unlock.`}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap sm:flex-nowrap items-center justify-center gap-2.5 shrink-0">
              {featuredWord && (
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setSpotlightIndex((i) => (i + 1) % Math.max(1, sanctuaryWords.length));
                  }}
                  title={language === 'es' ? 'Toca para ver otra palabra maya' : 'Tap for another Maya word'}
                  className="px-3.5 py-2 rounded-2xl bg-slate-950/85 border border-amber-400/45 hover:border-amber-300 flex items-center gap-2.5 cursor-pointer transition-colors text-left"
                >
                  <span className="text-xl">{featuredWord.img || '🌿'}</span>
                  <div className="min-w-0">
                    <div className="font-heading font-black text-sm text-amber-300 leading-tight">
                      {featuredWord.maya}
                    </div>
                    <div className="text-[11px] text-slate-200 leading-tight">
                      {language === 'en' && featuredWord.en ? featuredWord.en : featuredWord.es}
                    </div>
                  </div>
                  <RefreshCw className="w-3.5 h-3.5 text-amber-300/80 shrink-0 ml-1" />
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setActiveTab(3);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="btn-pixel btn-pixel-gold card-shimmer px-5 py-3 text-xs rounded-xl cursor-pointer whitespace-nowrap flex items-center gap-2"
              >
                <BookOpen className="w-4 h-4 shrink-0" />
                <span>{language === 'es' ? 'Abrir Diccionario' : 'Open Dictionary'}</span>
                <ChevronRight className="w-4 h-4 shrink-0" />
              </button>
            </div>
          </section>
        )}

        {/* MAYATETS QUIZ CARD IN TAB 1 */}
        {activeTab === 1 && (
          <section className="w-full max-w-2xl mx-auto p-5 rounded-3xl bg-gradient-to-r from-purple-950/90 via-slate-900/95 to-emerald-950/90 border-2 border-amber-400/80 shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
            <div className="flex flex-col sm:flex-row items-center gap-3.5">
              <div className="p-3 rounded-2xl bg-purple-500/20 text-amber-300 border border-purple-400/40 shrink-0">
                <GraduationCap className="w-8 h-8" />
              </div>
              <div>
                <h3 className="font-pixel text-xs sm:text-sm text-amber-300 mb-1">
                  MayaTets · Gran Quiz de Vocabulario
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed max-w-md">
                  {language === 'es'
                    ? "Demuestra tu dominio del maaya t'aan con 10 preguntas del diccionario de los sabios mayas."
                    : "Prove your mastery of maaya t'aan with 10 questions from the Mayan sages' dictionary."}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                onStartQuiz();
              }}
              className="btn-pixel btn-pixel-gold px-6 py-3 text-xs rounded-xl cursor-pointer whitespace-nowrap shrink-0"
            >
              {language === 'es' ? 'Comenzar MayaTets' : 'Start MayaTets'}
            </button>
          </section>
        )}

        {/* ====================================================================
            TAB 2: SAGRARIO DE LOGROS
            ==================================================================== */}
        {activeTab === 2 && (
          <section className="w-full flex flex-col items-center gap-5">
            <div className="w-full p-5 rounded-3xl bg-gradient-to-r from-[#173824]/90 via-[#0c2417]/90 to-[#1b3d29]/90 border-2 border-emerald-500/50 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
              <div className="flex items-center gap-3.5">
                <div className="p-3 rounded-2xl bg-emerald-950/70 text-amber-400 border border-emerald-400/40 shrink-0">
                  <Trophy className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="font-heading font-extrabold text-base sm:text-lg text-amber-200">
                    {language === 'es' ? 'Sagrario de Logros del Guardián' : 'Guardian Achievements Hall'}
                  </h3>
                  <p className="text-xs text-slate-300 mt-0.5">
                    {language === 'es'
                      ? 'Supera los desafíos en cada santuario para grabar tu nombre en la historia maya.'
                      : 'Complete challenges in each sanctuary to engrave your name in Mayan history.'}
                  </p>
                </div>
              </div>
              <div className="px-4 py-2 rounded-2xl bg-emerald-950/80 border border-emerald-400/50 text-center shrink-0">
                <span className="font-pixel text-xs text-amber-300 font-bold block tabular-nums">
                  {unlockedAchievements.length} / {ACHIEVEMENTS.length}
                </span>
                <span className="text-[10px] text-emerald-300 font-semibold">
                  {language === 'es' ? 'Desbloqueados' : 'Unlocked'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 w-full">
              {ACHIEVEMENTS.map((ach) => {
                const isUnlocked = unlockedAchievements.includes(ach.id);
                return (
                  <div
                    key={ach.id}
                    className={`p-4 rounded-3xl border-2 transition-all flex items-start gap-3 ${
                      isUnlocked
                        ? 'bg-gradient-to-br from-[#1d3822] via-[#122b1b] to-[#0a1f13] border-emerald-400/70 shadow-lg'
                        : 'bg-[#040e09]/80 border-emerald-950/60 opacity-60'
                    }`}
                  >
                    <div
                      className={`w-12 h-12 shrink-0 rounded-2xl border-2 flex items-center justify-center text-2xl shadow-md ${
                        isUnlocked
                          ? 'bg-gradient-to-b from-amber-400/30 to-emerald-900/50 border-amber-400'
                          : 'bg-slate-900 border-slate-700 text-slate-600'
                      }`}
                    >
                      {isUnlocked ? ach.icon : '🔒'}
                    </div>
                    <div className="flex-1 text-left min-w-0">
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <h4
                          className={`font-pixel text-[11px] truncate ${
                            isUnlocked ? 'text-amber-300' : 'text-slate-400'
                          }`}
                        >
                          {ach.title}
                        </h4>
                        <span className="text-[10px] font-semibold text-amber-300/80 shrink-0">
                          {ach.mayaName}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 leading-snug mb-2">
                        {ach.description}
                      </p>
                      <div className="text-[10px] font-pixel">
                        {isUnlocked ? (
                          <span className="text-emerald-400 flex items-center gap-1 font-bold">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>{language === 'es' ? 'Desbloqueado' : 'Unlocked'}</span>
                          </span>
                        ) : (
                          <span className="text-slate-500 flex items-center gap-1">
                            <Lock className="w-3 h-3" />
                            <span>{language === 'es' ? 'Por superar' : 'Locked'}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* ====================================================================
            TAB 3: DICCIONARIO & CÓDICE MAAYA T'AAN INTERACTIVO
            ==================================================================== */}
        {activeTab === 3 && (
          <section className="w-full flex flex-col gap-4">
            {/* Banner Header */}
            <div className="w-full p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-[#2c1e0c]/95 via-[#11271a]/95 to-[#0b1f15]/95 border-2 border-amber-400/70 shadow-2xl backdrop-blur-md flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
              <div className="flex items-center gap-3.5">
                <div className="p-3 rounded-2xl bg-amber-400/20 text-amber-300 border border-amber-400/50 shrink-0">
                  <BookOpen className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="font-heading font-extrabold text-base sm:text-xl text-amber-200">
                    {language === 'es'
                      ? "Diccionario Ancestral · Maaya T'aan"
                      : "Ancestral Dictionary · Maaya T'aan"}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-200/90 mt-0.5">
                    {language === 'es'
                      ? 'Explora las palabras de los 9 santuarios, consulta las que ya desbloqueaste o busca en el diccionario completo.'
                      : 'Browse words from all 9 sanctuaries, review unlocked words, or search the full Maya dictionary.'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <div className="px-3.5 py-2 rounded-2xl bg-slate-950/85 border border-emerald-500/45 text-center">
                  <span className="font-pixel text-xs text-emerald-300 font-bold block tabular-nums">
                    {allGlossary.length}
                  </span>
                  <span className="text-[10px] text-slate-300 font-semibold">
                    {language === 'es' ? 'Aprendidas' : 'Learned'}
                  </span>
                </div>
                <div className="px-3.5 py-2 rounded-2xl bg-slate-950/85 border border-amber-500/45 text-center">
                  <span className="font-pixel text-xs text-amber-300 font-bold block tabular-nums">
                    {fullDictionaryWords.length}
                  </span>
                  <span className="text-[10px] text-slate-300 font-semibold">
                    {language === 'es' ? 'En Diccionario' : 'In Dictionary'}
                  </span>
                </div>
              </div>
            </div>

            {/* Search & Filter Controls */}
            <div className="p-3.5 rounded-3xl bg-slate-950/85 border border-emerald-600/45 backdrop-blur-md flex flex-col gap-3">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-amber-300 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={dictQuery}
                    onChange={(e) => setDictQuery(e.target.value)}
                    placeholder={
                      language === 'es'
                        ? 'Buscar palabra en maya o español (ej. ja\', báalam, agua)...'
                        : 'Search Maya or English word (e.g. ja\', báalam, water)...'
                    }
                    className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-900 border border-emerald-500/50 text-sm text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-slate-900 border border-emerald-700/50 shrink-0 overflow-x-auto">
                  <button
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      setDictFilter('dictionary');
                      setSelectedLetter(null);
                    }}
                    className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                      dictFilter === 'dictionary'
                        ? 'bg-emerald-500 text-slate-950 shadow'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {language === 'es' ? 'Todas' : 'All'} ({fullDictionaryWords.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      setDictFilter('sanctuaries');
                      setSelectedLetter(null);
                    }}
                    className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                      dictFilter === 'sanctuaries'
                        ? 'bg-emerald-500 text-slate-950 shadow'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {language === 'es' ? 'Santuarios' : 'Sanctuaries'} ({sanctuaryWords.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      setDictFilter('learned');
                      setSelectedLetter(null);
                    }}
                    className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                      dictFilter === 'learned'
                        ? 'bg-amber-400 text-slate-950 shadow'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {language === 'es' ? 'Aprendidas' : 'Learned'} ({allGlossary.length})
                  </button>
                </div>
              </div>

              {/* A–Z Initial Quick Filter + Exact Count */}
              {availableLetters.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-emerald-800/40">
                  <div className="flex flex-wrap items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        setSelectedLetter(null);
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-colors border ${
                        selectedLetter === null
                          ? 'bg-amber-400 text-slate-950 border-amber-300'
                          : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-amber-400/60'
                      }`}
                    >
                      {language === 'es' ? 'Todas A–Z' : 'All A–Z'}
                    </button>
                    {availableLetters.map((letter) => (
                      <button
                        key={letter}
                        type="button"
                        onClick={() => {
                          soundService.playClick();
                          setSelectedLetter((prev) => (prev === letter ? null : letter));
                        }}
                        className={`w-7 h-7 rounded-lg text-[11px] font-bold cursor-pointer transition-colors border flex items-center justify-center ${
                          selectedLetter === letter
                            ? 'bg-emerald-500 text-slate-950 border-emerald-300'
                            : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-emerald-400/60'
                        }`}
                      >
                        {letter}
                      </button>
                    ))}
                  </div>
                  <span className="text-[11px] text-emerald-300 font-semibold tabular-nums">
                    {language === 'es'
                      ? `Mostrando ${filteredDictWords.length} de ${activeDictionarySource.length} palabras`
                      : `Showing ${filteredDictWords.length} of ${activeDictionarySource.length} words`}
                  </span>
                </div>
              )}
            </div>

            {/* Word Cards Grid */}
            {filteredDictWords.length === 0 ? (
              <div className="p-10 rounded-3xl bg-slate-950/80 border border-emerald-700/40 text-center flex flex-col items-center gap-2 text-slate-300">
                <Sparkles className="w-7 h-7 text-amber-400" />
                <p className="text-sm font-semibold">
                  {dictFilter === 'learned' && allGlossary.length === 0
                    ? language === 'es'
                      ? 'Todavía no has desbloqueado palabras en tus misiones. ¡Completa un santuario para coleccionarlas!'
                      : 'No words unlocked yet. Complete a sanctuary mission to collect them!'
                    : language === 'es'
                    ? 'No se encontraron palabras con esa búsqueda.'
                    : 'No matching words found.'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredDictWords.map((w, idx) => (
                  <div
                    key={`${w.maya}-${idx}`}
                    className="mayan-stone-card p-3.5 flex items-center gap-3 text-left hover:border-amber-400/80 transition-colors"
                  >
                    <div className="w-11 h-11 rounded-2xl bg-emerald-950/90 border border-amber-400/45 flex items-center justify-center text-2xl shrink-0 shadow-inner">
                      {w.img || '🌿'}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-heading font-black text-base text-amber-300 truncate">
                        {w.maya}
                      </div>
                      <div className="text-xs sm:text-sm text-slate-100 leading-snug line-clamp-2">
                        {language === 'en' && w.en ? w.en : w.es}
                      </div>
                      {w.category && (
                        <div className="text-[10px] text-emerald-300/85 truncate mt-0.5">
                          {w.category}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      {/* ======================================================================
          RESET PROGRESS CONFIRMATION MODAL (No native window.confirm)
          ====================================================================== */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="relative w-full max-w-md p-6 rounded-3xl bg-slate-900 border-4 border-red-400/80 shadow-2xl text-slate-100 flex flex-col gap-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-red-500/20 text-red-400 border border-red-400/40 shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-pixel text-xs sm:text-sm text-amber-300">
                  {language === 'es' ? '¿Reiniciar Aventura?' : 'Reset Adventure?'}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {language === 'es' ? 'Esta acción no se puede deshacer.' : 'This action cannot be undone.'}
                </p>
              </div>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/75 p-3.5 rounded-2xl border border-slate-800">
              {language === 'es'
                ? 'Se borrarán tu nombre, avatar, santuarios completados y logros guardados para comenzar desde cero.'
                : 'Your name, avatar, completed sanctuaries, and saved achievements will be cleared.'}
            </p>
            <div className="flex items-center gap-2.5 justify-end">
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setShowResetConfirm(false);
                }}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold text-slate-200 cursor-pointer"
              >
                {language === 'es' ? 'Cancelar' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={() => {
                  soundService.playLifeLoss();
                  setShowResetConfirm(false);
                  onResetProgress();
                }}
                className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 border border-red-400 text-xs font-bold text-white cursor-pointer"
              >
                {language === 'es' ? 'Sí, reiniciar' : 'Yes, reset'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================================
          CREATOR CONTACT MODAL
          ====================================================================== */}
      {showContact && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="relative w-full max-w-md p-6 rounded-3xl bg-slate-900 border-4 border-amber-400 shadow-2xl text-slate-100 flex flex-col gap-4 animate-in zoom-in-95 duration-150">
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                setShowContact(false);
              }}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-amber-300 rounded-full hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Cerrar modal"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-amber-400/20 text-amber-400 border border-amber-400/40">
                <Mail className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-pixel text-sm text-amber-300">
                  {language === 'es' ? 'Contacto con Creadores' : 'Creator Contact'}
                </h3>
                <p className="text-xs text-slate-400">
                  {language === 'es' ? '¿Tienes una idea o sugerencia para el juego?' : 'Have an idea or feedback?'}
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/70 p-3.5 rounded-2xl border border-slate-800">
              {language === 'es'
                ? "¡Nos encantará leer tus opiniones para enriquecer los santuarios de U K'áax y la preservación del maaya t'aan!"
                : "We'd love your feedback to enrich the sanctuaries of U K'áax and preserve maaya t'aan!"}
            </p>

            <div className="space-y-2">
              <a
                href="mailto:Kdamir733@gmail.com"
                className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 hover:border-amber-400/60 transition-all text-xs text-sky-400 hover:text-sky-300 font-semibold cursor-pointer"
              >
                <Mail className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Kdamir733@gmail.com</span>
              </a>
              <a
                href="https://www.facebook.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 hover:border-blue-400/60 transition-all text-xs text-sky-400 hover:text-sky-300 font-semibold cursor-pointer"
              >
                <Facebook className="w-4 h-4 text-blue-400 shrink-0" />
                <span>Facebook: Damir Iuit</span>
              </a>
              <a
                href="https://www.instagram.com/dam_iuit/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 hover:border-pink-400/60 transition-all text-xs text-sky-400 hover:text-sky-300 font-semibold cursor-pointer"
              >
                <Instagram className="w-4 h-4 text-pink-400 shrink-0" />
                <span>Instagram: @dam_iuit</span>
              </a>
            </div>

            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                setShowContact(false);
              }}
              className="btn-pixel btn-pixel-gold w-full py-3 text-xs rounded-xl mt-1 cursor-pointer"
            >
              {language === 'es' ? 'Cerrar' : 'Close'}
            </button>
          </div>
        </div>
      )}

      {/* ======================================================================
          DEDICATED SAGRARIO DE LOGROS MODAL
          ====================================================================== */}
      {showAchievementsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-in fade-in duration-150">
          <div className="relative w-full max-w-3xl max-h-[90vh] p-5 sm:p-7 rounded-3xl bg-gradient-to-b from-[#0e2c1c] via-[#071910] to-[#030c07] border-2 border-emerald-500/60 shadow-[0_15px_60px_rgba(4,120,87,0.4)] text-slate-100 flex flex-col animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-4 border-b border-emerald-500/30 mb-4">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-2xl bg-emerald-950/80 text-amber-400 border border-emerald-400/40">
                  <Trophy className="w-6 h-6 sm:w-7 sm:h-7" />
                </div>
                <div>
                  <h3 className="font-heading font-extrabold text-base sm:text-lg text-amber-200">
                    {language === 'es' ? 'Sagrario de Logros del Guardián' : 'Guardian Achievements Hall'}
                  </h3>
                  <p className="text-xs text-emerald-300/80 font-medium">
                    {unlockedAchievements.length} / {ACHIEVEMENTS.length}{' '}
                    {language === 'es' ? 'Desafíos Superados' : 'Unlocked'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setShowAchievementsModal(false);
                }}
                className="p-2 text-slate-400 hover:text-amber-300 rounded-full hover:bg-slate-800 transition-colors cursor-pointer"
                aria-label="Cerrar modal de logros"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="w-full bg-slate-950 p-3 rounded-2xl border border-slate-800 mb-4 flex flex-col gap-1.5 shrink-0">
              <div className="flex justify-between text-xs text-amber-300 font-pixel">
                <span>{language === 'es' ? 'Progreso Sagrado' : 'Sacred Progress'}</span>
                <span>{Math.round((unlockedAchievements.length / ACHIEVEMENTS.length) * 100)}%</span>
              </div>
              <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden border border-amber-500/30">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 via-yellow-400 to-emerald-400 transition-all duration-500 rounded-full"
                  style={{ width: `${(unlockedAchievements.length / ACHIEVEMENTS.length) * 100}%` }}
                />
              </div>
            </div>

            <div className="overflow-y-auto pr-1 flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {ACHIEVEMENTS.map((ach) => {
                const isUnlocked = unlockedAchievements.includes(ach.id);
                return (
                  <div
                    key={ach.id}
                    className={`p-3.5 rounded-2xl border-2 transition-all flex items-start gap-3 ${
                      isUnlocked
                        ? 'bg-gradient-to-br from-[#1d3822] via-[#122b1b] to-[#0a1f13] border-amber-400 shadow-md'
                        : 'bg-slate-950/80 border-slate-800 opacity-60'
                    }`}
                  >
                    <div
                      className={`w-12 h-12 shrink-0 rounded-2xl border-2 flex items-center justify-center text-2xl shadow-inner ${
                        isUnlocked
                          ? 'bg-gradient-to-b from-amber-400/30 to-emerald-900/50 border-amber-400'
                          : 'bg-slate-900 border-slate-700 text-slate-600'
                      }`}
                    >
                      {isUnlocked ? ach.icon : '🔒'}
                    </div>
                    <div className="flex-1 text-left min-w-0">
                      <div className="flex items-center justify-between gap-1 mb-0.5">
                        <h4
                          className={`font-pixel text-[11px] truncate ${
                            isUnlocked ? 'text-amber-300' : 'text-slate-400'
                          }`}
                        >
                          {ach.title}
                        </h4>
                        <span className="font-pixel text-[8px] text-amber-300/80 shrink-0">
                          {ach.mayaName}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-300 leading-snug line-clamp-2 mb-1.5 font-medium">
                        {ach.description}
                      </p>
                      <div className="text-[10px] font-pixel">
                        {isUnlocked ? (
                          <span className="text-emerald-400 flex items-center gap-1 font-bold">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>{language === 'es' ? 'Desbloqueado' : 'Unlocked'}</span>
                          </span>
                        ) : (
                          <span className="text-slate-500 flex items-center gap-1">
                            <Lock className="w-3 h-3" />
                            <span>{language === 'es' ? 'Por desbloquear' : 'Locked'}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-4 border-t border-amber-500/20 mt-3 flex justify-end shrink-0">
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setShowAchievementsModal(false);
                }}
                className="btn-pixel btn-pixel-gold px-6 py-2.5 text-xs rounded-xl cursor-pointer"
              >
                {language === 'es' ? 'Volver a Santuarios' : 'Back to Sanctuaries'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
