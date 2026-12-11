import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Play, RotateCcw, ArrowLeft, ThumbsUp, ThumbsDown, HelpCircle } from 'lucide-react';
import { AnimalCharacter, GameId, MascotMood } from '../../types/manners';
import { AnimalAvatar } from '../CartoonArt';

interface GameProps {
  bestScore: number;
  onFinishGame: (gameId: GameId, score: number, earnedStars: number) => void;
  onExit: () => void;
  onMascotUpdate: (mood: MascotMood, message: string, speakNow?: boolean) => void;
  onPlaySound: (type: 'click' | 'success' | 'tryAgain' | 'celebration') => void;
  onCelebrate: (message: string) => void;
}

interface Scenario {
  id: string;
  character: AnimalCharacter;
  emoji: string;
  title: string;
  hint: string;
  isGood: boolean;
  explanation: string;
}

const SCENARIOS: Scenario[] = [
  {
    id: 'gb1',
    character: 'monkey',
    emoji: '🧼',
    title: 'Monkey washes hands with soap before eating lunch.',
    hint: 'Does washing away germs keep tummies safe and healthy?',
    isGood: true,
    explanation: 'Yes! Clean hands keep tummies healthy and strong!',
  },
  {
    id: 'gb2',
    character: 'fox',
    emoji: '🗑️',
    title: 'Fox drops an empty juice box onto the park grass.',
    hint: 'Think about where empty boxes belong in a clean park!',
    isGood: false,
    explanation: 'Oops! Litter hurts nature. Juice boxes belong in the recycling bin!',
  },
  {
    id: 'gb3',
    character: 'bunny',
    emoji: '🧸',
    title: 'Bunny shares toy blocks with Squirrel so they can build together.',
    hint: 'Does sharing help both friends have fun?',
    isGood: true,
    explanation: 'Awesome! Sharing makes playtime happy for everyone!',
  },
  {
    id: 'gb4',
    character: 'duckling',
    emoji: '🗣️',
    title: 'Duckling shouts loudly inside the quiet library.',
    hint: 'In a library, people are reading calmly—what voice fits best?',
    isGood: false,
    explanation: 'Not quite! In the library we use our soft indoor voice.',
  },
  {
    id: 'gb5',
    character: 'elephant',
    emoji: '🍦',
    title: 'Elephant waits calmly in line for ice cream without pushing.',
    hint: 'Is waiting peacefully in a queue fair to everyone?',
    isGood: true,
    explanation: 'Gold star patience! Waiting in line is fair for everyone!',
  },
  {
    id: 'gb6',
    character: 'bear',
    emoji: '🤧',
    title: 'Bear covers a big sneeze with his bent elbow.',
    hint: 'Catching sneezes stops germs from flying to friends!',
    isGood: true,
    explanation: 'Super Hygiene Hero! Catching sneezes protects friends!',
  },
];

export const Game2GoodOrBadManners: React.FC<GameProps> = ({
  bestScore,
  onFinishGame,
  onExit,
  onMascotUpdate,
  onPlaySound,
  onCelebrate,
}) => {
  const [phase, setPhase] = useState<'TITLE_MENU' | 'PLAYING' | 'ROUND_SUMMARY'>('TITLE_MENU');
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; ok: boolean } | null>(null);
  const [locked, setLocked] = useState(false);

  const start = () => {
    onPlaySound('click');
    setPhase('PLAYING');
    setIdx(0);
    setScore(0);
    setShowHint(false);
    setFeedback(null);
    setLocked(false);
    onMascotUpdate('waving', 'Is this Good Manners or Needs Better Manners? You decide!', true);
  };

  const handleVote = (voteGood: boolean) => {
    if (locked) return;
    const item = SCENARIOS[idx];
    const correct = voteGood === item.isGood;

    if (correct) {
      onPlaySound('success');
      const nextScore = score + 20;
      setScore(nextScore);
      setLocked(true);
      setFeedback({ text: item.explanation, ok: true });
      onMascotUpdate('jumping', item.explanation);

      window.setTimeout(() => {
        if (idx + 1 < SCENARIOS.length) {
          setIdx((i) => i + 1);
          setShowHint(false);
          setFeedback(null);
          setLocked(false);
        } else {
          onPlaySound('celebration');
          onCelebrate('Sharp Manners Detective! 🔍');
          onFinishGame('good-or-bad', nextScore, 3);
          setPhase('ROUND_SUMMARY');
        }
      }, 1250);
    } else {
      onPlaySound('tryAgain');
      setFeedback({
        text: `Look closely! Hint: ${item.hint}`,
        ok: false,
      });
      onMascotUpdate('encouraging', `Let us think together: ${item.hint}`);
    }
  };

  if (phase === 'TITLE_MENU') {
    return (
      <div className="rounded-3xl border border-emerald-200 bg-white p-6 sm:p-8 text-center space-y-6 shadow-xs">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-emerald-100 text-5xl">
          👍
        </div>
        <div className="space-y-2 max-w-xl mx-auto">
          <p className="text-xs font-bold text-emerald-700 tabular-nums">
            Manners Detective · Best Score: {bestScore}
          </p>
          <h2 className="font-display text-3xl font-bold text-slate-900">
            Good or Bad Manners?
          </h2>
          <p className="text-base font-semibold text-slate-600">
            Spot which animal actions show awesome manners and which ones need a kind fix!
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={start}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-emerald-600 px-7 py-3 text-base font-bold text-white hover:bg-emerald-700"
          >
            <Play className="h-5 w-5" aria-hidden="true" />
            <span>Start Game</span>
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
      <div className="rounded-3xl border border-emerald-200 bg-emerald-50/70 p-6 sm:p-8 text-center space-y-6">
        <div className="text-5xl">🏆</div>
        <div className="space-y-2">
          <h2 className="font-display text-3xl font-bold text-slate-900">
            Manners Detective Complete!
          </h2>
          <p className="text-lg font-bold text-emerald-800 tabular-nums">
            Score: {score} / {SCENARIOS.length * 20} · +3 Stars Earned!
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={start}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-emerald-600 px-6 py-3 text-base font-bold text-white hover:bg-emerald-700"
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

  const current = SCENARIOS[idx];

  return (
    <div className="rounded-3xl border border-emerald-200 bg-white p-6 sm:p-8 space-y-6 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Exit</span>
        </button>
        <div className="text-sm font-bold text-slate-600 tabular-nums">
          Scene {idx + 1} / {SCENARIOS.length} · Score: {score}
        </div>
        <button
          type="button"
          onClick={() => {
            onPlaySound('click');
            setShowHint((h) => !h);
          }}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-2 text-sm font-bold text-amber-900 hover:bg-amber-100"
        >
          <HelpCircle className="h-4 w-4" aria-hidden="true" />
          <span>{showHint ? 'Hide Hint' : 'Hint'}</span>
        </button>
      </div>

      {showHint && (
        <p className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm font-bold text-amber-900">
          Pip’s Hint: {current.hint}
        </p>
      )}

      <div className="flex flex-col sm:flex-row items-center gap-5 rounded-3xl bg-amber-50 p-6 border border-amber-100">
        <AnimalAvatar character={current.character} size={96} mood="thinking" bounce />
        <div className="flex items-center gap-3">
          <span className="text-4xl" aria-hidden="true">
            {current.emoji}
          </span>
          <p className="font-display text-2xl font-bold text-slate-900">
            {current.title}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={() => handleVote(true)}
          className="flex min-h-[84px] items-center justify-center gap-3 rounded-2xl border-2 border-emerald-300 bg-emerald-50 p-4 font-display text-xl font-bold text-emerald-900 hover:bg-emerald-100"
        >
          <ThumbsUp className="h-7 w-7 text-emerald-600" aria-hidden="true" />
          <span>Good Manners!</span>
        </motion.button>

        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={() => handleVote(false)}
          className="flex min-h-[84px] items-center justify-center gap-3 rounded-2xl border-2 border-rose-300 bg-rose-50 p-4 font-display text-xl font-bold text-rose-900 hover:bg-rose-100"
        >
          <ThumbsDown className="h-7 w-7 text-rose-600" aria-hidden="true" />
          <span>Needs Better Manners</span>
        </motion.button>
      </div>

      {feedback && (
        <div
          className={`rounded-2xl border p-4 text-center text-base font-bold ${
            feedback.ok
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : 'border-amber-200 bg-amber-50 text-amber-900'
          }`}
        >
          {feedback.text}
        </div>
      )}
    </div>
  );
};
