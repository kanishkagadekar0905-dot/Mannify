import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { LEARNING_MODULES } from '../data/modulesData';
import { LearningModule, LessonItem, LessonOption, MascotMood, UserProgress } from '../types/manners';
import { LessonSceneIllustration } from './CartoonArt';

interface LearnViewProps {
  progress: UserProgress;
  onCompleteLesson: (lessonId: string, moduleId: string) => void;
  onMascotUpdate: (mood: MascotMood, message: string, speakNow?: boolean) => void;
  onSpeakText: (text: string) => void;
  onPlaySound: (type: 'click' | 'success' | 'tryAgain' | 'celebration') => void;
  onCelebrate: (message: string) => void;
}

export const LearnView: React.FC<LearnViewProps> = ({
  progress,
  onCompleteLesson,
  onMascotUpdate,
  onSpeakText,
  onPlaySound,
  onCelebrate,
}) => {
  const [selectedModule, setSelectedModule] = useState<LearningModule | null>(null);
  const [lessonIndex, setLessonIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<LessonOption | null>(null);
  const [showHint, setShowHint] = useState(false);

  const openModule = (mod: LearningModule) => {
    onPlaySound('click');
    const firstIncomplete = mod.lessons.findIndex(
      (l) => !progress.completedLessons.includes(l.id)
    );
    const startIdx = firstIncomplete >= 0 ? firstIncomplete : 0;
    setSelectedModule(mod);
    setLessonIndex(startIdx);
    setSelectedOption(null);
    setShowHint(false);
    const firstLesson = mod.lessons[startIdx];
    onMascotUpdate(
      'waving',
      `Welcome to ${mod.title}! Let us explore "${firstLesson.title}" together!`
    );
  };

  const selectLesson = (idx: number) => {
    if (!selectedModule) return;
    onPlaySound('click');
    setLessonIndex(idx);
    setSelectedOption(null);
    setShowHint(false);
    const l = selectedModule.lessons[idx];
    onMascotUpdate('idle', `Let us practice: ${l.title}!`);
  };

  const handleOptionClick = (opt: LessonOption, lesson: LessonItem) => {
    setSelectedOption(opt);
    if (opt.isCorrect) {
      onPlaySound('success');
      const alreadyDone = progress.completedLessons.includes(lesson.id);
      onCompleteLesson(lesson.id, lesson.moduleId);
      onMascotUpdate('jumping', opt.feedback, true);
      onCelebrate(alreadyDone ? 'Awesome Job! ⭐' : '+2 Stars Earned! 🌟');
    } else {
      onPlaySound('tryAgain');
      onMascotUpdate('encouraging', `${opt.feedback} Hint: ${lesson.hint}`, true);
    }
  };

  // Module Selection Grid
  if (!selectedModule) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-sky-700">Interactive Manners Academy</p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
              Choose a Learning Module
            </h1>
          </div>
          <p className="text-sm font-bold text-slate-600 tabular-nums">
            {progress.completedLessons.length} /{' '}
            {LEARNING_MODULES.reduce((sum, m) => sum + m.lessons.length, 0)} Lessons Completed
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {LEARNING_MODULES.map((mod) => {
            const doneCount = mod.lessons.filter((l) =>
              progress.completedLessons.includes(l.id)
            ).length;
            const total = mod.lessons.length;
            const pct = Math.round((doneCount / total) * 100);

            return (
              <motion.button
                key={mod.id}
                type="button"
                onClick={() => openModule(mod)}
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.16 }}
                className={`flex flex-col justify-between rounded-3xl border ${mod.accentBorder} ${mod.accentBg} p-6 text-left shadow-xs transition-shadow hover:shadow-md`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-4xl" aria-hidden="true">
                      {mod.badgeEmoji}
                    </span>
                    <span className={`text-sm font-bold ${mod.accentText} tabular-nums`}>
                      Module {mod.number} · {doneCount}/{total}
                    </span>
                  </div>

                  <div>
                    <h2 className="font-display text-2xl font-bold text-slate-900">
                      {mod.title}
                    </h2>
                    <p className="mt-1 text-sm font-semibold text-slate-600">
                      {mod.subtitle}
                    </p>
                  </div>
                </div>

                <div className="mt-6 space-y-2">
                  <div className="h-3 w-full overflow-hidden rounded-full bg-white/90 border border-slate-200/70">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs font-bold text-slate-600">
                    <span>{pct === 100 ? 'Module Mastered!' : 'Tap to Play Lessons'}</span>
                    <span className="tabular-nums">{pct}%</span>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    );
  }

  // Active Lesson Stage
  const currentLesson = selectedModule.lessons[lessonIndex];
  const isLessonCompleted = progress.completedLessons.includes(currentLesson.id);
  const canGoNext = lessonIndex < selectedModule.lessons.length - 1;

  return (
    <div className="space-y-6">
      {/* Top Lesson Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => {
            onPlaySound('click');
            setSelectedModule(null);
          }}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>All Modules</span>
        </button>

        <div className="text-center">
          <p className="text-xs font-bold text-slate-500">
            Module {selectedModule.number}: {selectedModule.title}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            {currentLesson.title}
          </h1>
        </div>

        <button
          type="button"
          onClick={() =>
            onSpeakText(
              `${currentLesson.title}. ${currentLesson.explanation} ${currentLesson.question}`
            )
          }
          className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-sky-600 px-4 py-2 text-sm font-bold text-white hover:bg-sky-700 whitespace-nowrap shrink-0"
        >
          <Volume2 className="h-4 w-4" aria-hidden="true" />
          <span>Listen to Lesson</span>
        </button>
      </div>

      {/* Lesson Step Switcher */}
      <div className="flex flex-wrap items-center gap-2">
        {selectedModule.lessons.map((l, idx) => {
          const done = progress.completedLessons.includes(l.id);
          const active = idx === lessonIndex;
          return (
            <button
              key={l.id}
              type="button"
              onClick={() => selectLesson(idx)}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-2xl border px-4 py-2 text-sm font-bold transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'border-sky-500 bg-sky-600 text-white'
                  : done
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {done && <CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
              <span>{l.title}</span>
            </button>
          );
        })}
      </div>

      {/* Main Two-Zone Lesson Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Cartoon Situation & Simple Explanation */}
        <div className="lg:col-span-7 space-y-5">
          <LessonSceneIllustration
            sceneKey={currentLesson.sceneKey}
            charA={currentLesson.situation.characterA}
            charB={currentLesson.situation.characterB}
            lineA={currentLesson.situation.lineA}
            lineB={currentLesson.situation.lineB}
            setting={currentLesson.situation.setting}
          />

          <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-2 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-slate-900">
                Why This Matters
              </h2>
              {isLessonCompleted && (
                <span className="inline-flex items-center gap-1 text-sm font-bold text-emerald-700">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  Completed
                </span>
              )}
            </div>
            <p className="text-base sm:text-lg font-semibold text-slate-700 leading-relaxed">
              {currentLesson.explanation}
            </p>
          </div>
        </div>

        {/* Right: Interactive Picture Quiz */}
        <div className="lg:col-span-5 rounded-3xl border border-amber-200 bg-amber-50/60 p-6 space-y-5">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-amber-800">
                Quick Hero Check
              </span>
              <button
                type="button"
                onClick={() => {
                  onPlaySound('click');
                  setShowHint((prev) => !prev);
                }}
                className="inline-flex items-center gap-1 text-xs font-bold text-sky-700 hover:underline"
              >
                <HelpCircle className="h-4 w-4" aria-hidden="true" />
                <span>{showHint ? 'Hide Hint' : 'Need a Hint?'}</span>
              </button>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 leading-snug">
              {currentLesson.question}
            </h2>
            {showHint && (
              <p className="rounded-2xl border border-sky-200 bg-white px-4 py-2.5 text-sm font-bold text-sky-800">
                Pip’s Hint: {currentLesson.hint}
              </p>
            )}
          </div>

          {/* Picture-Based Options */}
          <div className="space-y-3">
            {currentLesson.options.map((opt) => {
              const isPicked = selectedOption?.id === opt.id;
              const styleClass = isPicked
                ? opt.isCorrect
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-300'
                  : 'border-rose-400 bg-rose-50 text-rose-900'
                : 'border-slate-200 bg-white hover:border-sky-300 hover:bg-sky-50/50 text-slate-800';

              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleOptionClick(opt, currentLesson)}
                  className={`flex w-full min-h-[68px] items-center gap-4 rounded-2xl border p-4 text-left transition-all active:scale-[0.99] ${styleClass}`}
                >
                  <span
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-100/70 text-3xl"
                    aria-hidden="true"
                  >
                    {opt.emoji}
                  </span>
                  <span className="flex-1 text-base sm:text-lg font-bold">
                    {opt.label}
                  </span>
                  {isPicked && (
                    <span className="text-sm font-bold">
                      {opt.isCorrect ? '✓ Great!' : 'Try Again'}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Instant Feedback Box */}
          {selectedOption && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className={`rounded-2xl border p-4 ${
                selectedOption.isCorrect
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : 'border-amber-300 bg-white text-slate-800'
              }`}
            >
              <p className="text-sm sm:text-base font-bold">{selectedOption.feedback}</p>
            </motion.div>
          )}

          {/* Lesson Navigation */}
          <div className="flex items-center justify-between pt-2 gap-3">
            <button
              type="button"
              disabled={lessonIndex === 0}
              onClick={() => selectLesson(lessonIndex - 1)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 disabled:opacity-40 hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Previous</span>
            </button>

            {canGoNext ? (
              <button
                type="button"
                onClick={() => selectLesson(lessonIndex + 1)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-emerald-600 px-5 py-2 text-sm font-bold text-white hover:bg-emerald-700 whitespace-nowrap shrink-0"
              >
                <span>Next Lesson</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onPlaySound('click');
                  setSelectedModule(null);
                }}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-violet-600 px-5 py-2 text-sm font-bold text-white hover:bg-violet-700 whitespace-nowrap shrink-0"
              >
                <span>Back to Modules</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
