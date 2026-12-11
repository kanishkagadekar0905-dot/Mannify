import React, { useMemo, useState } from 'react';
import {
  ShieldCheck,
  Lock,
  Volume2,
  Music,
  MessageSquare,
  RotateCcw,
  Home,
  BookOpen,
  Loader2,
} from 'lucide-react';
import { LEARNING_MODULES } from '../data/modulesData';
import {
  ACHIEVEMENT_BADGES,
  DAILY_CHALLENGES,
  PARENT_PRACTICE_TIPS,
} from '../data/rewardsAndChallenges';
import { STORIES_DATA } from '../data/storiesData';
import { StoryVoiceId, UserProgress } from '../types/manners';
import { soundEngine, STORY_VOICE_PROFILES } from '../utils/audio';

interface ParentsViewProps {
  progress: UserProgress;
  onUpdateAudio: (patch: Partial<UserProgress>) => void;
  onResetProgress: () => void;
  onGoHome: () => void;
}

export const ParentsView: React.FC<ParentsViewProps> = ({
  progress,
  onUpdateAudio,
  onResetProgress,
  onGoHome,
}) => {
  const [unlocked, setUnlocked] = useState(false);
  const [answerInput, setAnswerInput] = useState('');
  const [gateError, setGateError] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const [sampleLoading, setSampleLoading] = useState(false);
  const [sampleError, setSampleError] = useState<string | null>(null);

  const challenge = useMemo(() => {
    const a = 6 + Math.floor(Math.random() * 5); // 6..10
    const b = 4 + Math.floor(Math.random() * 6); // 4..9
    return { a, b, sum: a + b };
  }, []);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = parseInt(answerInput.trim(), 10);
    if (numeric === challenge.sum) {
      setUnlocked(true);
      setGateError('');
    } else {
      setGateError('That sum does not match yet—please try again.');
    }
  };

  if (!unlocked) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex items-center gap-3 text-sky-700">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-100">
            <Lock className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-bold text-sky-700">Grown-Up Gate</p>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Parent Dashboard Verification
            </h1>
          </div>
        </div>

        <p className="text-sm font-semibold text-slate-600 leading-relaxed">
          To keep this learning space child-safe, please solve this quick adult check to view progress reports and audio settings.
        </p>

        <form onSubmit={handleUnlock} className="space-y-4">
          <label className="block space-y-2">
            <span className="text-base font-bold text-slate-800">
              What is {challenge.a} + {challenge.b}?
            </span>
            <input
              type="number"
              inputMode="numeric"
              value={answerInput}
              onChange={(e) => setAnswerInput(e.target.value)}
              placeholder="Enter total"
              className="w-full min-h-[48px] rounded-2xl border border-slate-300 px-4 py-2 text-lg font-bold text-slate-900 focus:border-sky-500"
              required
            />
          </label>

          {gateError && (
            <p className="text-sm font-bold text-rose-600" role="alert">
              {gateError}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-sky-600 px-6 py-2.5 text-base font-bold text-white hover:bg-sky-700"
            >
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              <span>Open Parent Dashboard</span>
            </button>

            <button
              type="button"
              onClick={onGoHome}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-100"
            >
              <Home className="h-4 w-4" aria-hidden="true" />
              <span>Back to Playground</span>
            </button>
          </div>
        </form>
      </div>
    );
  }

  const totalLessons = LEARNING_MODULES.reduce((acc, m) => acc + m.lessons.length, 0);
  const unlockedBadges = ACHIEVEMENT_BADGES.filter((b) => b.checkUnlocked(progress));

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-sky-700">Family Progress & Guidance</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
            Parent Dashboard
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setUnlocked(false)}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50"
        >
          <Lock className="h-4 w-4" aria-hidden="true" />
          <span>Lock Parent View</span>
        </button>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="rounded-3xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-bold text-slate-500">Lessons Completed</p>
          <p className="mt-1 font-display text-3xl font-bold text-slate-900 tabular-nums">
            {progress.completedLessons.length}/{totalLessons}
          </p>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-bold text-slate-500">Games Played</p>
          <p className="mt-1 font-display text-3xl font-bold text-slate-900 tabular-nums">
            {progress.gamesPlayed}
          </p>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-bold text-slate-500">Total Stars Earned</p>
          <p className="mt-1 font-display text-3xl font-bold text-amber-600 tabular-nums">
            {progress.stars}
          </p>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-bold text-slate-500">Badges Collected</p>
          <p className="mt-1 font-display text-3xl font-bold text-violet-700 tabular-nums">
            {unlockedBadges.length}/{ACHIEVEMENT_BADGES.length}
          </p>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-bold text-slate-500">Daily Challenges</p>
          <p className="mt-1 font-display text-3xl font-bold text-emerald-700 tabular-nums">
            {progress.completedChallenges.length}/{DAILY_CHALLENGES.length}
          </p>
        </div>
      </div>

      {/* Learning Progress by Module & Stories */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-3xl border border-slate-200 bg-white p-6 space-y-5">
          <h2 className="font-display text-2xl font-bold text-slate-900">
            Learning Module Progress
          </h2>
          <div className="space-y-4">
            {LEARNING_MODULES.map((mod) => {
              const done = mod.lessons.filter((l) =>
                progress.completedLessons.includes(l.id)
              ).length;
              const pct = Math.round((done / mod.lessons.length) * 100);
              return (
                <div key={mod.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm font-bold text-slate-700">
                    <span>
                      {mod.number}. {mod.title}
                    </span>
                    <span className="tabular-nums">
                      {done}/{mod.lessons.length} ({pct}%)
                    </span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-sky-500 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <p className="pt-2 text-sm font-semibold text-slate-600 tabular-nums">
            Stories Completed: {progress.completedStories.length} of {STORIES_DATA.length} · Badges Earned:{' '}
            {unlockedBadges.length > 0
              ? unlockedBadges.map((b) => b.title).join(', ')
              : 'None yet'}
          </p>
        </div>

        {/* Audio & Safety Preferences */}
        <div className="lg:col-span-5 rounded-3xl border border-slate-200 bg-white p-6 space-y-5">
          <h2 className="font-display text-2xl font-bold text-slate-900">
            Audio & Narration Controls
          </h2>

          <div className="space-y-3">
            <label className="flex items-center justify-between rounded-2xl border border-slate-200 p-3.5 cursor-pointer">
              <span className="inline-flex items-center gap-2 text-sm font-bold text-slate-800">
                <Volume2 className="h-4 w-4 text-sky-600" aria-hidden="true" />
                Sound Effects
              </span>
              <input
                type="checkbox"
                checked={progress.soundEnabled}
                onChange={(e) => onUpdateAudio({ soundEnabled: e.target.checked })}
                className="h-5 w-5 accent-sky-600"
              />
            </label>

            <label className="flex items-center justify-between rounded-2xl border border-slate-200 p-3.5 cursor-pointer">
              <span className="inline-flex items-center gap-2 text-sm font-bold text-slate-800">
                <Music className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                Gentle Background Melody
              </span>
              <input
                type="checkbox"
                checked={progress.musicEnabled}
                onChange={(e) => onUpdateAudio({ musicEnabled: e.target.checked })}
                className="h-5 w-5 accent-emerald-600"
              />
            </label>

            <label className="flex items-center justify-between rounded-2xl border border-slate-200 p-3.5 cursor-pointer">
              <span className="inline-flex items-center gap-2 text-sm font-bold text-slate-800">
                <MessageSquare className="h-4 w-4 text-violet-600" aria-hidden="true" />
                Voice Narration
              </span>
              <input
                type="checkbox"
                checked={progress.voiceEnabled}
                onChange={(e) => onUpdateAudio({ voiceEnabled: e.target.checked })}
                className="h-5 w-5 accent-violet-600"
              />
            </label>

            <label className="block rounded-2xl border border-slate-200 p-3.5 space-y-2">
              <div className="flex items-center justify-between text-sm font-bold text-slate-800">
                <span>Master Volume</span>
                <span className="tabular-nums">{Math.round(progress.volume * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={progress.volume}
                onChange={(e) => onUpdateAudio({ volume: parseFloat(e.target.value) })}
                className="w-full accent-sky-600"
              />
            </label>

            <div className="rounded-2xl border border-violet-200 bg-violet-50/50 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-sm font-bold text-slate-800">
                  <BookOpen className="h-4 w-4 text-violet-600" aria-hidden="true" />
                  Soft Book Reading Voice
                </span>
                <button
                  type="button"
                  disabled={sampleLoading}
                  onClick={() => {
                    soundEngine.unlockFromGesture();
                    setSampleError(null);
                    soundEngine.speakExpressive({
                      text: 'Once upon a time, Bella Bunny looked up at the glowing rainbow.',
                      speechBubble: 'Kind words make the whole meadow smile!',
                      character: 'bunny',
                      mood: 'clapping',
                      enabled: true,
                      voiceOverride: progress.storyVoice,
                      onLoadingChange: setSampleLoading,
                      onError: setSampleError,
                    });
                  }}
                  className="inline-flex items-center gap-1 rounded-xl border border-violet-200 bg-white px-2.5 py-1 text-xs font-bold text-violet-800 hover:bg-violet-100 disabled:opacity-70"
                >
                  {sampleLoading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{sampleLoading ? 'Loading...' : 'Sample'}</span>
                </button>
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {STORY_VOICE_PROFILES.map((vp) => {
                  const selected = progress.storyVoice === vp.id;
                  return (
                    <button
                      key={vp.id}
                      type="button"
                      onClick={() => {
                        soundEngine.unlockFromGesture();
                        setSampleError(null);
                        soundEngine.setStoryVoice(vp.id as StoryVoiceId);
                        onUpdateAudio({ storyVoice: vp.id, soundEnabled: true, voiceEnabled: true });
                        soundEngine.speakExpressive({
                          text: `Hello, little friend! <breath> I am ${vp.label}, ready to tell you a magical story!`,
                          enabled: true,
                          voiceOverride: vp.id,
                          onLoadingChange: setSampleLoading,
                          onError: setSampleError,
                        });
                      }}
                      className={`flex items-center justify-between rounded-xl border px-3 py-2 text-left transition-colors ${
                        selected
                          ? 'border-violet-500 bg-white text-violet-950 shadow-xs'
                          : 'border-violet-100 bg-white/70 text-slate-700 hover:bg-white'
                      }`}
                    >
                      <span className="flex items-center gap-2 text-xs font-bold">
                        <span aria-hidden="true">{vp.emoji}</span>
                        <span>{vp.label}</span>
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500">
                        {vp.description}
                      </span>
                    </button>
                  );
                })}
              </div>
              {sampleError && (
                <p
                  role="alert"
                  className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700"
                >
                  {sampleError}
                </p>
              )}
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-bold text-rose-700 hover:bg-rose-100"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Reset Child Progress</span>
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetProgress();
                    setConfirmReset(false);
                  }}
                  className="inline-flex min-h-[44px] items-center rounded-2xl bg-rose-600 px-4 py-2 text-sm font-bold text-white hover:bg-rose-700"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="inline-flex min-h-[44px] items-center rounded-2xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Suggestions for Practising Manners at Home */}
      <section aria-label="Home Practice Suggestions" className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-slate-900">
          Suggestions for Practising Manners at Home
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {PARENT_PRACTICE_TIPS.map((item) => (
            <div
              key={item.title}
              className="rounded-3xl border border-slate-200 bg-white p-5 space-y-1.5"
            >
              <p className="text-xs font-bold text-sky-700">{item.moduleTag}</p>
              <h3 className="font-display text-lg font-bold text-slate-900">
                {item.title}
              </h3>
              <p className="text-sm font-semibold text-slate-600 leading-relaxed">
                {item.tip}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
