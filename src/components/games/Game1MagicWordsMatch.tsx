import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Play, RotateCcw, ArrowLeft, HelpCircle } from 'lucide-react';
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

interface RoundPrompt {
  id: string;
  character: AnimalCharacter;
  situation: string;
  hint: string;
  correctWord: string;
  choices: { word: string; emoji: string }[];
  successMsg: string;
}

const ROUNDS: RoundPrompt[] = [
  {
    id: 'r1',
    character: 'bunny',
    situation: 'Bunny wants a friend to pass the blue crayon.',
    hint: 'Use the gentle magic word for asking nicely!',
    correctWord: 'Please',
    choices: [
      { word: 'Please', emoji: '🙏' },
      { word: 'Goodbye', emoji: '👋' },
      { word: 'Sorry', emoji: '🤝' },
    ],
    successMsg: 'Yay! "Please" is the magic word when asking!',
  },
  {
    id: 'r2',
    character: 'bear',
    situation: 'Hedgehog gave Bear a warm honey biscuit!',
    hint: 'Show gratitude when someone gives you a kind gift!',
    correctWord: 'Thank You',
    choices: [
      { word: 'Excuse Me', emoji: '🌸' },
      { word: 'Thank You', emoji: '💛' },
      { word: 'Please', emoji: '🙏' },
    ],
    successMsg: 'Sweet! Saying "Thank You" makes friends smile!',
  },
  {
    id: 'r3',
    character: 'fox',
    situation: 'Fox accidentally bumped Duckling’s toy train.',
    hint: 'Use the caring word that helps fix an accident!',
    correctWord: 'Sorry',
    choices: [
      { word: 'Sorry', emoji: '🤝' },
      { word: 'Good Morning', emoji: '☀️' },
      { word: 'Thank You', emoji: '💛' },
    ],
    successMsg: 'Brave heart! Saying "Sorry" helps fix mistakes!',
  },
  {
    id: 'r4',
    character: 'elephant',
    situation: 'Elephant needs to squeeze past Turtle in the library aisle.',
    hint: 'Say these two polite words before walking past someone!',
    correctWord: 'Excuse Me',
    choices: [
      { word: 'Excuse Me', emoji: '🌸' },
      { word: 'May I?', emoji: '🙋' },
      { word: 'Please', emoji: '🙏' },
    ],
    successMsg: 'Super polite! "Excuse Me" keeps aisles friendly!',
  },
  {
    id: 'r5',
    character: 'squirrel',
    situation: 'Squirrel wants to join Monkey’s puzzle game.',
    hint: 'Ask permission politely before joining or using someone’s game!',
    correctWord: 'May I?',
    choices: [
      { word: 'Sorry', emoji: '🤝' },
      { word: 'May I?', emoji: '🙋' },
      { word: 'Thank You', emoji: '💛' },
    ],
    successMsg: 'Awesome! Asking "May I?" shows great respect!',
  },
];

export const Game1MagicWordsMatch: React.FC<GameProps> = ({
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
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; ok: boolean } | null>(null);
  const [answered, setAnswered] = useState(false);

  const startGame = () => {
    onPlaySound('click');
    setPhase('PLAYING');
    setRoundIdx(0);
    setScore(0);
    setShowHint(false);
    setFeedback(null);
    setAnswered(false);
    onMascotUpdate('waving', 'Match the magic word to each friendly animal scene!', true);
  };

  const handleChoice = (word: string) => {
    if (answered) return;
    const round = ROUNDS[roundIdx];
    const isCorrect = word === round.correctWord;
    if (isCorrect) {
      onPlaySound('success');
      const nextScore = score + 20;
      setScore(nextScore);
      setAnswered(true);
      setFeedback({ text: round.successMsg, ok: true });
      onMascotUpdate('clapping', round.successMsg);

      window.setTimeout(() => {
        if (roundIdx + 1 < ROUNDS.length) {
          setRoundIdx((r) => r + 1);
          setShowHint(false);
          setFeedback(null);
          setAnswered(false);
        } else {
          onPlaySound('celebration');
          onCelebrate('Magic Words Master! ✨');
          onFinishGame('magic-words-match', nextScore, 3);
          setPhase('ROUND_SUMMARY');
        }
      }, 1100);
    } else {
      onPlaySound('tryAgain');
      setFeedback({
        text: `Good try! Hint: ${round.hint}`,
        ok: false,
      });
      onMascotUpdate('encouraging', `Almost! ${round.hint}`);
    }
  };

  if (phase === 'TITLE_MENU') {
    return (
      <div className="rounded-3xl border border-sky-200 bg-white p-6 sm:p-8 text-center space-y-6 shadow-xs">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-sky-100 text-5xl">
          ✨
        </div>
        <div className="space-y-2 max-w-xl mx-auto">
          <p className="text-xs font-bold text-sky-700 tabular-nums">
            Magic Words Game · Best Score: {bestScore}
          </p>
          <h2 className="font-display text-3xl font-bold text-slate-900">
            Magic Words Match
          </h2>
          <p className="text-base font-semibold text-slate-600">
            Read what each animal friend needs, then tap the matching Magic Word! Use the Hint button anytime you want a clue.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={startGame}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-sky-600 px-7 py-3 text-base font-bold text-white hover:bg-sky-700"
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
        <div className="text-5xl">🌟</div>
        <div className="space-y-2">
          <h2 className="font-display text-3xl font-bold text-slate-900">
            Fantastic Magic Words!
          </h2>
          <p className="text-lg font-bold text-emerald-800 tabular-nums">
            Score: {score} / 100 · +3 Stars Earned!
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={startGame}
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

  const current = ROUNDS[roundIdx];

  return (
    <div className="rounded-3xl border border-sky-200 bg-white p-6 sm:p-8 space-y-6 shadow-xs">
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
          Round {roundIdx + 1} / {ROUNDS.length} · Score: {score}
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

      <div className="flex flex-col sm:flex-row items-center gap-5 rounded-3xl bg-sky-50 p-6 border border-sky-100">
        <AnimalAvatar character={current.character} size={96} mood="waving" bounce />
        <p className="font-display text-2xl font-bold text-slate-900 text-center sm:text-left">
          {current.situation}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {current.choices.map((c) => (
          <motion.button
            key={c.word}
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={() => handleChoice(c.word)}
            className="flex min-h-[88px] flex-col items-center justify-center gap-2 rounded-2xl border-2 border-sky-200 bg-sky-50/50 p-4 font-display text-xl font-bold text-slate-900 hover:border-sky-500 hover:bg-sky-100"
          >
            <span className="text-3xl" aria-hidden="true">
              {c.emoji}
            </span>
            <span>{c.word}</span>
          </motion.button>
        ))}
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
