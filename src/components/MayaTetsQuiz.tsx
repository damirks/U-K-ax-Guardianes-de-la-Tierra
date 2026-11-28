import React, { useState, useEffect } from 'react';
import { ArrowLeft, CheckCircle2, XCircle } from 'lucide-react';
import { UNIQUE_DICTIONARY } from '../data/dictionary';
import { soundService } from '../services/sound';
import { NarrationLang, VocabWord } from '../types';
import { ParticleBurst } from './ParticleBurst';
import { AudioToolbarControls } from './AudioToolbarControls';

interface MayaTetsQuizProps {
  onBack: () => void;
  onReturnHome: () => void;
  language: NarrationLang;
  onChangeLanguage: (lang: NarrationLang) => void;
  musicVolume: number;
  onChangeMusicVolume: (volume: number) => void;
  isMuted: boolean;
  onToggleMute: () => void;
}

export const MayaTetsQuiz: React.FC<MayaTetsQuizProps> = ({
  onBack,
  onReturnHome,
  language,
  onChangeLanguage,
  musicVolume,
  onChangeMusicVolume,
  isMuted,
  onToggleMute,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState<{
    word: VocabWord;
    options: string[];
  } | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  const loadQuestion = () => {
    const target = UNIQUE_DICTIONARY[Math.floor(Math.random() * UNIQUE_DICTIONARY.length)];
    const otherMeanings = [
      ...new Set(UNIQUE_DICTIONARY.map((w) => w.es).filter((e) => e !== target.es)),
    ];
    const shuffledOthers = otherMeanings.sort(() => Math.random() - 0.5).slice(0, 3);
    const options = [target.es, ...shuffledOthers].sort(() => Math.random() - 0.5);

    setCurrentQuestion({ word: target, options });
    setSelectedAnswer(null);
    setIsAnswered(false);
  };

  useEffect(() => {
    loadQuestion();
  }, []);

  const handleSelectOption = (chosenEs: string) => {
    if (isAnswered || !currentQuestion) return;
    setIsAnswered(true);
    setSelectedAnswer(chosenEs);

    const isCorrect = chosenEs === currentQuestion.word.es;
    if (isCorrect) {
      soundService.playSuccess();
      setScore((s) => s + 1);
    } else {
      soundService.playError();
    }
  };

  const handleNext = () => {
    soundService.playClick();
    if (currentIndex + 1 >= 10) {
      setIsFinished(true);
      soundService.playFanfare();
    } else {
      setCurrentIndex((i) => i + 1);
      loadQuestion();
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-gradient-to-b from-purple-950 via-slate-900 to-indigo-950 text-slate-100 flex flex-col items-center py-6 px-4">
      {/* Top Toolbar */}
      <div className="w-full max-w-3xl flex items-center justify-between gap-2 mb-6 flex-wrap">
        <button
          type="button"
          onClick={() => {
            soundService.playClick();
            onBack();
          }}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 border border-purple-400/50 text-purple-200 hover:bg-slate-700 text-xs font-heading font-bold cursor-pointer min-h-[38px]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{language === 'es' ? 'Escenarios' : 'Stages'}</span>
        </button>

        <div className="font-pixel text-[10px] text-amber-400 hidden sm:block">
          MayaTets · {language === 'es' ? 'Quiz Maya' : 'Maya Quiz'}
        </div>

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

      <div className="relative overflow-hidden w-full max-w-xl p-6 md:p-8 rounded-3xl bg-slate-900/90 border-4 border-purple-400 shadow-2xl flex flex-col items-center text-center">
        {!isFinished && currentQuestion && isAnswered && selectedAnswer === currentQuestion.word.es && (
          <ParticleBurst key={`quiz-burst-${currentIndex}`} variant="burst" />
        )}
        {isFinished && score >= 5 && <ParticleBurst variant="rain" />}
        {!isFinished && currentQuestion ? (
          <>
            {/* Progress counter */}
            <div className="flex items-center justify-between w-full border-b border-purple-500/30 pb-3 mb-4 gap-2">
              <span className="font-pixel text-xs text-purple-300 tabular-nums">
                {language === 'es' ? `Pregunta ${currentIndex + 1} de 10` : `Question ${currentIndex + 1} of 10`}
              </span>
              <span className="font-pixel text-xs text-amber-300 tabular-nums">
                {language === 'es' ? `Aciertos: ${score}` : `Score: ${score}`}
              </span>
            </div>

            <h2 className="font-heading font-bold text-base md:text-lg text-slate-200 mb-2">
              {language === 'es'
                ? '¿Qué significa la palabra maya?'
                : 'What does this Maya word mean?'}
            </h2>

            <div className="font-pixel text-2xl md:text-3xl text-amber-300 bg-amber-400/10 px-8 py-3 rounded-2xl border-2 border-amber-400 my-4 shadow-inner">
              «{currentQuestion.word.maya}»
            </div>

            {/* Multiple choice options */}
            <div className="flex flex-col gap-2.5 w-full my-4">
              {currentQuestion.options.map((option) => {
                const isSelected = selectedAnswer === option;
                const isCorrect = option === currentQuestion.word.es;

                let btnStyle = 'bg-slate-800 border-purple-400/50 hover:bg-slate-700 text-slate-100';
                if (isAnswered) {
                  if (isCorrect) {
                    btnStyle = 'bg-emerald-600 border-emerald-400 text-white font-bold ring-2 ring-emerald-300';
                  } else if (isSelected) {
                    btnStyle = 'bg-red-600 border-red-400 text-white font-bold';
                  } else {
                    btnStyle = 'bg-slate-900 border-slate-700 text-slate-400 opacity-50';
                  }
                }

                return (
                  <button
                    key={option}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => handleSelectOption(option)}
                    className={`p-3.5 rounded-xl border-2 font-heading font-bold text-xs md:text-sm text-left transition-all cursor-pointer shadow-md flex items-center justify-between ${btnStyle}`}
                  >
                    <span>{option}</span>
                    {isAnswered && isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-200 shrink-0" />}
                    {isAnswered && isSelected && !isCorrect && <XCircle className="w-5 h-5 text-red-200 shrink-0" />}
                  </button>
                );
              })}
            </div>

            {/* Next question button */}
            {isAnswered && (
              <button
                type="button"
                onClick={handleNext}
                className="btn-pixel btn-pixel-gold w-full mt-2 py-3.5 text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-lg animate-bounce"
                style={{ animationDuration: '2s' }}
              >
                <span>
                  {currentIndex + 1 >= 10
                    ? language === 'es'
                      ? 'Ver resultado final'
                      : 'View final score'
                    : language === 'es'
                    ? 'Siguiente pregunta ▶'
                    : 'Next question ▶'}
                </span>
              </button>
            )}
          </>
        ) : (
          /* Finished Quiz summary */
          <div className="flex flex-col items-center gap-4 py-4">
            <div className="text-6xl animate-bounce">🏆</div>
            <h2 className="font-pixel text-base md:text-xl text-amber-300">
              {language === 'es' ? '¡Quiz MayaTets Terminado!' : 'MayaTets Quiz Complete!'}
            </h2>
            <div className="font-pixel text-3xl text-emerald-400 bg-emerald-950/60 px-6 py-3 rounded-2xl border-2 border-emerald-400">
              {score} / 10
            </div>
            <p className="font-heading font-bold text-sm md:text-base text-slate-300 max-w-md">
              {language === 'es'
                ? score >= 8
                  ? "¡Extraordinario, Guardián Supremo del maaya t'aan! Dominas la lengua sagrada."
                  : score >= 5
                  ? '¡Muy buen esfuerzo! Cada palabra aprendida fortalece la cultura maya.'
                  : '¡Buen intento! Sigue explorando los escenarios para dominar más palabras.'
                : score >= 8
                ? "Extraordinary, Supreme Guardian of maaya t'aan! You mastered the sacred language."
                : score >= 5
                ? 'Great effort! Every word learned keeps Mayan wisdom alive.'
                : 'Good try! Keep exploring the sanctuaries to learn more words.'}
            </p>

            <button
              type="button"
              onClick={onBack}
              className="btn-pixel btn-pixel-gold px-8 py-3 text-xs rounded-xl mt-4 cursor-pointer"
            >
              {language === 'es' ? 'Volver al mapa de escenarios' : 'Back to stage map'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
