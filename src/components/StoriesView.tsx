import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  BookOpen,
  Loader2,
} from 'lucide-react';
import { STORIES_DATA } from '../data/storiesData';
import { MascotMood, StoryItem, StoryVoiceId, UserProgress } from '../types/manners';
import {
  soundEngine,
  SpeakExpressiveOptions,
  STORY_VOICE_PROFILES,
} from '../utils/audio';
import { AnimalAvatar, StoryImage } from './CartoonArt';

export type StorySpeakExtras = Omit<SpeakExpressiveOptions, 'text' | 'enabled' | 'onEnd'>;

interface StoriesViewProps {
  progress: UserProgress;
  onCompleteStory: (storyId: string) => void;
  onMascotUpdate: (mood: MascotMood, message: string, speakNow?: boolean) => void;
  onSpeakText: (text: string, onEnd?: () => void, extras?: StorySpeakExtras) => void;
  onStopSpeaking: () => void;
  onSelectStoryVoice: (voiceId: StoryVoiceId) => void;
  onPlaySound: (type: 'click' | 'success' | 'tryAgain' | 'celebration') => void;
  onCelebrate: (message: string) => void;
}

export const StoriesView: React.FC<StoriesViewProps> = ({
  progress,
  onCompleteStory,
  onMascotUpdate,
  onSpeakText,
  onStopSpeaking,
  onSelectStoryVoice,
  onPlaySound,
  onCelebrate,
}) => {
  const [activeStory, setActiveStory] = useState<StoryItem | null>(null);
  const [filter, setFilter] = useState<'all' | 'Original Story' | 'Traditional Lore Retelling'>('all');
  const [pageIdx, setPageIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoadingVoice, setIsLoadingVoice] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [pickedOptionId, setPickedOptionId] = useState<string | null>(null);

  useEffect(() => {
    if (!activeStory || !isPlaying) return;
    if (pageIdx >= activeStory.pages.length) {
      setIsPlaying(false);
      return;
    }

    let cancelled = false;
    let advanceTimer: number | null = null;
    const page = activeStory.pages[pageIdx];
    const nextPage = activeStory.pages[pageIdx + 1];

    const scheduleNextPage = (delayMs: number) => {
      if (cancelled) return;
      if (advanceTimer !== null) clearTimeout(advanceTimer);
      advanceTimer = window.setTimeout(() => {
        if (cancelled) return;
        setPageIdx((prev) => {
          const next = prev + 1;
          if (next >= activeStory.pages.length) {
            setIsPlaying(false);
          }
          return next;
        });
      }, delayMs);
    };

    const hasSpeech = progress.soundEnabled && progress.voiceEnabled;
    if (hasSpeech) {
      setSpeechError(null);
      if (nextPage) {
        soundEngine.prefetchStoryPage({
          text: nextPage.text,
          voiceOverride: progress.storyVoice,
          speechBubble: nextPage.speechBubble,
          character: nextPage.character,
          mood: nextPage.mood,
        });
      }

      onSpeakText(
        page.text,
        () => {
          setIsSpeaking(false);
          scheduleNextPage(850);
        },
        {
          speechBubble: page.speechBubble,
          character: page.character,
          mood: page.mood,
          onStart: () => {
            if (!cancelled) setIsSpeaking(true);
          },
          onLoadingChange: (loading) => {
            if (!cancelled) setIsLoadingVoice(loading);
          },
          onError: (msg) => {
            if (!cancelled) {
              setSpeechError(msg);
              setIsPlaying(false);
              setIsSpeaking(false);
            }
          },
        }
      );
      // Fallback safeguard in case browser audio playback stalls
      advanceTimer = window.setTimeout(() => scheduleNextPage(0), 22000);
    } else {
      scheduleNextPage(5400);
    }

    return () => {
      cancelled = true;
      if (advanceTimer !== null) clearTimeout(advanceTimer);
    };
  }, [
    activeStory,
    isPlaying,
    pageIdx,
    onSpeakText,
    progress.soundEnabled,
    progress.voiceEnabled,
    progress.storyVoice,
  ]);

  useEffect(() => {
    return () => {
      onStopSpeaking();
    };
  }, [onStopSpeaking]);

  const openStory = (story: StoryItem) => {
    onPlaySound('click');
    setActiveStory(story);
    setPageIdx(0);
    setIsPlaying(false);
    setIsLoadingVoice(false);
    setIsSpeaking(false);
    setSpeechError(null);
    setPickedOptionId(null);
    onMascotUpdate('waving', `Story Time! Let us read "${story.title}" together!`);
  };

  const handleReadCurrentPage = () => {
    if (!activeStory || pageIdx >= activeStory.pages.length) return;
    const page = activeStory.pages[pageIdx];
    setSpeechError(null);
    onSpeakText(
      page.text,
      () => setIsSpeaking(false),
      {
        speechBubble: page.speechBubble,
        character: page.character,
        mood: page.mood,
        onStart: () => setIsSpeaking(true),
        onLoadingChange: setIsLoadingVoice,
        onError: (msg) => {
          setSpeechError(msg);
          setIsSpeaking(false);
        },
      }
    );
  };

  const handleStopVoice = () => {
    onPlaySound('click');
    onStopSpeaking();
    setIsPlaying(false);
    setIsSpeaking(false);
    setIsLoadingVoice(false);
  };

  const handleTogglePlay = () => {
    if (!activeStory) return;
    onPlaySound('click');
    setSpeechError(null);
    if (pageIdx >= activeStory.pages.length) {
      setPageIdx(0);
      setIsPlaying(true);
      return;
    }
    if (isPlaying) {
      setIsPlaying(false);
      setIsSpeaking(false);
      setIsLoadingVoice(false);
      onStopSpeaking();
    } else {
      setIsPlaying(true);
    }
  };

  const handleReplay = () => {
    onPlaySound('click');
    onStopSpeaking();
    setSpeechError(null);
    setIsSpeaking(false);
    setIsLoadingVoice(false);
    setPageIdx(0);
    setPickedOptionId(null);
    setIsPlaying(true);
  };

  const visibleStories =
    filter === 'all'
      ? STORIES_DATA
      : STORIES_DATA.filter((s) => s.category === filter);

  if (!activeStory) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-violet-700">Animated Storybook Corner</p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
              Story Time
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1 rounded-2xl border border-slate-200 bg-white p-1">
              {(['all', 'Original Story', 'Traditional Lore Retelling'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    onPlaySound('click');
                    setFilter(tab);
                  }}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                    filter === tab
                      ? 'bg-violet-600 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab === 'all'
                    ? 'All Stories'
                    : tab === 'Original Story'
                    ? 'Original Tales'
                    : 'Lore Retellings'}
                </button>
              ))}
            </div>
            <span className="text-sm font-bold text-slate-600 tabular-nums pl-1">
              {progress.completedStories.length}/{STORIES_DATA.length} Read
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleStories.map((story) => {
            const isDone = progress.completedStories.includes(story.id);
            return (
              <motion.button
                key={story.id}
                type="button"
                onClick={() => openStory(story)}
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.16 }}
                className={`group overflow-hidden rounded-3xl border border-slate-200 ${story.accentBg} text-left shadow-xs transition-shadow hover:shadow-md flex flex-col`}
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-white">
                  <StoryImage
                    src={story.coverImage}
                    alt={story.coverAlt}
                    fallbackTitle={story.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-5 space-y-3">
                  <div>
                    <div className="mb-1 flex items-center justify-between text-xs font-bold text-slate-500">
                      <span>{story.category} · {story.pages.length} Scenes</span>
                      {isDone && (
                        <span className="inline-flex items-center gap-1 text-emerald-700">
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          Read
                        </span>
                      )}
                    </div>
                    <h2 className="font-display text-2xl font-bold text-slate-900">
                      {story.title}
                    </h2>
                    <p className="mt-1 text-sm font-semibold text-slate-600">
                      {story.moral}
                    </p>
                  </div>

                  <span className="inline-flex items-center gap-2 text-sm font-bold text-violet-700">
                    <Play className="h-4 w-4" aria-hidden="true" />
                    <span>Open Story</span>
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    );
  }

  const isQuestionStep = pageIdx >= activeStory.pages.length;
  const currentPage = !isQuestionStep ? activeStory.pages[pageIdx] : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => {
            onStopSpeaking();
            setIsPlaying(false);
            setActiveStory(null);
            onPlaySound('click');
          }}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>All Stories</span>
        </button>

        <div className="text-center">
          <p className="text-xs font-bold text-violet-700">
            {activeStory.category} ·{' '}
            {isQuestionStep
              ? 'Story Question'
              : `Scene ${pageIdx + 1} of ${activeStory.pages.length}`}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            {activeStory.title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-violet-200 bg-violet-50/80 px-3 py-1.5 text-xs font-bold text-violet-900">
            <span>Reader:</span>
            <select
              value={progress.storyVoice}
              onChange={(e) => {
                const chosen = e.target.value as StoryVoiceId;
                onSelectStoryVoice(chosen);
              }}
              aria-label="Choose soft story reader voice"
              className="bg-transparent font-bold text-violet-950 focus:outline-none cursor-pointer"
            >
              {STORY_VOICE_PROFILES.map((vp) => (
                <option key={vp.id} value={vp.id}>
                  {vp.emoji} {vp.label}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={handleTogglePlay}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-violet-600 px-4 py-2 text-sm font-bold text-white hover:bg-violet-700 whitespace-nowrap shrink-0"
          >
            {isPlaying ? (
              <>
                <Pause className="h-4 w-4" aria-hidden="true" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="h-4 w-4" aria-hidden="true" />
                <span>Play Story</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleReplay}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Replay</span>
          </button>
        </div>
      </div>

      {activeStory.loreNote && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs sm:text-sm font-semibold text-amber-950">
          <BookOpen className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" aria-hidden="true" />
          <p>{activeStory.loreNote}</p>
        </div>
      )}

      <div className="overflow-hidden rounded-[2rem] border border-violet-200 bg-white shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 relative bg-amber-50">
            <StoryImage
              src={activeStory.coverImage}
              alt={activeStory.coverAlt}
              fallbackTitle={activeStory.title}
              className="h-64 sm:h-80 lg:h-full w-full object-cover"
            />
          </div>

          <div className="lg:col-span-6 flex flex-col justify-between p-6 sm:p-8 space-y-6">
            <AnimatePresence mode="wait">
              {!isQuestionStep && currentPage ? (
                <motion.div
                  key={currentPage.id}
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-6"
                >
                  <div className="flex flex-col sm:flex-row items-center gap-4 rounded-3xl border border-violet-100 bg-violet-50/70 p-4">
                    <AnimalAvatar
                      character={currentPage.character}
                      size={92}
                      mood={currentPage.mood}
                      bounce
                    />
                    <div className="rounded-2xl bg-white px-4 py-3 text-base font-bold text-violet-900 shadow-xs">
                      “{currentPage.speechBubble}”
                    </div>
                  </div>

                  <p className="font-display text-2xl sm:text-3xl font-bold text-slate-900 leading-snug">
                    {currentPage.text}
                  </p>

                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={handleReadCurrentPage}
                        disabled={isLoadingVoice}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-sky-200 bg-sky-50 px-4 py-2 text-sm font-bold text-sky-800 hover:bg-sky-100 disabled:opacity-70 whitespace-nowrap shrink-0"
                      >
                        {isLoadingVoice ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                            <span>Warming up voice...</span>
                          </>
                        ) : (
                          <>
                            <Volume2 className="h-4 w-4" aria-hidden="true" />
                            <span>{isSpeaking ? 'Read Again' : 'Read This Page'}</span>
                          </>
                        )}
                      </button>

                      {(isSpeaking || isLoadingVoice) && (
                        <button
                          type="button"
                          onClick={handleStopVoice}
                          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                        >
                          <VolumeX className="h-4 w-4" aria-hidden="true" />
                          <span>Stop Voice</span>
                        </button>
                      )}
                    </div>

                    {speechError && (
                      <p
                        role="alert"
                        className="rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700"
                      >
                        {speechError}
                      </p>
                    )}
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="story-question"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-5"
                >
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-emerald-700">
                      Moral: {activeStory.moral}
                    </p>
                    <h2 className="font-display text-2xl font-bold text-slate-900">
                      {activeStory.question.prompt}
                    </h2>
                  </div>

                  <div className="space-y-3">
                    {activeStory.question.options.map((opt) => {
                      const picked = pickedOptionId === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setPickedOptionId(opt.id);
                            if (opt.isCorrect) {
                              onPlaySound('success');
                              onCompleteStory(activeStory.id);
                              onMascotUpdate('clapping', opt.feedback, true);
                              onCelebrate('Story Star Earned! 🌟');
                            } else {
                              onPlaySound('tryAgain');
                              onMascotUpdate('encouraging', opt.feedback, true);
                            }
                          }}
                          className={`flex w-full min-h-[60px] items-center gap-4 rounded-2xl border p-4 text-left transition-all ${
                            picked
                              ? opt.isCorrect
                                ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                                : 'border-rose-300 bg-rose-50 text-rose-900'
                              : 'border-slate-200 bg-slate-50/70 hover:bg-violet-50 text-slate-800'
                          }`}
                        >
                          <span className="text-3xl" aria-hidden="true">
                            {opt.emoji}
                          </span>
                          <span className="flex-1 text-base font-bold">{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {pickedOptionId && (
                    <p className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm font-bold text-slate-800">
                      {
                        activeStory.question.options.find((o) => o.id === pickedOptionId)
                          ?.feedback
                      }
                    </p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <button
                type="button"
                disabled={pageIdx === 0}
                onClick={() => {
                  onStopSpeaking();
                  setIsPlaying(false);
                  onPlaySound('click');
                  setPageIdx((p) => Math.max(0, p - 1));
                }}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 disabled:opacity-40 hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Back</span>
              </button>

              <div className="flex items-center gap-1.5" aria-hidden="true">
                {[...activeStory.pages.map((_, i) => i), activeStory.pages.length].map((dot) => (
                  <span
                    key={dot}
                    className={`h-2.5 rounded-full transition-all ${
                      dot === pageIdx ? 'w-7 bg-violet-600' : 'w-2.5 bg-slate-200'
                    }`}
                  />
                ))}
              </div>

              {!isQuestionStep ? (
                <button
                  type="button"
                  onClick={() => {
                    onStopSpeaking();
                    setIsPlaying(false);
                    onPlaySound('click');
                    setPageIdx((p) => Math.min(activeStory.pages.length, p + 1));
                  }}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-emerald-600 px-5 py-2 text-sm font-bold text-white hover:bg-emerald-700 whitespace-nowrap shrink-0"
                >
                  <span>
                    {pageIdx === activeStory.pages.length - 1 ? 'Story Quiz' : 'Next Page'}
                  </span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onStopSpeaking();
                    setIsPlaying(false);
                    setActiveStory(null);
                  }}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-violet-600 px-5 py-2 text-sm font-bold text-white hover:bg-violet-700 whitespace-nowrap shrink-0"
                >
                  <span>More Stories</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
