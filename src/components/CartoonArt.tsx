import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AnimalCharacter, LessonSceneKey, MascotMood } from '../types/manners';

interface PipMascotProps {
  mood?: MascotMood;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const PipMascot: React.FC<PipMascotProps> = ({
  mood = 'waving',
  size = 'md',
  className = '',
}) => {
  const dims =
    size === 'sm'
      ? 'w-16 h-16'
      : size === 'lg'
      ? 'w-36 h-36 sm:w-44 sm:h-44'
      : 'w-24 h-24';

  const getBodyAnimation = () => {
    switch (mood) {
      case 'jumping':
        return { y: [0, -14, 0, -9, 0], scale: [1, 1.04, 1, 1.03, 1] };
      case 'dancing':
        return { rotate: [-5, 5, -5, 5, 0], y: [0, -6, 0, -6, 0] };
      case 'clapping':
        return { scale: [1, 1.05, 0.98, 1.05, 1] };
      case 'encouraging':
        return { rotate: [0, -3, 3, 0], y: [0, -3, 0] };
      case 'thinking':
        return { rotate: [-2, 2, -2], y: [0, -2, 0] };
      default:
        return { y: [0, -4, 0] };
    }
  };

  return (
    <motion.div
      className={`relative inline-flex items-center justify-center select-none ${dims} ${className}`}
      animate={getBodyAnimation()}
      transition={{
        duration: mood === 'idle' ? 3.2 : 1.15,
        repeat:
          mood === 'idle' || mood === 'waving' || mood === 'dancing' || mood === 'thinking'
            ? Infinity
            : 1,
        ease: 'easeInOut',
      }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 130 130" className="w-full h-full drop-shadow-sm">
        <defs>
          <radialGradient id="pipBodyGrad" cx="45%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#F1F5F9" />
          </radialGradient>
          <linearGradient id="pipCapeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#0284C7" />
          </linearGradient>
        </defs>

        {/* Ground Shadow */}
        <ellipse cx="65" cy="118" rx="30" ry="5.5" fill="#0F172A" opacity="0.1" />

        {/* Hero Cape Flowing */}
        <path
          d="M34 70 Q18 102 35 115 Q65 119 95 115 Q112 102 96 70 Z"
          fill="url(#pipCapeGrad)"
          stroke="#0369A1"
          strokeWidth="2.4"
        />

        {/* Ears with warm inner tufts */}
        <circle cx="37" cy="31" r="13.5" fill="#1E293B" />
        <circle cx="93" cy="31" r="13.5" fill="#1E293B" />
        <circle cx="37" cy="31" r="6.2" fill="#FDE68A" />
        <circle cx="93" cy="31" r="6.2" fill="#FDE68A" />

        {/* Torso */}
        <ellipse cx="65" cy="91" rx="27" ry="24" fill="url(#pipBodyGrad)" stroke="#1E293B" strokeWidth="2.8" />
        {/* Shoulder Band */}
        <path d="M40 80 Q65 69 90 80 L90 88 Q65 78 40 88 Z" fill="#1E293B" />

        {/* Gold Hero Star Badge */}
        <polygon
          points="65,83 68,90 75,90 69.5,94.5 71.5,101.5 65,97 58.5,101.5 60.5,94.5 55,90 62,90"
          fill="#FBBF24"
          stroke="#D97706"
          strokeWidth="1.2"
        />

        {/* Head with fluffy cheek contour */}
        <path
          d="M32 52 C32 31, 98 31, 98 52 C99 70, 84 78, 65 78 C46 78, 31 70, 32 52 Z"
          fill="url(#pipBodyGrad)"
          stroke="#1E293B"
          strokeWidth="2.8"
        />
        {/* Little head tuft */}
        <path d="M61 32 Q65 23 70 32" fill="none" stroke="#1E293B" strokeWidth="2.8" strokeLinecap="round" />

        {/* Expressive Eye Patches */}
        <ellipse cx="50" cy="51" rx="9" ry="11" transform="rotate(-14 50 51)" fill="#1E293B" />
        <ellipse cx="80" cy="51" rx="9" ry="11" transform="rotate(14 80 51)" fill="#1E293B" />

        {/* Eyebrows */}
        {mood === 'thinking' ? (
          <>
            <path d="M43 38 Q50 35 56 39" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" fill="none" />
            <path d="M74 37 Q80 32 87 36" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          </>
        ) : (
          <>
            <path d="M43 38 Q50 34 57 38" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" fill="none" />
            <path d="M73 38 Q80 34 87 38" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          </>
        )}

        {/* Eyes */}
        {mood === 'clapping' || mood === 'jumping' ? (
          <>
            <path d="M45 52 Q50 45 55 52" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" fill="none" />
            <path d="M75 52 Q80 45 85 52" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" fill="none" />
          </>
        ) : (
          <>
            <circle cx="50" cy="50" r="4.2" fill="#FFFFFF" />
            <circle cx="80" cy="50" r="4.2" fill="#FFFFFF" />
            <circle cx="51" cy="50" r="2.1" fill="#0F172A" />
            <circle cx="81" cy="50" r="2.1" fill="#0F172A" />
            <circle cx="52" cy="48.5" r="1.1" fill="#FFFFFF" />
            <circle cx="82" cy="48.5" r="1.1" fill="#FFFFFF" />
          </>
        )}

        {/* Rosy Cheeks */}
        <ellipse cx="39" cy="60" rx="5.5" ry="3.4" fill="#FDA4AF" opacity="0.85" />
        <ellipse cx="91" cy="60" rx="5.5" ry="3.4" fill="#FDA4AF" opacity="0.85" />

        {/* Nose & Expressive Mouth */}
        <ellipse cx="65" cy="58" rx="4.8" ry="3.4" fill="#1E293B" />
        {mood === 'thinking' ? (
          <path d="M60 66 Q65 64 70 67" stroke="#1E293B" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        ) : mood === 'jumping' || mood === 'clapping' || mood === 'dancing' ? (
          <path d="M56 63 Q65 73 74 63 Z" fill="#FB7185" stroke="#1E293B" strokeWidth="2" strokeLinejoin="round" />
        ) : (
          <path d="M56 64 Q65 71 74 64" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        )}

        {/* Natural Paws / Arms */}
        <g className={mood === 'waving' || mood === 'dancing' ? 'animate-wave-arm' : ''}>
          <ellipse
            cx={mood === 'clapping' ? '48' : mood === 'waving' ? '28' : '31'}
            cy={mood === 'waving' ? '56' : mood === 'clapping' ? '82' : '79'}
            rx="8.5"
            ry="14"
            transform={
              mood === 'waving'
                ? 'rotate(-38 28 56)'
                : mood === 'clapping'
                ? 'rotate(35 48 82)'
                : 'rotate(22 31 79)'
            }
            fill="#1E293B"
          />
        </g>

        <ellipse
          cx={mood === 'clapping' ? '82' : mood === 'thinking' ? '84' : '99'}
          cy={mood === 'jumping' ? '61' : mood === 'thinking' ? '66' : mood === 'clapping' ? '82' : '79'}
          rx="8.5"
          ry="14"
          transform={
            mood === 'jumping'
              ? 'rotate(38 99 61)'
              : mood === 'thinking'
              ? 'rotate(-35 84 66)'
              : mood === 'clapping'
              ? 'rotate(-35 82 82)'
              : 'rotate(-22 99 79)'
          }
          fill="#1E293B"
        />

        {/* Feet with soft paw pads */}
        <ellipse cx="49" cy="113" rx="11" ry="7" fill="#1E293B" />
        <ellipse cx="81" cy="113" rx="11" ry="7" fill="#1E293B" />
        <ellipse cx="49" cy="114" rx="5" ry="3.2" fill="#FDA4AF" opacity="0.65" />
        <ellipse cx="81" cy="114" rx="5" ry="3.2" fill="#FDA4AF" opacity="0.65" />
      </svg>
    </motion.div>
  );
};

interface AnimalAvatarProps {
  character: AnimalCharacter;
  size?: number;
  bounce?: boolean;
  mood?: MascotMood;
  className?: string;
}

const ANIMAL_COLORS: Record<
  AnimalCharacter,
  { fur: string; furShade: string; innerEar: string; accent: string; nose: string; label: string }
> = {
  panda: { fur: '#FFFFFF', furShade: '#F1F5F9', innerEar: '#1E293B', accent: '#38BDF8', nose: '#1E293B', label: 'Panda' },
  bunny: { fur: '#FFF5F7', furShade: '#FCE7F3', innerEar: '#FDA4AF', accent: '#60A5FA', nose: '#FB7185', label: 'Bunny' },
  bear: { fur: '#D97706', furShade: '#B45309', innerEar: '#FDE68A', accent: '#FBBF24', nose: '#451A03', label: 'Bear' },
  elephant: { fur: '#BAE6FD', furShade: '#7DD3FC', innerEar: '#FBCFE8', accent: '#0284C7', nose: '#38BDF8', label: 'Elephant' },
  monkey: { fur: '#B45309', furShade: '#92400E', innerEar: '#FDE68A', accent: '#34D399', nose: '#451A03', label: 'Monkey' },
  squirrel: { fur: '#EA580C', furShade: '#C2410C', innerEar: '#FED7AA', accent: '#10B981', nose: '#431407', label: 'Squirrel' },
  fox: { fur: '#F97316', furShade: '#EA580C', innerEar: '#FFF7ED', accent: '#34D399', nose: '#1E293B', label: 'Fox' },
  duckling: { fur: '#FDE047', furShade: '#FACC15', innerEar: '#FEF08A', accent: '#FB923C', nose: '#EA580C', label: 'Duckling' },
  turtle: { fur: '#6EE7B7', furShade: '#34D399', innerEar: '#A7F3D0', accent: '#059669', nose: '#065F46', label: 'Turtle' },
  hedgehog: { fur: '#FEF3C7', furShade: '#FDE68A', innerEar: '#FDBA74', accent: '#FB7185', nose: '#451A03', label: 'Hedgehog' },
  lion: { fur: '#FBBF24', furShade: '#F59E0B', innerEar: '#FEF3C7', accent: '#EA580C', nose: '#78350F', label: 'Lion Cub' },
  deer: { fur: '#D97706', furShade: '#B45309', innerEar: '#FDE68A', accent: '#34D399', nose: '#451A03', label: 'Fawn' },
  owl: { fur: '#A78BFA', furShade: '#8B5CF6', innerEar: '#EDE9FE', accent: '#FBBF24', nose: '#F59E0B', label: 'Wise Owl' },
  peacock: { fur: '#38BDF8', furShade: '#0284C7', innerEar: '#A7F3D0', accent: '#10B981', nose: '#F59E0B', label: 'Peacock' },
};

export const AnimalAvatar: React.FC<AnimalAvatarProps> = ({
  character,
  size = 80,
  bounce = false,
  mood = 'idle',
  className = '',
}) => {
  const c = ANIMAL_COLORS[character];
  const happySquint = mood === 'clapping' || mood === 'jumping';

  return (
    <motion.div
      style={{ width: size, height: size }}
      className={`inline-flex items-center justify-center shrink-0 select-none ${className}`}
      animate={
        mood === 'jumping'
          ? { y: [0, -10, 0] }
          : mood === 'dancing'
          ? { rotate: [-4, 4, -4, 0] }
          : bounce
          ? { y: [0, -5, 0] }
          : undefined
      }
      transition={
        bounce || mood === 'jumping' || mood === 'dancing'
          ? { duration: mood === 'jumping' ? 0.9 : 2.3, repeat: Infinity, ease: 'easeInOut' }
          : undefined
      }
      aria-label={c.label}
    >
      <svg viewBox="0 0 110 110" className="w-full h-full drop-shadow-xs">
        {/* Soft Pastel Halo */}
        <circle cx="55" cy="56" r="48" fill={c.accent} opacity="0.16" />

        {/* Peacock Plume Behind Head */}
        {character === 'peacock' && (
          <g>
            {[-42, -21, 0, 21, 42].map((deg, idx) => (
              <g key={idx} transform={`rotate(${deg} 55 62)`}>
                <ellipse cx="55" cy="20" rx="9" ry="15" fill="#10B981" stroke="#065F46" strokeWidth="1.5" />
                <circle cx="55" cy="17" r="4.5" fill="#1D4ED8" />
                <circle cx="55" cy="17" r="2" fill="#FBBF24" />
              </g>
            ))}
          </g>
        )}

        {/* Lion Fluffy Mane */}
        {character === 'lion' && (
          <g>
            <circle cx="55" cy="52" r="35" fill="#B45309" stroke="#78350F" strokeWidth="2.2" strokeDasharray="10 4" />
            <circle cx="55" cy="52" r="31" fill="#D97706" />
          </g>
        )}

        {/* Cute Shoulders / Little Collar / Capelet */}
        <path
          d="M32 95 C32 76, 78 76, 78 95 Z"
          fill={c.accent}
          opacity="0.9"
          stroke="#1E293B"
          strokeWidth="2.2"
        />
        <path d="M47 81 Q55 88 63 81" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />

        {/* Waving Little Paw */}
        <motion.g
          animate={mood === 'waving' || bounce ? { rotate: [-12, 16, -12] } : undefined}
          transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '28px 86px' }}
        >
          <ellipse cx="24" cy="82" rx="6.5" ry="9" transform="rotate(-25 24 82)" fill={c.fur} stroke="#1E293B" strokeWidth="2.1" />
        </motion.g>
        <ellipse cx="86" cy="84" rx="6.5" ry="9" transform="rotate(25 86 84)" fill={c.fur} stroke="#1E293B" strokeWidth="2.1" />

        {/* Ears / Antlers / Feathers */}
        {character === 'bunny' ? (
          <>
            <ellipse cx="40" cy="24" rx="8.5" ry="20" transform="rotate(-11 40 24)" fill={c.fur} stroke="#1E293B" strokeWidth="2.4" />
            <ellipse cx="40" cy="24" rx="4.2" ry="12" transform="rotate(-11 40 24)" fill={c.innerEar} />
            <ellipse cx="70" cy="24" rx="8.5" ry="20" transform="rotate(11 70 24)" fill={c.fur} stroke="#1E293B" strokeWidth="2.4" />
            <ellipse cx="70" cy="24" rx="4.2" ry="12" transform="rotate(11 70 24)" fill={c.innerEar} />
          </>
        ) : character === 'elephant' ? (
          <>
            <ellipse cx="22" cy="50" rx="15" ry="20" fill={c.fur} stroke="#1E293B" strokeWidth="2.4" />
            <ellipse cx="23" cy="51" rx="8.5" ry="12" fill={c.innerEar} />
            <ellipse cx="88" cy="50" rx="15" ry="20" fill={c.fur} stroke="#1E293B" strokeWidth="2.4" />
            <ellipse cx="87" cy="51" rx="8.5" ry="12" fill={c.innerEar} />
          </>
        ) : character === 'deer' ? (
          <>
            <path d="M40 28 L33 14 M36 20 L30 21" stroke="#78350F" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M70 28 L77 14 M74 20 L80 21" stroke="#78350F" strokeWidth="2.8" strokeLinecap="round" />
            <ellipse cx="32" cy="35" rx="9" ry="5.5" transform="rotate(-25 32 35)" fill={c.fur} stroke="#1E293B" strokeWidth="2.2" />
            <ellipse cx="78" cy="35" rx="9" ry="5.5" transform="rotate(25 78 35)" fill={c.fur} stroke="#1E293B" strokeWidth="2.2" />
          </>
        ) : character === 'fox' || character === 'squirrel' || character === 'owl' ? (
          <>
            <polygon points="27,44 33,18 49,35" fill={c.fur} stroke="#1E293B" strokeWidth="2.4" strokeLinejoin="round" />
            <polygon points="83,44 77,18 61,35" fill={c.fur} stroke="#1E293B" strokeWidth="2.4" strokeLinejoin="round" />
          </>
        ) : character === 'duckling' ? (
          <path d="M51 23 Q55 11 61 23 Q65 16 67 25" fill="none" stroke="#EA580C" strokeWidth="3" strokeLinecap="round" />
        ) : character === 'turtle' ? (
          <path d="M26 67 Q55 24 84 67" fill="#10B981" stroke="#065F46" strokeWidth="2.4" opacity="0.35" />
        ) : character === 'peacock' ? (
          <path d="M55 24 L50 13 M55 24 L55 11 M55 24 L60 13" stroke="#0284C7" strokeWidth="2.2" strokeLinecap="round" />
        ) : (
          <>
            <circle cx="31" cy="32" r="10.5" fill={character === 'panda' ? '#1E293B' : c.fur} stroke="#1E293B" strokeWidth="2.4" />
            <circle cx="31" cy="32" r="4.8" fill={c.innerEar} />
            <circle cx="79" cy="32" r="10.5" fill={character === 'panda' ? '#1E293B' : c.fur} stroke="#1E293B" strokeWidth="2.4" />
            <circle cx="79" cy="32" r="4.8" fill={c.innerEar} />
          </>
        )}

        {/* Hedgehog Spikes */}
        {character === 'hedgehog' && (
          <circle cx="55" cy="51" r="32" fill="#92400E" stroke="#451A03" strokeWidth="2.2" strokeDasharray="6 4" />
        )}

        {/* Head */}
        <ellipse cx="55" cy="53" rx="28" ry="25.5" fill={c.fur} stroke="#1E293B" strokeWidth="2.5" />

        {/* Subtle Cheek Highlight */}
        <ellipse cx="48" cy="39" rx="14" ry="7" fill="#FFFFFF" opacity="0.24" />

        {/* Muzzle / Facial Markings */}
        {(character === 'monkey' || character === 'bear' || character === 'fox' || character === 'lion' || character === 'deer') && (
          <ellipse cx="55" cy="62" rx="14" ry="10" fill="#FEF3C7" />
        )}
        {character === 'deer' && (
          <>
            <circle cx="38" cy="40" r="2.2" fill="#FEF3C7" />
            <circle cx="72" cy="40" r="2.2" fill="#FEF3C7" />
          </>
        )}
        {character === 'owl' && (
          <>
            <circle cx="44" cy="50" r="9.5" fill="#EDE9FE" stroke="#7C3AED" strokeWidth="1.5" />
            <circle cx="66" cy="50" r="9.5" fill="#EDE9FE" stroke="#7C3AED" strokeWidth="1.5" />
          </>
        )}

        {/* Panda Eye Patches */}
        {character === 'panda' && (
          <>
            <ellipse cx="43" cy="50" rx="6.8" ry="8.4" transform="rotate(-12 43 50)" fill="#1E293B" />
            <ellipse cx="67" cy="50" rx="6.8" ry="8.4" transform="rotate(12 67 50)" fill="#1E293B" />
          </>
        )}

        {/* Expressive Eyebrows */}
        <path d="M38 40 Q43 37 48 40" stroke="#1E293B" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        <path d="M62 40 Q67 37 72 40" stroke="#1E293B" strokeWidth="1.8" strokeLinecap="round" fill="none" />

        {/* Expressive Eyes with Catchlights */}
        {happySquint ? (
          <>
            <path d="M39 51 Q43 45 48 51" stroke={character === 'panda' ? '#FFFFFF' : '#1E293B'} strokeWidth="2.5" strokeLinecap="round" fill="none" />
            <path d="M62 51 Q67 45 71 51" stroke={character === 'panda' ? '#FFFFFF' : '#1E293B'} strokeWidth="2.5" strokeLinecap="round" fill="none" />
          </>
        ) : (
          <>
            <circle cx="43.5" cy="50" r="4" fill={character === 'panda' ? '#FFFFFF' : '#1E293B'} />
            <circle cx="66.5" cy="50" r="4" fill={character === 'panda' ? '#FFFFFF' : '#1E293B'} />
            <circle cx="44.8" cy="48.6" r="1.4" fill={character === 'panda' ? '#38BDF8' : '#FFFFFF'} />
            <circle cx="67.8" cy="48.6" r="1.4" fill={character === 'panda' ? '#38BDF8' : '#FFFFFF'} />
          </>
        )}

        {/* Rosy Cheeks */}
        <ellipse cx="34" cy="59" rx="4.5" ry="2.8" fill="#FDA4AF" opacity="0.88" />
        <ellipse cx="76" cy="59" rx="4.5" ry="2.8" fill="#FDA4AF" opacity="0.88" />

        {/* Nose / Trunk / Beak */}
        {character === 'elephant' ? (
          <path d="M52 56 Q52 74 63 72" fill="none" stroke="#0284C7" strokeWidth="6" strokeLinecap="round" />
        ) : character === 'duckling' || character === 'owl' || character === 'peacock' ? (
          <polygon points="50,57 60,57 55,64" fill="#FB923C" stroke="#9A3412" strokeWidth="1.6" strokeLinejoin="round" />
        ) : (
          <ellipse cx="55" cy="58" rx="4.2" ry="3" fill={c.nose} />
        )}

        {/* Happy Smile */}
        {character !== 'elephant' && character !== 'duckling' && (
          <path
            d={mood === 'thinking' ? 'M50 65 Q55 63 60 66' : 'M47 64 Q55 71 63 64'}
            fill="none"
            stroke="#1E293B"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        )}
      </svg>
    </motion.div>
  );
};

interface LessonSceneProps {
  sceneKey: LessonSceneKey;
  charA: AnimalCharacter;
  charB: AnimalCharacter;
  lineA: string;
  lineB: string;
  setting: string;
}

const SCENE_ICON_PROP: Record<LessonSceneKey, { propEmoji: string; bgGradient: string }> = {
  'magic-please': { propEmoji: '🖍️', bgGradient: 'from-sky-100 via-blue-50 to-amber-50' },
  'magic-thankyou': { propEmoji: '🧁', bgGradient: 'from-amber-100 via-yellow-50 to-rose-50' },
  'magic-sorry': { propEmoji: '🧱', bgGradient: 'from-orange-100 via-amber-50 to-sky-50' },
  'magic-excuseme': { propEmoji: '📚', bgGradient: 'from-violet-100 via-sky-50 to-emerald-50' },
  'magic-mayi': { propEmoji: '🚚', bgGradient: 'from-sky-100 via-emerald-50 to-yellow-50' },
  'table-wash': { propEmoji: '🫧', bgGradient: 'from-cyan-100 via-sky-50 to-teal-50' },
  'table-utensils': { propEmoji: '🥄', bgGradient: 'from-amber-100 via-orange-50 to-yellow-50' },
  'table-chew': { propEmoji: '🥪', bgGradient: 'from-yellow-100 via-amber-50 to-rose-50' },
  'table-nofoodwaste': { propEmoji: '🥗', bgGradient: 'from-emerald-100 via-lime-50 to-amber-50' },
  'table-thankyou': { propEmoji: '🍽️', bgGradient: 'from-rose-100 via-amber-50 to-yellow-50' },
  'greet-morning': { propEmoji: '☀️', bgGradient: 'from-amber-100 via-yellow-50 to-sky-50' },
  'greet-polite': { propEmoji: '👋', bgGradient: 'from-emerald-100 via-teal-50 to-sky-50' },
  'greet-smile': { propEmoji: '😊', bgGradient: 'from-pink-100 via-rose-50 to-amber-50' },
  'greet-goodbye': { propEmoji: '🌈', bgGradient: 'from-sky-100 via-violet-50 to-pink-50' },
  'share-toys': { propEmoji: '🏰', bgGradient: 'from-rose-100 via-pink-50 to-sky-50' },
  'share-turns': { propEmoji: '🛝', bgGradient: 'from-sky-100 via-emerald-50 to-yellow-50' },
  'share-help': { propEmoji: '🍎', bgGradient: 'from-orange-100 via-rose-50 to-amber-50' },
  'share-animals': { propEmoji: '🐾', bgGradient: 'from-emerald-100 via-teal-50 to-sky-50' },
  'share-comfort': { propEmoji: '🩹', bgGradient: 'from-rose-100 via-amber-50 to-sky-50' },
  'hygiene-brush': { propEmoji: '🪥', bgGradient: 'from-teal-100 via-cyan-50 to-sky-50' },
  'hygiene-wash': { propEmoji: '🧼', bgGradient: 'from-sky-100 via-teal-50 to-emerald-50' },
  'hygiene-bathe': { propEmoji: '🛁', bgGradient: 'from-cyan-100 via-sky-50 to-violet-50' },
  'hygiene-cover': { propEmoji: '🤧', bgGradient: 'from-amber-100 via-rose-50 to-sky-50' },
  'hygiene-cleanroom': { propEmoji: '🧺', bgGradient: 'from-emerald-100 via-yellow-50 to-sky-50' },
  'public-queue': { propEmoji: '🍦', bgGradient: 'from-violet-100 via-pink-50 to-sky-50' },
  'public-softvoice': { propEmoji: '📖', bgGradient: 'from-indigo-100 via-violet-50 to-sky-50' },
  'public-cleanpark': { propEmoji: '🗑️', bgGradient: 'from-emerald-100 via-lime-50 to-teal-50' },
  'public-belongings': { propEmoji: '🧩', bgGradient: 'from-amber-100 via-violet-50 to-sky-50' },
  'public-listen': { propEmoji: '👂', bgGradient: 'from-sky-100 via-violet-50 to-rose-50' },
};

export const LessonSceneIllustration: React.FC<LessonSceneProps> = ({
  sceneKey,
  charA,
  charB,
  lineA,
  lineB,
  setting,
}) => {
  const theme = SCENE_ICON_PROP[sceneKey] || {
    propEmoji: '✨',
    bgGradient: 'from-sky-100 via-emerald-50 to-amber-50',
  };

  return (
    <div
      className={`relative overflow-hidden rounded-3xl border border-slate-200/80 bg-gradient-to-br ${theme.bgGradient} p-5 sm:p-6`}
    >
      <div className="pointer-events-none absolute top-3 right-6 text-2xl opacity-75 animate-float-slow" aria-hidden="true">
        ☁️
      </div>
      <div className="pointer-events-none absolute bottom-3 left-6 text-xl opacity-70 animate-twinkle" aria-hidden="true">
        ✨
      </div>

      <div className="mb-3 flex items-center justify-between text-xs font-bold text-slate-600">
        <span>Real-Life Story Scene · {setting}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center gap-4">
        <div className="flex flex-col items-center gap-2">
          <div className="rounded-2xl bg-white/95 px-4 py-2.5 text-sm font-bold text-slate-800 shadow-xs border border-white max-w-xs text-center">
            “{lineA}”
          </div>
          <AnimalAvatar character={charA} size={90} mood="waving" bounce />
        </div>

        <motion.div
          animate={{ scale: [1, 1.12, 1], rotate: [0, 4, -4, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/85 text-4xl shadow-xs border border-white"
          aria-hidden="true"
        >
          {theme.propEmoji}
        </motion.div>

        <div className="flex flex-col items-center gap-2">
          <div className="rounded-2xl bg-white/95 px-4 py-2.5 text-sm font-bold text-slate-800 shadow-xs border border-white max-w-xs text-center">
            “{lineB}”
          </div>
          <AnimalAvatar character={charB} size={90} mood="clapping" />
        </div>
      </div>
    </div>
  );
};

interface StoryImageProps {
  src: string;
  alt: string;
  fallbackTitle: string;
  className?: string;
}

export const StoryImage: React.FC<StoryImageProps> = ({
  src,
  alt,
  fallbackTitle,
  className = '',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-sky-100 via-amber-50 to-emerald-100 p-6 text-center ${className}`}
      >
        <PipMascot mood="waving" size="md" />
        <p className="font-display text-lg font-bold text-slate-800">{fallbackTitle}</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
};

interface CelebrationBurstProps {
  visible: boolean;
  message?: string;
}

const CONFETTI_ITEMS = [
  { x: -120, y: -90, emoji: '⭐' },
  { x: -70, y: -120, emoji: '✨' },
  { x: 0, y: -135, emoji: '🌈' },
  { x: 75, y: -115, emoji: '🌟' },
  { x: 125, y: -85, emoji: '🎉' },
  { x: -100, y: -35, emoji: '💛' },
  { x: 105, y: -35, emoji: '⭐' },
];

export const CelebrationBurst: React.FC<CelebrationBurstProps> = ({ visible, message }) => {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center"
          aria-live="polite"
        >
          <div className="relative flex items-center justify-center">
            {CONFETTI_ITEMS.map((item, idx) => (
              <motion.span
                key={idx}
                initial={{ x: 0, y: 0, scale: 0.4, opacity: 1 }}
                animate={{ x: item.x, y: item.y, scale: [0.6, 1.3, 0.9], opacity: [1, 1, 0] }}
                transition={{ duration: 1.25, ease: 'easeOut' }}
                className="absolute text-3xl"
              >
                {item.emoji}
              </motion.span>
            ))}
            {message && (
              <motion.div
                initial={{ scale: 0.7, y: 12, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="rounded-3xl border-2 border-amber-300 bg-white/95 px-6 py-3 shadow-lg"
              >
                <p className="font-display text-xl font-bold text-amber-700">{message}</p>
              </motion.div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
