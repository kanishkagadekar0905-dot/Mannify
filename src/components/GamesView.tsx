import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Gamepad2 } from 'lucide-react';
import { GameId, MascotMood, UserProgress } from '../types/manners';
import { Game1MagicWordsMatch } from './games/Game1MagicWordsMatch';
import { Game2GoodOrBadManners } from './games/Game2GoodOrBadManners';
import { Game3CleanUpChallenge } from './games/Game3CleanUpChallenge';
import { Game4SharingIsCaring } from './games/Game4SharingIsCaring';
import { Game5MannersMemory } from './games/Game5MannersMemory';
import { Game6WordPuzzles } from './games/Game6WordPuzzles';
import { Game7FindDifference } from './games/Game7FindDifference';

interface GamesViewProps {
  progress: UserProgress;
  onFinishGame: (gameId: GameId, score: number, earnedStars: number) => void;
  onMascotUpdate: (mood: MascotMood, message: string, speakNow?: boolean) => void;
  onPlaySound: (type: 'click' | 'success' | 'tryAgain' | 'celebration') => void;
  onCelebrate: (message: string) => void;
}

const GAMES_CATALOG: {
  id: GameId;
  title: string;
  description: string;
  emoji: string;
  bg: string;
  border: string;
}[] = [
  {
    id: 'word-puzzles',
    title: 'Word Puzzles & Scrambles',
    description: 'Match words to pictures, unscramble letter tiles, and solve vocabulary clues!',
    emoji: '🔤',
    bg: 'bg-amber-50 hover:bg-amber-100/80',
    border: 'border-amber-200',
  },
  {
    id: 'find-difference',
    title: 'Find the Difference',
    description: 'Compare two colorful scenes and tap all the clever differences you spot!',
    emoji: '🔍',
    bg: 'bg-indigo-50 hover:bg-indigo-100/80',
    border: 'border-indigo-200',
  },
  {
    id: 'magic-words-match',
    title: 'Magic Words Match',
    description: 'Match Please, Thank You, Sorry, Excuse Me, and May I? to friendly scenes.',
    emoji: '✨',
    bg: 'bg-sky-50 hover:bg-sky-100/80',
    border: 'border-sky-200',
  },
  {
    id: 'good-or-bad',
    title: 'Good or Bad Manners',
    description: 'Spot helpful habits and fix tricky manners in cartoon scenes.',
    emoji: '👍',
    bg: 'bg-emerald-50 hover:bg-emerald-100/80',
    border: 'border-emerald-200',
  },
  {
    id: 'clean-up-challenge',
    title: 'Clean-Up Challenge',
    description: 'Drag and drop litter into Compost, Recycle, and General Trash bins!',
    emoji: '♻️',
    bg: 'bg-teal-50 hover:bg-teal-100/80',
    border: 'border-teal-200',
  },
  {
    id: 'sharing-is-caring',
    title: 'Sharing Is Caring',
    description: 'Share toys from the toy box and help friends take fair swing turns.',
    emoji: '🧸',
    bg: 'bg-rose-50 hover:bg-rose-100/80',
    border: 'border-rose-200',
  },
  {
    id: 'manners-memory',
    title: 'Manners Memory',
    description: 'Flip colourful cards and match all six good manners pairs!',
    emoji: '🃏',
    bg: 'bg-violet-50 hover:bg-violet-100/80',
    border: 'border-violet-200',
  },
];

export const GamesView: React.FC<GamesViewProps> = ({
  progress,
  onFinishGame,
  onMascotUpdate,
  onPlaySound,
  onCelebrate,
}) => {
  const [activeGame, setActiveGame] = useState<GameId | null>(null);

  const commonProps = (id: GameId) => ({
    bestScore: progress.gameBestScores[id] || 0,
    onFinishGame,
    onExit: () => setActiveGame(null),
    onMascotUpdate,
    onPlaySound,
    onCelebrate,
  });

  if (activeGame === 'word-puzzles') return <Game6WordPuzzles {...commonProps('word-puzzles')} />;
  if (activeGame === 'find-difference') return <Game7FindDifference {...commonProps('find-difference')} />;
  if (activeGame === 'magic-words-match') return <Game1MagicWordsMatch {...commonProps('magic-words-match')} />;
  if (activeGame === 'good-or-bad') return <Game2GoodOrBadManners {...commonProps('good-or-bad')} />;
  if (activeGame === 'clean-up-challenge') return <Game3CleanUpChallenge {...commonProps('clean-up-challenge')} />;
  if (activeGame === 'sharing-is-caring') return <Game4SharingIsCaring {...commonProps('sharing-is-caring')} />;
  if (activeGame === 'manners-memory') return <Game5MannersMemory {...commonProps('manners-memory')} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-emerald-700">Play & Practice Zone</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
            Fun Mini-Games & Puzzles
          </h1>
        </div>
        <p className="text-sm font-bold text-slate-600 tabular-nums">
          {progress.gamesPlayed} Total Games Played
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {GAMES_CATALOG.map((g, index) => (
          <motion.button
            key={g.id}
            type="button"
            onClick={() => {
              onPlaySound('click');
              setActiveGame(g.id);
            }}
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className={`flex flex-col justify-between rounded-3xl border ${g.border} ${g.bg} p-6 text-left shadow-xs transition-shadow hover:shadow-md`}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-4xl" aria-hidden="true">
                  {g.emoji}
                </span>
                <span className="text-xs font-bold text-slate-600 tabular-nums">
                  Game {index + 1} · Best: {progress.gameBestScores[g.id] || 0}
                </span>
              </div>

              <div>
                <h2 className="font-display text-2xl font-bold text-slate-900">
                  {g.title}
                </h2>
                <p className="mt-1 text-sm font-semibold text-slate-600">
                  {g.description}
                </p>
              </div>
            </div>

            <div className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-slate-900">
              <Gamepad2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              <span>Play Now</span>
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  );
};
