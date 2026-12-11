import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Play, RotateCcw, ArrowLeft } from 'lucide-react';
import { GameId, MascotMood } from '../../types/manners';

interface GameProps {
  bestScore: number;
  onFinishGame: (gameId: GameId, score: number, earnedStars: number) => void;
  onExit: () => void;
  onMascotUpdate: (mood: MascotMood, message: string, speakNow?: boolean) => void;
  onPlaySound: (type: 'click' | 'success' | 'tryAgain' | 'celebration') => void;
  onCelebrate: (message: string) => void;
}

type BinType = 'compost' | 'recycle' | 'trash';

interface TrashItem {
  id: string;
  label: string;
  emoji: string;
  bin: BinType;
}

const INITIAL_ITEMS: TrashItem[] = [
  { id: 't1', label: 'Banana Peel', emoji: '🍌', bin: 'compost' },
  { id: 't2', label: 'Water Bottle', emoji: '🧴', bin: 'recycle' },
  { id: 't3', label: 'Apple Core', emoji: '🍎', bin: 'compost' },
  { id: 't4', label: 'Newspaper', emoji: '📰', bin: 'recycle' },
  { id: 't5', label: 'Snack Wrapper', emoji: '🍬', bin: 'trash' },
  { id: 't6', label: 'Soda Can', emoji: '🥫', bin: 'recycle' },
];

const BINS: { id: BinType; label: string; hint: string; emoji: string; style: string }[] = [
  {
    id: 'compost',
    label: 'Compost Bin',
    hint: 'Fruit peels & food scraps',
    emoji: '🌱',
    style: 'border-emerald-300 bg-emerald-50 text-emerald-900',
  },
  {
    id: 'recycle',
    label: 'Recycle Bin',
    hint: 'Bottles, paper & cans',
    emoji: '♻️',
    style: 'border-sky-300 bg-sky-50 text-sky-900',
  },
  {
    id: 'trash',
    label: 'General Trash',
    hint: 'Shiny wrappers',
    emoji: '🗑️',
    style: 'border-amber-300 bg-amber-50 text-amber-900',
  },
];

export const Game3CleanUpChallenge: React.FC<GameProps> = ({
  bestScore,
  onFinishGame,
  onExit,
  onMascotUpdate,
  onPlaySound,
  onCelebrate,
}) => {
  const [phase, setPhase] = useState<'TITLE_MENU' | 'PLAYING' | 'ROUND_SUMMARY'>('TITLE_MENU');
  const [items, setItems] = useState<TrashItem[]>(INITIAL_ITEMS);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [draggedItemId, setDraggedItemId] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<string>('Drag an item (or tap it, then tap a bin) to tidy the park!');

  const startGame = () => {
    onPlaySound('click');
    setPhase('PLAYING');
    setItems(INITIAL_ITEMS);
    setSelectedItemId(INITIAL_ITEMS[0].id);
    setDraggedItemId(null);
    setScore(0);
    setFeedback('Drag an item—or tap it and tap the matching dustbin!');
    onMascotUpdate('waving', 'Let us clean up the park by sorting each item into the right bin!');
  };

  const placeInBin = (itemId: string, binId: BinType) => {
    const item = items.find((i) => i.id === itemId);
    if (!item) return;

    if (item.bin === binId) {
      onPlaySound('success');
      const nextScore = score + 20;
      const remaining = items.filter((i) => i.id !== itemId);
      setScore(nextScore);
      setItems(remaining);
      setSelectedItemId(remaining[0]?.id || null);
      setDraggedItemId(null);

      const msg = `Spot on! ${item.label} goes right into the ${
        BINS.find((b) => b.id === binId)?.label
      }!`;
      setFeedback(msg);
      onMascotUpdate('clapping', msg);

      if (remaining.length === 0) {
        window.setTimeout(() => {
          onPlaySound('celebration');
          onCelebrate('Sparkling Clean Park! 🌱');
          onFinishGame('clean-up-challenge', nextScore, 3);
          setPhase('ROUND_SUMMARY');
        }, 700);
      }
    } else {
      onPlaySound('tryAgain');
      const hint = `Oops! ${item.label} belongs in a different bin—check the bin clues!`;
      setFeedback(hint);
      onMascotUpdate('encouraging', hint);
    }
  };

  if (phase === 'TITLE_MENU') {
    return (
      <div className="rounded-3xl border border-teal-200 bg-white p-6 sm:p-8 text-center space-y-6 shadow-xs">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-teal-100 text-5xl">
          ♻️
        </div>
        <div className="space-y-2 max-w-xl mx-auto">
          <p className="text-xs font-bold text-teal-700 tabular-nums">
            Game 3 · Best Score: {bestScore}
          </p>
          <h2 className="font-display text-3xl font-bold text-slate-900">
            Clean-Up Challenge
          </h2>
          <p className="text-base font-semibold text-slate-600">
            Drag and drop rubbish into the Compost, Recycle, or General Trash bins to keep our park sparkling clean!
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={startGame}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-teal-600 px-7 py-3 text-base font-bold text-white hover:bg-teal-700"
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
        <div className="text-5xl">🌳</div>
        <div className="space-y-2">
          <h2 className="font-display text-3xl font-bold text-slate-900">
            Earth Hero Clean-Up!
          </h2>
          <p className="text-lg font-bold text-emerald-800 tabular-nums">
            Score: {score} / {INITIAL_ITEMS.length * 20} · +3 Stars Earned!
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={startGame}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-teal-600 px-6 py-3 text-base font-bold text-white hover:bg-teal-700"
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

  return (
    <div className="rounded-3xl border border-teal-200 bg-white p-6 sm:p-8 space-y-6 shadow-xs">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Exit</span>
        </button>
        <div className="text-sm font-bold text-slate-600 tabular-nums">
          Items Left: {items.length} · Score: {score}
        </div>
      </div>

      {/* Park Grass Item Tray */}
      <div className="rounded-3xl border border-emerald-200 bg-emerald-50/60 p-5">
        <p className="mb-3 text-sm font-bold text-emerald-900">
          1. Pick or drag an item from the park grass:
        </p>
        <div className="flex flex-wrap gap-3">
          {items.map((item) => {
            const isSelected = selectedItemId === item.id;
            return (
              <motion.div
                key={item.id}
                draggable
                onDragStart={() => {
                  setDraggedItemId(item.id);
                  setSelectedItemId(item.id);
                }}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  onPlaySound('click');
                  setSelectedItemId(item.id);
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedItemId(item.id);
                  }
                }}
                className={`flex min-h-[56px] cursor-grab items-center gap-2.5 rounded-2xl border-2 px-4 py-2.5 font-bold select-none transition-colors ${
                  isSelected
                    ? 'border-teal-600 bg-white shadow-sm text-teal-900 ring-2 ring-teal-200'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-teal-300'
                }`}
              >
                <span className="text-2xl" aria-hidden="true">
                  {item.emoji}
                </span>
                <span>{item.label}</span>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Three Dustbin Drop Zones */}
      <div className="space-y-2">
        <p className="text-sm font-bold text-slate-700">
          2. Drop it into (or tap) the matching dustbin:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {BINS.map((bin) => (
            <button
              key={bin.id}
              type="button"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const idToUse = draggedItemId || selectedItemId;
                if (idToUse) placeInBin(idToUse, bin.id);
              }}
              onClick={() => {
                if (selectedItemId) placeInBin(selectedItemId, bin.id);
              }}
              className={`flex min-h-[140px] flex-col items-center justify-center gap-2 rounded-3xl border-2 border-dashed p-5 text-center transition-transform hover:scale-[1.02] active:scale-[0.98] ${bin.style}`}
            >
              <span className="text-4xl" aria-hidden="true">
                {bin.emoji}
              </span>
              <span className="font-display text-xl font-bold">{bin.label}</span>
              <span className="text-xs font-bold opacity-80">{bin.hint}</span>
            </button>
          ))}
        </div>
      </div>

      <p className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-center text-sm font-bold text-slate-700">
        {feedback}
      </p>
    </div>
  );
};
