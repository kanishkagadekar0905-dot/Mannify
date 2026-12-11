import React from 'react';
import { motion } from 'motion/react';
import { Award, Star, Trophy, Sparkles } from 'lucide-react';
import { ACHIEVEMENT_BADGES } from '../data/rewardsAndChallenges';
import { LEARNING_MODULES } from '../data/modulesData';
import { STORIES_DATA } from '../data/storiesData';
import { UserProgress } from '../types/manners';

interface RewardsViewProps {
  progress: UserProgress;
  onCelebrate: (message: string) => void;
  onPlaySound: (type: 'click' | 'success' | 'tryAgain' | 'celebration') => void;
}

const TROPHY_TIERS = [
  { id: 'bronze', name: 'Bronze Helper Trophy', starsRequired: 5, emoji: '🥉', color: 'bg-orange-50 border-orange-200 text-orange-900' },
  { id: 'silver', name: 'Silver Friend Trophy', starsRequired: 15, emoji: '🥈', color: 'bg-slate-50 border-slate-200 text-slate-900' },
  { id: 'gold', name: 'Gold Manners Trophy', starsRequired: 30, emoji: '🥇', color: 'bg-amber-50 border-amber-200 text-amber-900' },
  { id: 'rainbow', name: 'Rainbow Hero Trophy', starsRequired: 50, emoji: '🏆', color: 'bg-violet-50 border-violet-200 text-violet-900' },
];

export const RewardsView: React.FC<RewardsViewProps> = ({
  progress,
  onCelebrate,
  onPlaySound,
}) => {
  const totalLessons = LEARNING_MODULES.reduce((sum, m) => sum + m.lessons.length, 0);
  const unlockedBadgesCount = ACHIEVEMENT_BADGES.filter((b) =>
    b.checkUnlocked(progress)
  ).length;

  return (
    <div className="space-y-8">
      {/* Header Summary Banner */}
      <section className="rounded-[2rem] border border-amber-200 bg-gradient-to-r from-amber-50 via-yellow-50 to-orange-50 p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <p className="text-sm font-bold text-amber-700">Little Hero Trophy Room</p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
              My Rewards & Badges
            </h1>
            <p className="text-base font-semibold text-slate-700">
              Earn stars by finishing lessons, playing mini-games, reading stories, and completing daily missions!
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <div className="rounded-3xl border border-amber-200 bg-white px-6 py-4 text-center shadow-xs">
              <div className="flex items-center justify-center gap-2 text-amber-500">
                <Star className="h-7 w-7 fill-amber-400" aria-hidden="true" />
                <span className="font-display text-4xl font-bold text-slate-900 tabular-nums">
                  {progress.stars}
                </span>
              </div>
              <p className="mt-1 text-xs font-bold text-slate-600">Total Stars</p>
            </div>

            <div className="rounded-3xl border border-violet-200 bg-white px-6 py-4 text-center shadow-xs">
              <div className="flex items-center justify-center gap-2 text-violet-600">
                <Award className="h-7 w-7" aria-hidden="true" />
                <span className="font-display text-4xl font-bold text-slate-900 tabular-nums">
                  {unlockedBadgesCount}/{ACHIEVEMENT_BADGES.length}
                </span>
              </div>
              <p className="mt-1 text-xs font-bold text-slate-600">Badges Earned</p>
            </div>
          </div>
        </div>

        {/* Overall Progress Indicators */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl bg-white/90 border border-amber-100 p-4 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-slate-600">
              <span>Lessons</span>
              <span className="tabular-nums">
                {progress.completedLessons.length}/{totalLessons}
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-sky-500 transition-all"
                style={{
                  width: `${Math.round(
                    (progress.completedLessons.length / totalLessons) * 100
                  )}%`,
                }}
              />
            </div>
          </div>

          <div className="rounded-2xl bg-white/90 border border-amber-100 p-4 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-slate-600">
              <span>Stories</span>
              <span className="tabular-nums">
                {progress.completedStories.length}/{STORIES_DATA.length}
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-violet-500 transition-all"
                style={{
                  width: `${Math.round(
                    (progress.completedStories.length / STORIES_DATA.length) * 100
                  )}%`,
                }}
              />
            </div>
          </div>

          <div className="rounded-2xl bg-white/90 border border-amber-100 p-4 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-slate-600">
              <span>Games & Challenges</span>
              <span className="tabular-nums">
                {progress.gamesPlayed} Games · {progress.completedChallenges.length} Challenges
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all"
                style={{
                  width: `${Math.min(100, (progress.gamesPlayed + progress.completedChallenges.length) * 15)}%`,
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Achievement Badges */}
      <section aria-label="Achievement Badges" className="space-y-4">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
          Achievement Badges
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {ACHIEVEMENT_BADGES.map((badge) => {
            const unlocked = badge.checkUnlocked(progress);
            const fraction = Math.round(badge.getProgressFraction(progress) * 100);

            return (
              <motion.div
                key={badge.id}
                whileHover={unlocked ? { y: -3 } : undefined}
                onClick={() => {
                  if (unlocked) {
                    onPlaySound('celebration');
                    onCelebrate(`${badge.title} Unlocked! ${badge.emoji}`);
                  }
                }}
                className={`rounded-3xl border p-6 space-y-4 transition-all ${
                  unlocked
                    ? `${badge.colorBg} ${badge.colorBorder} cursor-pointer shadow-xs`
                    : 'border-slate-200 bg-white opacity-85'
                }`}
              >
                <div className="flex items-center justify-between">
                  <motion.span
                    animate={unlocked ? { rotate: [0, -8, 8, 0], scale: [1, 1.1, 1] } : undefined}
                    transition={unlocked ? { duration: 2.5, repeat: Infinity } : undefined}
                    className={`flex h-14 w-14 items-center justify-center rounded-2xl text-3xl ${
                      unlocked ? 'bg-white shadow-xs' : 'bg-slate-100 grayscale'
                    }`}
                    aria-hidden="true"
                  >
                    {badge.emoji}
                  </motion.span>
                  <span
                    className={`text-xs font-bold ${
                      unlocked ? 'text-emerald-700' : 'text-slate-500'
                    }`}
                  >
                    {unlocked ? 'Unlocked!' : badge.requirementText}
                  </span>
                </div>

                <div>
                  <h3 className="font-display text-xl font-bold text-slate-900">
                    {badge.title}
                  </h3>
                  <p className="mt-1 text-sm font-semibold text-slate-600">
                    {badge.description}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-white border border-slate-200/70">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        unlocked ? 'bg-emerald-500' : 'bg-amber-400'
                      }`}
                      style={{ width: `${unlocked ? 100 : fraction}%` }}
                    />
                  </div>
                  <p className="text-right text-xs font-bold text-slate-500 tabular-nums">
                    {unlocked ? '100% Complete' : `${fraction}%`}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Animated Trophies Shelf */}
      <section aria-label="Animated Trophies" className="space-y-4">
        <div className="flex items-center gap-2">
          <Trophy className="h-6 w-6 text-amber-500" aria-hidden="true" />
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Animated Trophies
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {TROPHY_TIERS.map((trophy) => {
            const earned = progress.stars >= trophy.starsRequired;
            return (
              <motion.div
                key={trophy.id}
                animate={earned ? { y: [0, -5, 0] } : undefined}
                transition={earned ? { duration: 2.6, repeat: Infinity, ease: 'easeInOut' } : undefined}
                className={`rounded-3xl border p-6 text-center space-y-3 ${
                  earned ? trophy.color : 'border-slate-200 bg-white opacity-70'
                }`}
              >
                <div
                  className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl text-4xl ${
                    earned ? 'bg-white shadow-xs' : 'bg-slate-100 grayscale'
                  }`}
                  aria-hidden="true"
                >
                  {trophy.emoji}
                </div>
                <h3 className="font-display text-lg font-bold">{trophy.name}</h3>
                <p className="text-xs font-bold tabular-nums">
                  {earned ? (
                    <span className="inline-flex items-center gap-1 text-emerald-700">
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      Earned!
                    </span>
                  ) : (
                    `Collect ${trophy.starsRequired} Stars`
                  )}
                </p>
              </motion.div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
