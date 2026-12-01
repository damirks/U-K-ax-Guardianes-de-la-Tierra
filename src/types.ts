/**
 * Types for U K'áax: Guardianes de la Tierra
 */

export type NarrationLang = 'es' | 'en';

export interface VocabWord {
  maya: string;
  es: string;
  en?: string;
  img?: string;
  category?: string;
}

export type MinigameId =
  | 'casa'
  | 'escuela'
  | 'parque'
  | 'gotas'
  | 'kaax'
  | 'memoria'
  | 'construye'
  | 'mercado'
  | 'templo';

export type MinigameType =
  | 'rio'
  | 'clasifica'
  | 'siembra'
  | 'gotas'
  | 'rescate'
  | 'memory'
  | 'spell'
  | 'market'
  | 'temple';

export interface CompanionCharacter {
  id: string;
  name: string;
  roleEs: string;
  roleEn: string;
  sprite: string;
  tipsEs: string[];
  tipsEn: string[];
  victoryLineEs?: string;
  victoryLineEn?: string;
  retryLineEs?: string;
  retryLineEn?: string;
}

export interface LevelConfig {
  id: MinigameId;
  name: string;
  nameEn: string;
  icon: string;
  minigame: string;
  minigameEn: string;
  type: MinigameType;
  resIcon: string;
  tagline: string;
  taglineEn: string;
  hint: string;
  hintEn: string;
  vocab: VocabWord[];
  art: string;
  companion: CompanionCharacter;
  palette: {
    primary: string;
    secondary: string;
    accent: string;
    bgGradient: string;
  };
}

export type GameScreen =
  | 'TITLE'
  | 'MAP_SELECT'
  | 'PLAYING'
  | 'MAYATETS_QUIZ'
  | 'VICTORY';

export interface PlayerProfile {
  name: string;
  avatar: string;
  npcGuide: string;
}

export interface MinigameResult {
  won: boolean;
  message: string;
  unlockedWords: VocabWord[];
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  mayaName: string;
  category: 'rescate' | 'rio' | 'clasifica' | 'siembra' | 'memoria' | 'quiz' | 'general';
}
