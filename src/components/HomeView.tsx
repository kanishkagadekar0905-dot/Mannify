import React from 'react';
import { motion } from 'motion/react';
import {
  BookOpen,
  Gamepad2,
  Sparkles,
  Trophy,
  CheckCircle2,
  RefreshCw,
  Volume2,
} from 'lucide-react';
import {
  AppRoute,
  DailyChallenge,
  MascotMood,
  UserProgress,
  ViewerProfile,
} from '../types/manners';
import { LEARNING_MODULES } from '../data/modulesData';
import { STORIES_DATA } from '../data/storiesData';
import { ACHIEVEMENT_BADGES } from '../data/rewardsAndChallenges';
import { AnimalAvatar, PipMascot } from './CartoonArt';
import { AnimatedPlaygroundScene } from './AnimatedPlaygroundScene';
import { MannifyLogo } from './MannifyLogo';

interface HomeViewProps {
  activeProfile: ViewerProfile;
  progress: UserProgress;
  todaysChallenge: DailyChallenge;
  onNavigate: (route: AppRoute) => void;
  onCompleteChallenge: (challenge: DailyChallenge) => void;
  onNextChallenge: () => void;
  onSpeakGreeting: (text: string) => void;
  onPlaySound?: (type: 'click' | 'success') => void;
  onOpenProfiles: () => void;
  onReplayWelcome: () => void;
  mascotMood: MascotMood;
}

export const HomeView: React.FC<HomeViewProps> = ({
  activeProfile,
  progress,
  todaysChallenge,
  onNavigate,
  onCompleteChallenge,
  onNextChallenge,
  onSpeakGreeting,
  onPlaySound,
  onOpenProfiles,
  onReplayWelcome,
  mascotMood,
}) => {
  const totalLessons = LEARNING_MODULES.reduce((acc, m) => acc + m.lessons.length, 0);
  const unlockedBadges = ACHIEVEMENT_BADGES.filter((b) => b.checkUnlocked(progress)).length;
  const isChallengeDone = progress.completedChallenges.includes(todaysChallenge.id);

  const navCards: {
    route: AppRoute;
    title: string;
    description: string;
    meta: string;
    bg: string;
    border: string;
    iconBg: string;
    iconColor: string;
    Icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      route: 'learn',
      title: 'Start Learning',
      description: 'Six playful adventures with magic words, kindness, and healthy habits.',
      meta: `${progress.completedLessons.length}/${totalLessons} Lessons Done`,
      bg: 'bg-sky-50 hover:bg-sky-100/80',
      border: 'border-sky-200',
      iconBg: 'bg-sky-500 text-white',
      iconColor: 'text-sky-700',
      Icon: BookOpen,
    },
    {
      route: 'games',
      title: 'Fun Games',
      description: 'Word puzzles, find-the-difference scenes, magic words, and sharing games.',
      meta: `${progress.gamesPlayed} Games Played`,
      bg: 'bg-emerald-50 hover:bg-emerald-100/80',
      border: 'border-emerald-200',
      iconBg: 'bg-emerald-500 text-white',
      iconColor: 'text-emerald-700',
      Icon: Gamepad2,
    },
    {
      route: 'stories',
      title: 'Story Time',
      description: 'Original animal tales & gentle Mahabharata-inspired values stories.',
      meta: `${progress.completedStories.length}/${STORIES_DATA.length} Stories Read`,
      bg: 'bg-violet-50 hover:bg-violet-100/80',
      border: 'border-violet-200',
      iconBg: 'bg-violet-500 text-white',
      iconColor: 'text-violet-700',
      Icon: Sparkles,
    },
    {
      route: 'rewards',
      title: 'My Rewards',
      description: 'Collect sparkling stars, achievement badges, and shiny hero trophies.',
      meta: `${unlockedBadges}/${ACHIEVEMENT_BADGES.length} Badges · ${progress.stars} Stars`,
      bg: 'bg-amber-50 hover:bg-amber-100/80',
      border: 'border-amber-200',
      iconBg: 'bg-amber-500 text-white',
      iconColor: 'text-amber-700',
      Icon: Trophy,
    },
  ];

  return (
    <div className="relative space-y-8">
      {/* Animated Floating Playground Backdrop Shapes */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
        <span className="absolute top-24 left-[6%] text-3xl opacity-55 animate-float-slow">☁️</span>
        <span className="absolute top-32 right-[8%] text-3xl opacity-55 animate-float-gentle">⭐</span>
        <span className="absolute bottom-28 left-[5%] text-2xl opacity-50 animate-twinkle">🌸</span>
        <span className="absolute bottom-24 right-[6%] text-3xl opacity-50 animate-float-slow">🌼</span>
      </div>

      {/* Hero Playground Stage */}
      <section className="relative z-10 overflow-hidden rounded-[2rem] border border-sky-200 bg-gradient-to-br from-sky-100 via-white to-amber-50 p-6 sm:p-8 lg:p-10 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Hero Greeting & Primary Actions */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <MannifyLogo size="md" showTagline />
                <button
                  type="button"
                  onClick={onOpenProfiles}
                  className="inline-flex items-center gap-2 rounded-2xl border border-sky-200 bg-white px-3.5 py-1.5 text-sm font-bold text-slate-800 hover:bg-sky-50"
                >
                  <AnimalAvatar character={activeProfile.avatar} size={28} />
                  <span>{activeProfile.displayName}</span>
                </button>
              </div>

              <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-tight">
                Learn Good Habits, Become a Little Hero!
              </h1>

              <p className="text-lg sm:text-xl font-semibold text-slate-700 max-w-2xl leading-relaxed">
                Hello, {activeProfile.displayName}! Are you ready to learn, play, and dream with magical manners?
              </p>
            </div>

            {/* Mascot Welcome Strip */}
            <div className="flex flex-col sm:flex-row items-center gap-4 rounded-3xl border border-sky-200/80 bg-white/90 p-4">
              <PipMascot mood={mascotMood} size="md" />
              <div className="flex-1 text-center sm:text-left space-y-2.5">
                <p className="text-base font-bold text-slate-800">
                  Hi {activeProfile.displayName}! I am Pip! Pick an adventure below to earn sparkling stars!
                </p>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                  <button
                    type="button"
                    onClick={() => onNavigate('learn')}
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-sky-600 px-6 py-3 text-base font-bold text-white shadow-xs transition-transform hover:bg-sky-700 active:scale-95 whitespace-nowrap shrink-0"
                  >
                    <BookOpen className="h-5 w-5" aria-hidden="true" />
                    <span>Start Learning</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onSpeakGreeting(
                        `Hello, ${activeProfile.displayName}! Welcome to Mannify. Are you ready to learn, play, and dream together?`
                      )
                    }
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl border border-sky-200 bg-sky-50 px-5 py-3 text-base font-bold text-sky-800 transition-colors hover:bg-sky-100 whitespace-nowrap shrink-0"
                  >
                    <Volume2 className="h-5 w-5" aria-hidden="true" />
                    <span>Hear Pip</span>
                  </button>
                  <button
                    type="button"
                    onClick={onReplayWelcome}
                    className="inline-flex min-h-[48px] items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                  >
                    <Sparkles className="h-4 w-4 text-amber-500" aria-hidden="true" />
                    <span>Welcome Show</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Hero Animated Animal & Butterfly Playground */}
          <div className="lg:col-span-5 flex">
            <AnimatedPlaygroundScene onPlaySound={onPlaySound} />
          </div>
        </div>
      </section>

      {/* Four Large Playful Navigation Cards */}
      <section aria-label="Main Activities" className="relative z-10">
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Choose Your Adventure
          </h2>
          <span className="text-sm font-bold text-slate-500 tabular-nums">
            {progress.stars} Stars Earned
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {navCards.map((card, index) => {
            const Icon = card.Icon;
            return (
              <motion.button
                key={card.route}
                type="button"
                onClick={() => onNavigate(card.route)}
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.16 }}
                className={`group flex flex-col justify-between rounded-3xl border ${card.border} ${card.bg} p-6 text-left shadow-xs transition-colors min-h-[210px]`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div
                      className={`flex h-14 w-14 items-center justify-center rounded-2xl ${card.iconBg} shadow-xs transition-transform group-hover:scale-105`}
                    >
                      <Icon className="h-7 w-7" aria-hidden="true" />
                    </div>
                    <span className="text-sm font-bold text-slate-500 tabular-nums">
                      0{index + 1}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="font-display text-2xl font-bold text-slate-900">
                      {card.title}
                    </h3>
                    <p className="text-sm font-semibold text-slate-600 leading-relaxed">
                      {card.description}
                    </p>
                  </div>
                </div>

                <div className={`mt-5 pt-3 border-t border-slate-900/10 text-sm font-bold ${card.iconColor} tabular-nums`}>
                  {card.meta}
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* Daily Manners Challenge */}
      <section
        aria-label="Daily Manners Challenge"
        className="relative z-10 rounded-3xl border border-rose-200 bg-gradient-to-r from-rose-50 via-amber-50 to-orange-50 p-6 sm:p-8"
      >
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white text-4xl shadow-xs border border-rose-100"
              aria-hidden="true"
            >
              {todaysChallenge.emoji}
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-rose-700">
                <span>Daily Manners Challenge</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">+{todaysChallenge.bonusStars} Bonus Stars</span>
              </div>
              <h2 className="font-display text-2xl font-bold text-slate-900">
                {todaysChallenge.title}
              </h2>
              <p className="text-base font-semibold text-slate-700 max-w-2xl">
                {todaysChallenge.description}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              disabled={isChallengeDone}
              onClick={() => onCompleteChallenge(todaysChallenge)}
              className={`inline-flex min-h-[48px] items-center gap-2 rounded-2xl px-6 py-3 text-base font-bold transition-transform whitespace-nowrap shrink-0 ${
                isChallengeDone
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200 cursor-default'
                  : 'bg-rose-600 text-white hover:bg-rose-700 active:scale-95 shadow-xs'
              }`}
            >
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              <span>{isChallengeDone ? 'Challenge Completed!' : 'I Did It!'}</span>
            </button>

            <button
              type="button"
              onClick={onNextChallenge}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
              title="Try another kindness challenge"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Another Mission</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
