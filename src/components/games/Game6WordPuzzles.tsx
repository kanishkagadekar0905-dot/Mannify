import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, HelpCircle, Play, RotateCcw, Undo2 } from 'lucide-react';
import { GameId, MascotMood } from '../../types/manners';

interface GameProps {
  bestScore: number;
  onFinishGame: (gameId: GameId, score: number, earnedStars: number) => void;
  onExit: () => void;
  onMascotUpdate: (mood: MascotMood, message: string, speakNow?: boolean) => void;
  onPlaySound: (type: 'click' | 'success' | 'tryAgain' | 'celebration') => void;
  onCelebrate: (message: string) => void;
}

type WordPuzzleRound =
  | {
      type: 'picture-match';
      id: string;
      word: string;
      hint: string;
      options: { id: string; emoji: string; label: string; isCorrect: boolean }[];
      successMsg: string;
    }
  | {
      type: 'scramble';
      id: string;
      emoji: string;
      clue: string;
      answer: string;
      scrambled: string[];
      hint: string;
      successMsg: string;
    }
  | {
      type: 'vocabulary';
      id: string;
      clue: string;
      hint: string;
      options: { word: string; emoji: string; isCorrect: boolean }[];
      successMsg: string;
    };

const WORD_ROUNDS: WordPuzzleRound[] = [
  {
    type: 'picture-match',
    id: 'wp1',
    word: 'SHARE',
    hint: 'Look for friends happily playing with toys together!',
    options: [
      { id: 'a', emoji: '🧸🤝', label: 'Giving a toy to a friend', isCorrect: true },
      { id: 'b', emoji: '🪥✨', label: 'Brushing teeth', isCorrect: false },
      { id: 'c', emoji: '🗑️🌳', label: 'Using a trash bin', isCorrect: false },
    ],
    successMsg: 'Yes! SHARE means playing together so everyone smiles!',
  },
  {
    type: 'scramble',
    id: 'wp2',
    emoji: '💛',
    clue: 'Unscramble this gentle word for caring about others:',
    answer: 'KIND',
    scrambled: ['D', 'K', 'N', 'I'],
    hint: 'It starts with the letter K!',
    successMsg: 'Awesome spelling! K-I-N-D!',
  },
  {
    type: 'vocabulary',
    id: 'wp3',
    clue: 'Which word means waiting calmly without pushing or rushing?',
    hint: 'Think of waiting neatly in an ice cream line!',
    options: [
      { word: 'PATIENCE', emoji: '⏳', isCorrect: true },
      { word: 'SHOUTING', emoji: '📢', isCorrect: false },
      { word: 'FORGETTING', emoji: '🙈', isCorrect: false },
    ],
    successMsg: 'Super vocabulary! PATIENCE helps everyone feel calm and fair!',
  },
  {
    type: 'scramble',
    id: 'wp4',
    emoji: '🙌',
    clue: 'Unscramble what friends do when they lend a hand:',
    answer: 'HELP',
    scrambled: ['P', 'L', 'H', 'E'],
    hint: 'It starts with H and ends with P!',
    successMsg: 'Hooray! H-E-L-P! Helping makes every job lighter!',
  },
  {
    type: 'picture-match',
    id: 'wp5',
    word: 'HONEST',
    hint: 'Choose the picture about telling the truth from the heart!',
    options: [
      { id: 'a', emoji: '🙊', label: 'Hiding a secret', isCorrect: false },
      { id: 'b', emoji: '🌟💬', label: 'Telling the truth kindly', isCorrect: true },
      { id: 'c', emoji: '😴', label: 'Taking a nap', isCorrect: false },
    ],
    successMsg: 'Spot on! Being HONEST builds trust with family and friends!',
  },
  {
    type: 'scramble',
    id: 'wp6',
    emoji: '😊',
    clue: 'Unscramble this bright greeting expression:',
    answer: 'SMILE',
    scrambled: ['E', 'M', 'S', 'L', 'I'],
    hint: 'It starts with S-M!',
    successMsg: 'Sparkling! S-M-I-L-E brightens the whole room!',
  },
];

export const Game6WordPuzzles: React.FC<GameProps> = ({
  bestScore,
  onFinishGame,
  onExit,
  onMascotUpdate,
  onPlaySound,
  onCelebrate,
}) => {
  const [phase, setPhase] = useState<'TITLE_MENU' | 'PLAYING' | 'ROUND_SUMMARY'>('TITLE_MENU');
  const [roundIdx, setRoundIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [pickedIndices, setPickedIndices] = useState<number[]>([]);
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; ok: boolean } | null>(null);
  const [locked, setLocked] = useState(false);

  const startGame = () => {
    onPlaySound('click');
    setPhase('PLAYING');
    setRoundIdx(0);
    setScore(0);
    setPickedIndices([]);
    setShowHint(false);
    setFeedback(null);
    setLocked(false);
    onMascotUpdate(
      'waving',
      'Word Puzzles! Match words to pictures, unscramble letters, and solve clues!'
    );
  };

  const advanceRound = (nextScore: number) => {
    window.setTimeout(() => {
      if (roundIdx + 1 < WORD_ROUNDS.length) {
        setRoundIdx((i) => i + 1);
        setPickedIndices([]);
        setShowHint(false);
        setFeedback(null);
        setLocked(false);
      } else {
        onPlaySound('celebration');
        onCelebrate('Word Wizard! 📖✨');
        onFinishGame('word-puzzles', nextScore, 3);
        setPhase('ROUND_SUMMARY');
      }
    }, 1150);
  };

  const handleOptionPick = (isCorrect: boolean, successMsg: string, hint: string) => {
    if (locked) return;
    if (isCorrect) {
      onPlaySound('success');
      const nextScore = score + 20;
      setScore(nextScore);
      setLocked(true);
      setFeedback({ text: successMsg, ok: true });
      onMascotUpdate('clapping', successMsg);
      advanceRound(nextScore);
    } else {
      onPlaySound('tryAgain');
      setFeedback({ text: `Nice try! Hint: ${hint}`, ok: false });
      onMascotUpdate('encouraging', `Almost! ${hint}`);
    }
  };

  const handleTileTap = (tileIdx: number, round: Extract<WordPuzzleRound, { type: 'scramble' }>) => {
    if (locked || pickedIndices.includes(tileIdx)) return;
    onPlaySound('click');
    const nextIndices = [...pickedIndices, tileIdx];
    setPickedIndices(nextIndices);

    if (nextIndices.length === round.answer.length) {
      const formed = nextIndices.map((idx) => round.scrambled[idx]).join('');
      if (formed === round.answer) {
        onPlaySound('success');
        const nextScore = score + 25;
        setScore(nextScore);
        setLocked(true);
        setFeedback({ text: round.successMsg, ok: true });
        onMascotUpdate('jumping', round.successMsg);
        advanceRound(nextScore);
      } else {
        onPlaySound('tryAgain');
        setFeedback({
          text: `You spelled "${formed}" — good try! Tap Clear Letters and use the hint!`,
          ok: false,
        });
        onMascotUpdate('encouraging', `Good try! ${round.hint}`);
      }
    }
  };

  if (phase === 'TITLE_MENU') {
    return (
      <div className="rounded-3xl border border-amber-200 bg-white p-6 sm:p-8 text-center space-y-6 shadow-xs">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-amber-100 text-5xl">
          🔤
        </div>
        <div className="space-y-2 max-w-xl mx-auto">
          <p className="text-xs font-bold text-amber-700 tabular-nums">
            Word Challenge · Best Score: {bestScore}
          </p>
          <h2 className="font-display text-3xl font-bold text-slate-900">
            Word Puzzles & Scrambles
          </h2>
          <p className="text-base font-semibold text-slate-600">
            Match friendly words to pictures, unscramble letters by tapping tiles, and solve vocabulary clues!
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={startGame}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-amber-500 px-7 py-3 text-base font-bold text-slate-900 hover:bg-amber-400"
          >
            <Play className="h-5 w-5" aria-hidden="true" />
            <span>Start Word Puzzles</span>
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
      <div className="rounded-3xl border border-amber-200 bg-amber-50/70 p-6 sm:p-8 text-center space-y-6">
        <div className="text-5xl">📖</div>
        <div className="space-y-2">
          <h2 className="font-display text-3xl font-bold text-slate-900">
            Word Wizard Complete!
          </h2>
          <p className="text-lg font-bold text-amber-800 tabular-nums">
            Score: {score} · +3 Stars Earned!
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={startGame}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-amber-500 px-6 py-3 text-base font-bold text-slate-900 hover:bg-amber-400"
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

  const current = WORD_ROUNDS[roundIdx];

  return (
    <div className="rounded-3xl border border-amber-200 bg-white p-6 sm:p-8 space-y-6 shadow-xs">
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
          Puzzle {roundIdx + 1} / {WORD_ROUNDS.length} · Score: {score}
        </div>

        <button
          type="button"
          onClick={() => {
            onPlaySound('click');
            setShowHint((h) => !h);
          }}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-sky-200 bg-sky-50 px-4 py-2 text-sm font-bold text-sky-800 hover:bg-sky-100"
        >
          <HelpCircle className="h-4 w-4" aria-hidden="true" />
          <span>{showHint ? 'Hide Hint' : 'Hint'}</span>
        </button>
      </div>

      {showHint && (
        <div className="rounded-2xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm font-bold text-sky-900">
          Pip’s Hint: {current.hint}
        </div>
      )}

      {current.type === 'picture-match' && (
        <div className="space-y-5">
          <div className="rounded-3xl bg-amber-50 border border-amber-100 p-6 text-center space-y-1">
            <p className="text-xs font-bold text-amber-800">Match Word to Picture</p>
            <h3 className="font-display text-4xl font-bold tracking-wide text-slate-900">
              {current.word}
            </h3>
            <p className="text-sm font-semibold text-slate-600">
              Tap the picture that shows “{current.word}”
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {current.options.map((opt) => (
              <motion.button
                key={opt.id}
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => handleOptionPick(opt.isCorrect, current.successMsg, current.hint)}
                className="flex min-h-[112px] flex-col items-center justify-center gap-2 rounded-2xl border-2 border-amber-200 bg-amber-50/40 p-4 font-bold text-slate-900 hover:border-amber-400 hover:bg-amber-50"
              >
                <span className="text-4xl" aria-hidden="true">
                  {opt.emoji}
                </span>
                <span className="text-sm sm:text-base">{opt.label}</span>
              </motion.button>
            ))}
          </div>
        </div>
      )}

      {current.type === 'vocabulary' && (
        <div className="space-y-5">
          <div className="rounded-3xl bg-violet-50 border border-violet-100 p-6 text-center space-y-2">
            <p className="text-xs font-bold text-violet-700">Vocabulary Clue</p>
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              {current.clue}
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {current.options.map((opt) => (
              <motion.button
                key={opt.word}
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => handleOptionPick(opt.isCorrect, current.successMsg, current.hint)}
                className="flex min-h-[96px] flex-col items-center justify-center gap-2 rounded-2xl border-2 border-violet-200 bg-violet-50/40 p-4 font-display text-xl font-bold text-slate-900 hover:border-violet-400 hover:bg-violet-50"
              >
                <span className="text-3xl" aria-hidden="true">
                  {opt.emoji}
                </span>
                <span>{opt.word}</span>
              </motion.button>
            ))}
          </div>
        </div>
      )}

      {current.type === 'scramble' && (
        <div className="space-y-6">
          <div className="rounded-3xl bg-sky-50 border border-sky-100 p-6 text-center space-y-2">
            <p className="text-xs font-bold text-sky-700">Word Scramble</p>
            <div className="text-4xl" aria-hidden="true">
              {current.emoji}
            </div>
            <h3 className="font-display text-2xl font-bold text-slate-900">
              {current.clue}
            </h3>
          </div>

          {/* Answer Slots */}
          <div className="flex items-center justify-center gap-2.5 flex-wrap">
            {current.answer.split('').map((_, slotIdx) => {
              const tileIdx = pickedIndices[slotIdx];
              const letter = tileIdx !== undefined ? current.scrambled[tileIdx] : '';
              return (
                <div
                  key={slotIdx}
                  className={`flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-2xl border-2 font-display text-2xl sm:text-3xl font-bold ${
                    letter
                      ? 'border-sky-500 bg-sky-50 text-sky-900'
                      : 'border-dashed border-slate-300 bg-slate-50 text-slate-300'
                  }`}
                >
                  {letter || '_'}
                </div>
              );
            })}
          </div>

          {/* Scrambled Letter Buttons */}
          <div className="flex items-center justify-center gap-3 flex-wrap">
            {current.scrambled.map((char, idx) => {
              const used = pickedIndices.includes(idx);
              return (
                <motion.button
                  key={`${char}-${idx}`}
                  type="button"
                  disabled={used || locked}
                  whileTap={{ scale: 0.92 }}
                  onClick={() => handleTileTap(idx, current)}
                  className={`h-14 w-14 sm:h-16 sm:w-16 rounded-2xl border-2 font-display text-2xl font-bold transition-all ${
                    used
                      ? 'border-slate-200 bg-slate-100 text-slate-300 cursor-default'
                      : 'border-amber-300 bg-amber-100 text-slate-900 hover:bg-amber-200 shadow-xs'
                  }`}
                >
                  {char}
                </motion.button>
              );
            })}
          </div>

          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              disabled={pickedIndices.length === 0 || locked}
              onClick={() => {
                onPlaySound('click');
                setPickedIndices((prev) => prev.slice(0, -1));
                setFeedback(null);
              }}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-700 disabled:opacity-40 hover:bg-slate-50"
            >
              <Undo2 className="h-4 w-4" aria-hidden="true" />
              <span>Undo Letter</span>
            </button>
            <button
              type="button"
              disabled={pickedIndices.length === 0 || locked}
              onClick={() => {
                onPlaySound('click');
                setPickedIndices([]);
                setFeedback(null);
              }}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-700 disabled:opacity-40 hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Clear Letters</span>
            </button>
          </div>
        </div>
      )}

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
