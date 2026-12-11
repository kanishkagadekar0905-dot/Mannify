import React, { useState } from 'react';
import { motion } from 'motion/react';
import { AnimalAvatar, PipMascot } from './CartoonArt';

interface AnimatedPlaygroundSceneProps {
  onPlaySound?: (type: 'click' | 'success') => void;
  className?: string;
}

const ButterFlySVG: React.FC<{ wingColorA: string; wingColorB: string }> = ({
  wingColorA,
  wingColorB,
}) => (
  <svg viewBox="0 0 48 40" className="h-9 w-11 drop-shadow-xs" aria-hidden="true">
    {/* Left & Right Flapping Wings */}
    <motion.g
      animate={{ scaleX: [1, 0.45, 1] }}
      transition={{ duration: 0.36, repeat: Infinity, ease: 'easeInOut' }}
      style={{ transformOrigin: '24px 20px' }}
    >
      <ellipse cx="14" cy="14" rx="11" ry="9" transform="rotate(-18 14 14)" fill={wingColorA} stroke="#1E293B" strokeWidth="1.8" />
      <ellipse cx="34" cy="14" rx="11" ry="9" transform="rotate(18 34 14)" fill={wingColorA} stroke="#1E293B" strokeWidth="1.8" />
      <ellipse cx="15" cy="27" rx="8" ry="6.5" transform="rotate(14 15 27)" fill={wingColorB} stroke="#1E293B" strokeWidth="1.8" />
      <ellipse cx="33" cy="27" rx="8" ry="6.5" transform="rotate(-14 33 27)" fill={wingColorB} stroke="#1E293B" strokeWidth="1.8" />
      <circle cx="13" cy="13" r="2.8" fill="#FFFFFF" opacity="0.75" />
      <circle cx="35" cy="13" r="2.8" fill="#FFFFFF" opacity="0.75" />
    </motion.g>
    {/* Body & Antennae */}
    <rect x="22" y="10" width="4" height="20" rx="2" fill="#1E293B" />
    <path d="M23 10 Q19 4 16 5" fill="none" stroke="#1E293B" strokeWidth="1.6" strokeLinecap="round" />
    <path d="M25 10 Q29 4 32 5" fill="none" stroke="#1E293B" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

export const AnimatedPlaygroundScene: React.FC<AnimatedPlaygroundSceneProps> = ({
  onPlaySound,
  className = '',
}) => {
  const [cheerBubble, setCheerBubble] = useState<string>('Tap any animal or butterfly!');

  const triggerBuddyTap = (text: string) => {
    onPlaySound?.('success');
    setCheerBubble(text);
  };

  return (
    <div
      className={`relative w-full min-h-[300px] sm:min-h-[340px] lg:h-full overflow-hidden rounded-3xl border border-amber-200/90 bg-gradient-to-b from-sky-200 via-sky-100 to-emerald-100 shadow-xs select-none ${className}`}
      aria-label="Animated playground with moving animal friends and fluttering butterflies"
    >
      {/* Smiling Sun */}
      <motion.div
        animate={{ rotate: [0, 8, -8, 0], scale: [1, 1.05, 1] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-3 right-4 z-10 cursor-pointer"
        onClick={() => triggerBuddyTap('Sunshine hello! Have a kind day! ☀️')}
        role="button"
        tabIndex={0}
        aria-label="Tap smiling sun"
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            triggerBuddyTap('Sunshine hello! Have a kind day! ☀️');
          }
        }}
      >
        <svg viewBox="0 0 64 64" className="h-14 w-14 sm:h-16 sm:w-16">
          <circle cx="32" cy="32" r="24" fill="#FDE047" opacity="0.45" />
          <circle cx="32" cy="32" r="18" fill="#FACC15" stroke="#F59E0B" strokeWidth="2" />
          <circle cx="26" cy="29" r="2.2" fill="#1E293B" />
          <circle cx="38" cy="29" r="2.2" fill="#1E293B" />
          <ellipse cx="22" cy="34" rx="2.8" ry="1.8" fill="#FB7185" opacity="0.7" />
          <ellipse cx="42" cy="34" rx="2.8" ry="1.8" fill="#FB7185" opacity="0.7" />
          <path d="M26 35 Q32 41 38 35" fill="none" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      </motion.div>

      {/* Drifting Clouds */}
      <motion.div
        animate={{ x: [-12, 24, -12] }}
        transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute top-4 left-4 text-3xl sm:text-4xl opacity-90"
        aria-hidden="true"
      >
        ☁️
      </motion.div>
      <motion.div
        animate={{ x: [14, -20, 14] }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute top-12 left-[42%] text-2xl sm:text-3xl opacity-85"
        aria-hidden="true"
      >
        ☁️
      </motion.div>

      {/* Pastel Rainbow Arch */}
      <svg
        viewBox="0 0 360 160"
        className="pointer-events-none absolute top-8 left-1/2 -translate-x-1/2 w-[92%] opacity-75"
        aria-hidden="true"
      >
        <path d="M25 145 A155 125 0 0 1 335 145" fill="none" stroke="#FDA4AF" strokeWidth="10" strokeLinecap="round" />
        <path d="M38 145 A142 112 0 0 1 322 145" fill="none" stroke="#FDE047" strokeWidth="10" strokeLinecap="round" />
        <path d="M51 145 A129 99 0 0 1 309 145" fill="none" stroke="#6EE7B7" strokeWidth="10" strokeLinecap="round" />
        <path d="M64 145 A116 86 0 0 1 296 145" fill="none" stroke="#7DD3FC" strokeWidth="10" strokeLinecap="round" />
      </svg>

      {/* Interactive Speech Pill Banner */}
      <div className="relative z-20 mx-auto mt-3 w-fit max-w-[85%] rounded-2xl border border-white bg-white/90 px-3.5 py-1.5 text-center text-xs sm:text-sm font-bold text-slate-800 shadow-xs">
        {cheerBubble}
      </div>

      {/* Rolling Meadow Hills */}
      <svg
        viewBox="0 0 400 130"
        preserveAspectRatio="none"
        className="pointer-events-none absolute bottom-0 inset-x-0 h-[48%] w-full"
        aria-hidden="true"
      >
        <path d="M0 45 Q110 8 220 42 T400 32 L400 130 L0 130 Z" fill="#86EFAC" />
        <path d="M0 62 Q140 30 260 66 T400 54 L400 130 L0 130 Z" fill="#4ADE80" opacity="0.55" />
      </svg>

      {/* Swaying Meadow Flowers */}
      {[
        { left: '6%', bottom: '8%', emoji: '🌸', delay: 0 },
        { left: '24%', bottom: '5%', emoji: '🌼', delay: 0.4 },
        { left: '72%', bottom: '6%', emoji: '🌷', delay: 0.8 },
        { left: '89%', bottom: '9%', emoji: '🌻', delay: 1.1 },
      ].map((fl, i) => (
        <motion.span
          key={i}
          animate={{ rotate: [-8, 8, -8] }}
          transition={{ duration: 2.8, delay: fl.delay, repeat: Infinity, ease: 'easeInOut' }}
          style={{ left: fl.left, bottom: fl.bottom }}
          className="pointer-events-none absolute text-xl sm:text-2xl origin-bottom"
          aria-hidden="true"
        >
          {fl.emoji}
        </motion.span>
      ))}

      {/* Butterfly 1: Fluttering Left-to-Right-to-Top */}
      <motion.button
        type="button"
        onClick={() => triggerBuddyTap('Flutter-bye! Politeness makes hearts fly! 🦋')}
        animate={{
          left: ['8%', '64%', '36%', '78%', '8%'],
          top: ['26%', '14%', '42%', '24%', '26%'],
          rotate: [8, -10, 12, -8, 8],
        }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute z-20 cursor-pointer rounded-full p-1"
        aria-label="Pink butterfly fluttering around"
      >
        <ButterFlySVG wingColorA="#F472B6" wingColorB="#C084FC" />
      </motion.button>

      {/* Butterfly 2: Fluttering Right-to-Left */}
      <motion.button
        type="button"
        onClick={() => triggerBuddyTap('Flap, flap! You spotted the sunny butterfly! ✨')}
        animate={{
          left: ['74%', '16%', '54%', '24%', '74%'],
          top: ['44%', '20%', '30%', '50%', '44%'],
          rotate: [-10, 12, -8, 10, -10],
        }}
        transition={{ duration: 10.5, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute z-20 cursor-pointer rounded-full p-1"
        aria-label="Sunny orange butterfly fluttering around"
      >
        <ButterFlySVG wingColorA="#FBBF24" wingColorB="#FB7185" />
      </motion.button>

      {/* Moving Animal Characters Along the Meadow */}
      {/* 1. Bella Bunny hopping along the left */}
      <motion.button
        type="button"
        onClick={() => triggerBuddyTap('Bunny says: "Sharing makes playtime double fun!" 🐰')}
        animate={{ x: [0, 22, 0, -10, 0], y: [0, -14, 0, -10, 0] }}
        transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute bottom-7 left-[7%] z-10 cursor-pointer rounded-full"
        aria-label="Bella Bunny hopping"
      >
        <AnimalAvatar character="bunny" size={68} mood="waving" />
      </motion.button>

      {/* 2. Pip Panda waving and bouncing in center */}
      <motion.button
        type="button"
        onClick={() => triggerBuddyTap('Pip says: "Please and Thank You are super magic!" 🐼')}
        animate={{ y: [0, -10, 0], rotate: [-3, 3, -3] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 cursor-pointer rounded-full"
        aria-label="Pip the Panda waving"
      >
        <PipMascot mood="dancing" size="md" />
      </motion.button>

      {/* 3. Barnaby Bear & Fox strolling/clapping on right */}
      <motion.button
        type="button"
        onClick={() => triggerBuddyTap('Fox & Bear say: "Always wait kindly and help friends!" 🦊')}
        animate={{ x: [0, -18, 0, 12, 0], y: [0, -8, 0] }}
        transition={{ duration: 4.4, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute bottom-7 right-[18%] z-10 cursor-pointer rounded-full"
        aria-label="Fox friend moving"
      >
        <AnimalAvatar character="fox" size={64} mood="clapping" />
      </motion.button>

      {/* 4. Duckling waddling along the lower right */}
      <motion.button
        type="button"
        onClick={() => triggerBuddyTap('Quack! "Good morning!" brings big smiles! 🐥')}
        animate={{ x: [0, -24, 0], y: [0, -6, 0, -6, 0] }}
        transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute bottom-4 right-[4%] z-10 cursor-pointer rounded-full"
        aria-label="Duckling waddling"
      >
        <AnimalAvatar character="duckling" size={54} mood="jumping" />
      </motion.button>
    </div>
  );
};
