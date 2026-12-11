import React, { useState } from 'react';
import { ArrowLeft, Eye, HelpCircle, Play, RotateCcw, Sparkles } from 'lucide-react';
import { GameId, MascotMood } from '../../types/manners';

interface GameProps {
  bestScore: number;
  onFinishGame: (gameId: GameId, score: number, earnedStars: number) => void;
  onExit: () => void;
  onMascotUpdate: (mood: MascotMood, message: string, speakNow?: boolean) => void;
  onPlaySound: (type: 'click' | 'success' | 'tryAgain' | 'celebration') => void;
  onCelebrate: (message: string) => void;
}

interface DifferenceSpot {
  id: string;
  label: string;
  cx: number; // SVG coordinate 0..320
  cy: number; // SVG coordinate 0..220
  r: number;
}

interface DifferenceLevel {
  id: string;
  title: string;
  subtitle: string;
  spots: DifferenceSpot[];
}

const LEVELS: DifferenceLevel[] = [
  {
    id: 'meadow',
    title: 'Sunny Playground',
    subtitle: 'Find 4 friendly differences between Scene A and Scene B!',
    spots: [
      { id: 'sun', label: 'Happy Sun Smile', cx: 265, cy: 42, r: 28 },
      { id: 'kite', label: 'Colorful Kite', cx: 88, cy: 48, r: 26 },
      { id: 'flower', label: 'Rainbow Flower Color', cx: 56, cy: 176, r: 24 },
      { id: 'butterfly', label: 'Extra Butterfly', cx: 205, cy: 120, r: 24 },
    ],
  },
  {
    id: 'picnic',
    title: 'Kindness Picnic',
    subtitle: 'Spot 4 differences on the meadow picnic blanket!',
    spots: [
      { id: 'apple', label: 'Apple on Blanket', cx: 120, cy: 155, r: 24 },
      { id: 'cloud', label: 'Fluffy Cloud', cx: 65, cy: 44, r: 26 },
      { id: 'cup', label: 'Picnic Mug Color', cx: 202, cy: 162, r: 24 },
      { id: 'bird', label: 'Singing Bird', cx: 255, cy: 62, r: 25 },
    ],
  },
];

const SceneIllustration: React.FC<{
  levelId: string;
  variant: 'A' | 'B';
  foundIds: string[];
  hintSpotId: string | null;
  onSpotTap: (spotId: string) => void;
  spots: DifferenceSpot[];
}> = ({ levelId, variant, foundIds, hintSpotId, onSpotTap, spots }) => {
  const isB = variant === 'B';

  return (
    <div className="relative overflow-hidden rounded-3xl border-2 border-sky-200 bg-white shadow-xs">
      <div className="bg-sky-50 px-4 py-2 text-xs font-bold text-sky-800 border-b border-sky-100">
        Picture {variant} {isB ? '· Tap Differences Here!' : '· Original Scene'}
      </div>

      <svg viewBox="0 0 320 220" className="w-full h-auto block select-none cursor-pointer">
        {/* Sky & Meadow */}
        <rect width="320" height="220" fill="#E0F2FE" />
        <path d="M0 145 Q160 120 320 145 L320 220 L0 220 Z" fill="#A7F3D0" />

        {levelId === 'meadow' ? (
          <>
            {/* Tree */}
            <rect x="20" y="96" width="16" height="58" rx="4" fill="#92400E" />
            <circle cx="28" cy="84" r="28" fill="#34D399" />

            {/* Sun (Diff 1: Variant B sun wears cool sunglasses / pink cheeks vs normal) */}
            <circle cx="265" cy="42" r="20" fill="#FDE047" stroke="#F59E0B" strokeWidth="2" />
            <circle cx="259" cy="39" r="2.2" fill="#1E293B" />
            <circle cx="271" cy="39" r="2.2" fill="#1E293B" />
            {isB ? (
              <path d="M256 46 Q265 55 274 46" fill="#FB7185" stroke="#1E293B" strokeWidth="1.8" />
            ) : (
              <path d="M259 46 Q265 50 271 46" fill="none" stroke="#1E293B" strokeWidth="1.8" strokeLinecap="round" />
            )}

            {/* Kite (Diff 2: Pink vs Purple kite + tail) */}
            <polygon
              points="88,24 106,46 88,68 70,46"
              fill={isB ? '#A78BFA' : '#FB7185'}
              stroke="#1E293B"
              strokeWidth="2"
            />
            <path d="M88 68 Q94 82 84 94" fill="none" stroke="#F59E0B" strokeWidth="2" />

            {/* Slide */}
            <rect x="135" y="108" width="10" height="48" fill="#60A5FA" />
            <path d="M145 110 Q175 130 198 156 L186 156 Q168 136 145 122 Z" fill="#FBBF24" stroke="#D97706" strokeWidth="1.5" />

            {/* Flower (Diff 3: Yellow petals in A, Coral Pink in B) */}
            <line x1="56" y1="178" x2="56" y2="205" stroke="#059669" strokeWidth="3" />
            <circle cx="56" cy="176" r="11" fill={isB ? '#FB7185' : '#FDE047'} stroke="#1E293B" strokeWidth="1.5" />
            <circle cx="56" cy="176" r="4.5" fill="#FFFFFF" />

            {/* Extra Butterfly only in Variant B (Diff 4) */}
            {isB && (
              <g transform="translate(205,120)">
                <ellipse cx="-6" cy="-3" rx="6" ry="8" fill="#F472B6" stroke="#1E293B" strokeWidth="1.5" />
                <ellipse cx="6" cy="-3" rx="6" ry="8" fill="#F472B6" stroke="#1E293B" strokeWidth="1.5" />
                <line x1="0" y1="-8" x2="0" y2="8" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
              </g>
            )}
          </>
        ) : (
          <>
            {/* Cloud (Diff 2: Extra mini rainbow behind cloud in B) */}
            {isB && (
              <path d="M40 52 A25 25 0 0 1 90 52" fill="none" stroke="#FB7185" strokeWidth="5" strokeLinecap="round" />
            )}
            <ellipse cx="65" cy="46" rx="24" ry="12" fill="#FFFFFF" />
            <circle cx="55" cy="40" r="11" fill="#FFFFFF" />
            <circle cx="72" cy="41" r="10" fill="#FFFFFF" />

            {/* Picnic Blanket */}
            <polygon points="72,145 248,145 270,200 50,200" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="2" />
            <line x1="160" y1="145" x2="160" y2="200" stroke="#FDE68A" strokeWidth="4" />

            {/* Apple (Diff 1: Red apple vs Green apple) */}
            <circle cx="120" cy="158" r="13" fill={isB ? '#34D399' : '#EF4444'} stroke="#1E293B" strokeWidth="1.8" />
            <path d="M120 145 L123 139" stroke="#78350F" strokeWidth="2.5" strokeLinecap="round" />

            {/* Picnic Cup (Diff 3: Blue cup vs Orange cup) */}
            <rect x="192" y="150" width="20" height="22" rx="4" fill={isB ? '#FB923C' : '#38BDF8'} stroke="#1E293B" strokeWidth="1.8" />

            {/* Bird (Diff 4: Only in Variant B) */}
            {isB && (
              <g transform="translate(255,62)">
                <ellipse cx="0" cy="0" rx="13" ry="10" fill="#FBBF24" stroke="#1E293B" strokeWidth="1.8" />
                <polygon points="12,-2 20,1 12,5" fill="#EA580C" />
                <circle cx="5" cy="-3" r="2" fill="#1E293B" />
              </g>
            )}
          </>
        )}

        {/* Interactive Click Targets & Found / Hint Rings */}
        {spots.map((spot) => {
          const isFound = foundIds.includes(spot.id);
          const isHinted = hintSpotId === spot.id && !isFound;
          return (
            <g
              key={spot.id}
              onClick={() => onSpotTap(spot.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSpotTap(spot.id);
                }
              }}
              tabIndex={0}
              role="button"
              aria-label={`Check ${spot.label}`}
            >
              <circle cx={spot.cx} cy={spot.cy} r={spot.r} fill="transparent" />
              {isFound && (
                <circle
                  cx={spot.cx}
                  cy={spot.cy}
                  r={spot.r}
                  fill="#10B981"
                  fillOpacity="0.18"
                  stroke="#059669"
                  strokeWidth="3"
                />
              )}
              {isHinted && (
                <circle
                  cx={spot.cx}
                  cy={spot.cy}
                  r={spot.r + 3}
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="3"
                  strokeDasharray="6 4"
                />
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export const Game7FindDifference: React.FC<GameProps> = ({
  bestScore,
  onFinishGame,
  onExit,
  onMascotUpdate,
  onPlaySound,
  onCelebrate,
}) => {
  const [phase, setPhase] = useState<'TITLE_MENU' | 'PLAYING' | 'ROUND_SUMMARY'>('TITLE_MENU');
  const [levelIdx, setLevelIdx] = useState(0);
  const [foundIds, setFoundIds] = useState<string[]>([]);
  const [hintSpotId, setHintSpotId] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState('Tap any spot that looks different between Picture A and Picture B!');

  const startGame = () => {
    onPlaySound('click');
    setPhase('PLAYING');
    setLevelIdx(0);
    setFoundIds([]);
    setHintSpotId(null);
    setScore(0);
    setFeedback('Compare Picture A and Picture B carefully—find all 4 differences!');
    onMascotUpdate('thinking', 'Put on your detective glasses! Can you spot 4 differences?');
  };

  const handleSpotTap = (spotId: string) => {
    const level = LEVELS[levelIdx];
    if (foundIds.includes(spotId)) return;

    const spot = level.spots.find((s) => s.id === spotId);
    if (!spot) return;

    onPlaySound('success');
    const nextFound = [...foundIds, spotId];
    const nextScore = score + 25;
    setFoundIds(nextFound);
    setHintSpotId(null);
    setScore(nextScore);
    setFeedback(`Great eyes! You spotted the ${spot.label}!`);
    onMascotUpdate('clapping', `Eagle eyes! You found the ${spot.label}!`);

    if (nextFound.length === level.spots.length) {
      window.setTimeout(() => {
        if (levelIdx + 1 < LEVELS.length) {
          setLevelIdx((l) => l + 1);
          setFoundIds([]);
          setHintSpotId(null);
          setFeedback('Level 2! Spot 4 new differences on the picnic blanket!');
        } else {
          onPlaySound('celebration');
          onCelebrate('Super Observer! 🔍✨');
          onFinishGame('find-difference', nextScore, 3);
          setPhase('ROUND_SUMMARY');
        }
      }, 1050);
    }
  };

  const handleHint = () => {
    const level = LEVELS[levelIdx];
    const remaining = level.spots.find((s) => !foundIds.includes(s.id));
    if (!remaining) return;
    onPlaySound('click');
    setHintSpotId(remaining.id);
    setFeedback(`Hint Ring: Look near the dashed yellow circle for "${remaining.label}"!`);
    onMascotUpdate('encouraging', `Look inside the yellow dashed circle!`);
  };

  if (phase === 'TITLE_MENU') {
    return (
      <div className="rounded-3xl border border-indigo-200 bg-white p-6 sm:p-8 text-center space-y-6 shadow-xs">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-indigo-100 text-5xl">
          🔍
        </div>
        <div className="space-y-2 max-w-xl mx-auto">
          <p className="text-xs font-bold text-indigo-700 tabular-nums">
            Observation Puzzle · Best Score: {bestScore}
          </p>
          <h2 className="font-display text-3xl font-bold text-slate-900">
            Find the Difference
          </h2>
          <p className="text-base font-semibold text-slate-600">
            Compare two playful scenes side by side and tap all the gentle differences you spot!
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={startGame}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-indigo-600 px-7 py-3 text-base font-bold text-white hover:bg-indigo-700"
          >
            <Play className="h-5 w-5" aria-hidden="true" />
            <span>Start Detective Game</span>
          </button>
          <button
            type="button"
            onClick={onExit}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-3 text-base font-bold text-slate-700 hover:bg-slate-100"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            <span>Back to Games</span>
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'ROUND_SUMMARY') {
    return (
      <div className="rounded-3xl border border-indigo-200 bg-indigo-50/70 p-6 sm:p-8 text-center space-y-6">
        <div className="text-5xl">🔎</div>
        <div className="space-y-2">
          <h2 className="font-display text-3xl font-bold text-slate-900">
            Super Detective Eyes!
          </h2>
          <p className="text-lg font-bold text-indigo-800 tabular-nums">
            Score: {score} · +3 Stars Earned!
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={startGame}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-indigo-600 px-6 py-3 text-base font-bold text-white hover:bg-indigo-700"
          >
            <RotateCcw className="h-5 w-5" aria-hidden="true" />
            <span>Play Again</span>
          </button>
          <button
            type="button"
            onClick={onExit}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-base font-bold text-slate-700 hover:bg-slate-50"
          >
            <span>All Games</span>
          </button>
        </div>
      </div>
    );
  }

  const level = LEVELS[levelIdx];

  return (
    <div className="rounded-3xl border border-indigo-200 bg-white p-6 sm:p-8 space-y-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Exit</span>
        </button>

        <div className="text-center">
          <p className="text-xs font-bold text-indigo-700 tabular-nums">
            Level {levelIdx + 1} / {LEVELS.length} · Found {foundIds.length} / {level.spots.length}
          </p>
          <h3 className="font-display text-xl font-bold text-slate-900">{level.title}</h3>
        </div>

        <button
          type="button"
          onClick={handleHint}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-2 text-sm font-bold text-amber-900 hover:bg-amber-100"
        >
          <HelpCircle className="h-4 w-4" aria-hidden="true" />
          <span>Give Me a Hint</span>
        </button>
      </div>

      {/* Checklist Chips of What to Find */}
      <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-bold">
        <span className="inline-flex items-center gap-1 text-slate-500">
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          Found:
        </span>
        {level.spots.map((spot) => {
          const found = foundIds.includes(spot.id);
          return (
            <span
              key={spot.id}
              className={`rounded-xl border px-2.5 py-1 ${
                found
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                  : 'border-slate-200 bg-slate-50 text-slate-500'
              }`}
            >
              {found ? `✓ ${spot.label}` : '???'}
            </span>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <SceneIllustration
          levelId={level.id}
          variant="A"
          foundIds={foundIds}
          hintSpotId={hintSpotId}
          onSpotTap={handleSpotTap}
          spots={level.spots}
        />
        <SceneIllustration
          levelId={level.id}
          variant="B"
          foundIds={foundIds}
          hintSpotId={hintSpotId}
          onSpotTap={handleSpotTap}
          spots={level.spots}
        />
      </div>

      <div className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-center text-sm font-bold text-slate-700">
        <Sparkles className="h-4 w-4 text-amber-500 shrink-0" aria-hidden="true" />
        <span>{feedback}</span>
      </div>
    </div>
  );
};
