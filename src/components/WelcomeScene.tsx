import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, SkipForward, UserCheck, Volume2 } from 'lucide-react';
import { ViewerProfile } from '../types/manners';
import { MannifyLogo } from './MannifyLogo';
import { AnimalAvatar, PipMascot } from './CartoonArt';

interface WelcomeSceneProps {
  activeProfile: ViewerProfile;
  onEnterApp: () => void;
  onOpenProfiles: () => void;
  onSpeakGreeting: (text: string) => void;
}

export const WelcomeScene: React.FC<WelcomeSceneProps> = ({
  activeProfile,
  onEnterApp,
  onOpenProfiles,
  onSpeakGreeting,
}) => {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const t1 = window.setTimeout(() => setStep(1), 350);
    const t2 = window.setTimeout(() => setStep(2), 950);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-sky-100 via-[#F4FAFF] to-amber-50 p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to Mannify"
    >
      {/* Floating Sky Decorations */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <span className="absolute top-10 left-[8%] text-4xl opacity-60 animate-float-slow">☁️</span>
        <span className="absolute top-16 right-[12%] text-3xl opacity-70 animate-twinkle">⭐</span>
        <span className="absolute bottom-14 left-[12%] text-3xl opacity-60 animate-float-gentle">🌸</span>
        <span className="absolute bottom-12 right-[10%] text-4xl opacity-60 animate-float-slow">🌈</span>
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="relative w-full max-w-3xl rounded-[2rem] border-2 border-sky-200 bg-white/95 p-6 sm:p-10 shadow-xl space-y-6 text-center"
      >
        {/* Top Row: Logo + Skip Intro */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <MannifyLogo size="lg" showTagline />
          <button
            type="button"
            onClick={onEnterApp}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0"
          >
            <span>Skip Intro</span>
            <SkipForward className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Animated Character Greeting Stage */}
        <div className="rounded-3xl border border-sky-100 bg-gradient-to-b from-sky-50/80 to-amber-50/60 px-4 py-6 sm:py-8">
          <div className="flex items-end justify-center gap-3 sm:gap-7">
            <motion.div
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: step >= 1 ? 1 : 0, x: step >= 1 ? 0 : -24 }}
              transition={{ duration: 0.4 }}
              className="hidden sm:block"
            >
              <AnimalAvatar character="bunny" size={88} mood="waving" bounce />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.85 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.4 }}
            >
              <PipMascot mood="waving" size="lg" />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: step >= 1 ? 1 : 0, x: step >= 1 ? 0 : 24 }}
              transition={{ duration: 0.4 }}
              className="hidden sm:block"
            >
              <AnimalAvatar character="bear" size={88} mood="clapping" bounce />
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: step >= 2 ? 1 : 0.9, y: 0 }}
            transition={{ duration: 0.35 }}
            className="mt-4 space-y-2"
          >
            <p className="text-sm font-bold text-sky-700">
              Playing as {activeProfile.displayName}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
              Hello, {activeProfile.displayName}!
            </h1>
            <p className="mx-auto max-w-xl text-base sm:text-lg font-semibold text-slate-700">
              Pip and friends saved a spot for you! Come explore magic words, playful puzzles, and heartwarming stories.
            </p>
          </motion.div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onEnterApp}
            className="inline-flex min-h-[52px] items-center gap-2 rounded-2xl bg-sky-600 px-8 py-3 text-lg font-bold text-white shadow-sm transition-transform hover:bg-sky-700 active:scale-95 whitespace-nowrap shrink-0"
          >
            <span>Explore Mannify</span>
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onOpenProfiles}
            className="inline-flex min-h-[52px] items-center gap-2 rounded-2xl border border-violet-200 bg-violet-50 px-5 py-3 text-base font-bold text-violet-800 hover:bg-violet-100 whitespace-nowrap shrink-0"
          >
            <UserCheck className="h-5 w-5" aria-hidden="true" />
            <span>Switch or Add Profile</span>
          </button>

          <button
            type="button"
            onClick={() =>
              onSpeakGreeting(
                `Hello, ${activeProfile.displayName}! Welcome to Mannify. Let us learn, play, and dream together!`
              )
            }
            className="inline-flex min-h-[52px] items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-3 text-base font-bold text-amber-900 hover:bg-amber-100 whitespace-nowrap shrink-0"
          >
            <Volume2 className="h-5 w-5" aria-hidden="true" />
            <span>Hear Greeting</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};
