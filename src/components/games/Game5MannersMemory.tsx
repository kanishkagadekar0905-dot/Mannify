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

interface MemoryCard {
  uid: string;
  pairId: string;
  label: string;
  emoji: string;
  bg: string;
}

const PAIRS: Omit<MemoryCard, 'uid'>[] = [
  { pairId: 'please', label: 'Say Please', emoji: '🙏', bg: 'bg-sky-50 border-sky-200' },
  { pairId: 'wash', label: 'Wash Hands', emoji: '🧼', bg: 'bg-teal-50 border-teal-200' },
  { pairId: 'share', label: 'Share Toys', emoji: '🧸', bg: 'bg-rose-50 border-rose-200' },
  { pairId: 'thanks', label: 'Thank You', emoji: '💛', bg: 'bg-amber-50 border-amber-200' },
  { pairId: 'brush', label: 'Brush Teeth', emoji: '🪥', bg: 'bg-emerald-50 border-emerald-200' },
  { pairId: 'line', label: 'Wait Nicely', emoji: '🚶', bg: 'bg-violet-50 border-violet-200' },
];

function createShuffledDeck(): MemoryCard[] {
  const doubled = [...PAIRS, ...PAIRS].map((item, idx) => ({
    ...item,
    uid: `${item.pairId}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
  }));
  for (let i = doubled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [doubled[i], doubled[j]] = [doubled[j], doubled[i]];
  }
  return doubled;
}

export const Game5MannersMemory: React.FC<GameProps> = ({
  bestScore,
  onFinishGame,
  onExit,
  onMascotUpdate,
  onPlaySound,
  onCelebrate,
}) => {
  const [phase, setPhase] = useState<'TITLE_MENU' | 'PLAYING' | 'ROUND_SUMMARY'>('TITLE_MENU');
  const [deck, setDeck] = useState<MemoryCard[]>(() => createShuffledDeck());
  const [flippedIds, setFlippedIds] = useState<string[]>([]);
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [busy, setBusy] = useState(false);

  const startGame = () => {
    onPlaySound('click');
    setDeck(createShuffledDeck());
    setFlippedIds([]);
    setMatchedPairs([]);
    setMoves(0);
    setBusy(false);
    setPhase('PLAYING');
    onMascotUpdate('waving', 'Flip two cards to find matching good manners pairs!');
  };

  const handleCardTap = (card: MemoryCard) => {
    if (busy) return;
    if (flippedIds.includes(card.uid) || matchedPairs.includes(card.pairId)) return;

    onPlaySound('click');
    const nextFlipped = [...flippedIds, card.uid];
    setFlippedIds(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      setBusy(true);
      const [firstId, secondId] = nextFlipped;
      const firstCard = deck.find((c) => c.uid === firstId);
      const secondCard = deck.find((c) => c.uid === secondId);

      if (firstCard && secondCard && firstCard.pairId === secondCard.pairId) {
        onPlaySound('success');
        const nextMatched = [...matchedPairs, firstCard.pairId];
        setMatchedPairs(nextMatched);
        setFlippedIds([]);
        setBusy(false);
        onMascotUpdate('clapping', `Hooray! You matched "${firstCard.label}"!`);

        if (nextMatched.length === PAIRS.length) {
          const finalScore = Math.max(60, 140 - moves * 5);
          window.setTimeout(() => {
            onPlaySound('celebration');
            onCelebrate('Memory Master! 🧠✨');
            onFinishGame('manners-memory', finalScore, 3);
            setPhase('ROUND_SUMMARY');
          }, 650);
        }
      } else {
        window.setTimeout(() => {
          setFlippedIds([]);
          setBusy(false);
        }, 850);
      }
    }
  };

  if (phase === 'TITLE_MENU') {
    return (
      <div className="rounded-3xl border border-violet-200 bg-white p-6 sm:p-8 text-center space-y-6 shadow-xs">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-violet-100 text-5xl">
          🃏
        </div>
        <div className="space-y-2 max-w-xl mx-auto">
          <p className="text-xs font-bold text-violet-700 tabular-nums">
            Game 5 · Best Score: {bestScore}
          </p>
          <h2 className="font-display text-3xl font-bold text-slate-900">
            Manners Memory
          </h2>
          <p className="text-base font-semibold text-slate-600">
            Flip the colourful cards to match all six pairs of good habits!
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={startGame}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-violet-600 px-7 py-3 text-base font-bold text-white hover:bg-violet-700"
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
    const finalScore = Math.max(60, 140 - (moves - 1) * 5);
    return (
      <div className="rounded-3xl border border-violet-200 bg-violet-50/70 p-6 sm:p-8 text-center space-y-6">
        <div className="text-5xl">🌟</div>
        <div className="space-y-2">
          <h2 className="font-display text-3xl font-bold text-slate-900">
            All Pairs Matched!
          </h2>
          <p className="text-lg font-bold text-violet-800 tabular-nums">
            Completed in {moves} moves · Score: {finalScore} · +3 Stars Earned!
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={startGame}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-violet-600 px-6 py-3 text-base font-bold text-white hover:bg-violet-700"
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
    <div className="rounded-3xl border border-violet-200 bg-white p-6 sm:p-8 space-y-6 shadow-xs">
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
          Pairs: {matchedPairs.length}/{PAIRS.length} · Moves: {moves}
        </div>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 sm:gap-4">
        {deck.map((card) => {
          const isOpen =
            flippedIds.includes(card.uid) || matchedPairs.includes(card.pairId);
          return (
            <motion.button
              key={card.uid}
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => handleCardTap(card)}
              aria-label={isOpen ? card.label : 'Hidden manners card'}
              className={`flex min-h-[104px] sm:min-h-[120px] flex-col items-center justify-center gap-2 rounded-2xl border-2 p-3 transition-all ${
                isOpen
                  ? `${card.bg} text-slate-900 shadow-xs`
                  : 'border-violet-300 bg-gradient-to-br from-violet-100 to-sky-100 text-violet-700 hover:from-violet-200 hover:to-sky-200'
              }`}
            >
              {isOpen ? (
                <>
                  <span className="text-3xl sm:text-4xl" aria-hidden="true">
                    {card.emoji}
                  </span>
                  <span className="text-xs sm:text-sm font-bold text-center leading-tight">
                    {card.label}
                  </span>
                </>
              ) : (
                <span className="font-display text-3xl font-bold" aria-hidden="true">
                  ⭐
                </span>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};
