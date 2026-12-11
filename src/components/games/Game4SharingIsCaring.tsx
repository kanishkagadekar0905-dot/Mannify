import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Play, RotateCcw, ArrowLeft, Heart } from 'lucide-react';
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

interface FriendNeed {
  id: string;
  character: AnimalCharacter;
  name: string;
  request: string;
  wantedToyId: string;
  happyLine: string;
}

const TOY_BOX = [
  { id: 'blocks', label: 'Rainbow Blocks', emoji: '🧱' },
  { id: 'teddy', label: 'Cuddly Teddy', emoji: '🧸' },
  { id: 'ball', label: 'Bouncy Ball', emoji: '⚽' },
  { id: 'crayons', label: 'Art Crayons', emoji: '🖍️' },
];

const FRIENDS_LIST: FriendNeed[] = [
  {
    id: 'f1',
    character: 'bunny',
    name: 'Bunny',
    request: 'May I build a tall tower with some blocks, please?',
    wantedToyId: 'blocks',
    happyLine: 'Thank you for sharing the blocks!',
  },
  {
    id: 'f2',
    character: 'duckling',
    name: 'Duckling',
    request: 'May I have a turn kicking the bouncy ball, please?',
    wantedToyId: 'ball',
    happyLine: 'Yay! Taking turns with the ball is so fun!',
  },
  {
    id: 'f3',
    character: 'bear',
    name: 'Bear',
    request: 'May I draw a rainbow with the crayons, please?',
    wantedToyId: 'crayons',
    happyLine: 'Thank you! Let us draw a big sun together!',
  },
  {
    id: 'f4',
    character: 'fox',
    name: 'Fox',
    request: 'I feel a little shy. May I hug the cuddly teddy, please?',
    wantedToyId: 'teddy',
    happyLine: 'Thank you for caring! I feel happy now!',
  },
];

export const Game4SharingIsCaring: React.FC<GameProps> = ({
  bestScore,
  onFinishGame,
  onExit,
  onMascotUpdate,
  onPlaySound,
  onCelebrate,
}) => {
  const [phase, setPhase] = useState<'TITLE_MENU' | 'PLAYING' | 'ROUND_SUMMARY'>('TITLE_MENU');
  const [friendIdx, setFriendIdx] = useState(0);
  const [sharedToyIds, setSharedToyIds] = useState<string[]>([]);
  const [swingFriend, setSwingFriend] = useState<'bunny' | 'bear'>('bunny');
  const [turnsShared, setTurnsShared] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState('Pick the toy your friend asked for nicely!');

  const startGame = () => {
    onPlaySound('click');
    setPhase('PLAYING');
    setFriendIdx(0);
    setSharedToyIds([]);
    setSwingFriend('bunny');
    setTurnsShared(0);
    setScore(0);
    setFeedback('Pick the toy your friend asked for from the Toy Box!');
    onMascotUpdate('waving', 'Let us share toys and take turns on the swing!');
  };

  const handleShareToy = (toyId: string) => {
    const friend = FRIENDS_LIST[friendIdx];
    if (!friend) return;

    if (toyId === friend.wantedToyId) {
      onPlaySound('success');
      const nextScore = score + 25;
      setScore(nextScore);
      setSharedToyIds((prev) => [...prev, toyId]);
      setFeedback(friend.happyLine);
      onMascotUpdate('clapping', friend.happyLine);

      if (friendIdx + 1 < FRIENDS_LIST.length) {
        window.setTimeout(() => {
          setFriendIdx((i) => i + 1);
        }, 900);
      } else {
        window.setTimeout(() => {
          setFriendIdx(FRIENDS_LIST.length); // Move to final swing turn-taking moment!
          setFeedback('Bonus Turn-Taking: Tap "Give Bear a Turn" and "Give Bunny a Turn"!');
        }, 900);
      }
    } else {
      onPlaySound('tryAgain');
      setFeedback(`Read ${friend.name}'s wish carefully—another toy in the box matches!`);
      onMascotUpdate('encouraging', `Almost! Check what ${friend.name} asked for!`);
    }
  };

  const handleSwingTurn = () => {
    onPlaySound('success');
    const nextTurns = turnsShared + 1;
    const nextScore = score + 15;
    setTurnsShared(nextTurns);
    setScore(nextScore);
    setSwingFriend((prev) => (prev === 'bunny' ? 'bear' : 'bunny'));
    setFeedback(
      swingFriend === 'bunny'
        ? 'Now it is Bear’s fair turn on the swing! Wheee!'
        : 'Now Bunny gets a fair turn again! Everyone smiles!'
    );

    if (nextTurns >= 2) {
      window.setTimeout(() => {
        onPlaySound('celebration');
        onCelebrate('Sharing Superstar! 💖');
        onFinishGame('sharing-is-caring', nextScore, 3);
        setPhase('ROUND_SUMMARY');
      }, 950);
    }
  };

  if (phase === 'TITLE_MENU') {
    return (
      <div className="rounded-3xl border border-rose-200 bg-white p-6 sm:p-8 text-center space-y-6 shadow-xs">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-rose-100 text-5xl">
          🧸
        </div>
        <div className="space-y-2 max-w-xl mx-auto">
          <p className="text-xs font-bold text-rose-700 tabular-nums">
            Game 4 · Best Score: {bestScore}
          </p>
          <h2 className="font-display text-3xl font-bold text-slate-900">
            Sharing Is Caring
          </h2>
          <p className="text-base font-semibold text-slate-600">
            Listen to each animal friend’s polite wish, share the matching toy, and help them take fair turns on the swing!
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={startGame}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-rose-600 px-7 py-3 text-base font-bold text-white hover:bg-rose-700"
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
      <div className="rounded-3xl border border-rose-200 bg-rose-50/70 p-6 sm:p-8 text-center space-y-6">
        <div className="text-5xl">💖</div>
        <div className="space-y-2">
          <h2 className="font-display text-3xl font-bold text-slate-900">
            Everyone Is Smiling!
          </h2>
          <p className="text-lg font-bold text-rose-800 tabular-nums">
            Score: {score} · +3 Stars Earned!
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={startGame}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-rose-600 px-6 py-3 text-base font-bold text-white hover:bg-rose-700"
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

  const isSwingRound = friendIdx >= FRIENDS_LIST.length;
  const activeFriend = !isSwingRound ? FRIENDS_LIST[friendIdx] : null;

  return (
    <div className="rounded-3xl border border-rose-200 bg-white p-6 sm:p-8 space-y-6 shadow-xs">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Exit</span>
        </button>
        <div className="inline-flex items-center gap-2 text-sm font-bold text-rose-700 tabular-nums">
          <Heart className="h-4 w-4 fill-rose-500 text-rose-500" aria-hidden="true" />
          <span>Shared: {sharedToyIds.length}/4 · Score: {score}</span>
        </div>
      </div>

      {!isSwingRound && activeFriend ? (
        <>
          <div className="flex flex-col sm:flex-row items-center gap-5 rounded-3xl bg-rose-50 p-6 border border-rose-100">
            <AnimalAvatar character={activeFriend.character} size={96} bounce />
            <div className="space-y-1 text-center sm:text-left">
              <p className="text-xs font-bold text-rose-700">{activeFriend.name} asks:</p>
              <p className="font-display text-2xl font-bold text-slate-900">
                “{activeFriend.request}”
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-bold text-slate-700">Tap a toy to share it kindly:</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {TOY_BOX.map((toy) => {
                const alreadyShared = sharedToyIds.includes(toy.id);
                return (
                  <motion.button
                    key={toy.id}
                    type="button"
                    disabled={alreadyShared}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleShareToy(toy.id)}
                    className={`flex min-h-[108px] flex-col items-center justify-center gap-2 rounded-2xl border-2 p-4 font-bold transition-all ${
                      alreadyShared
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700 opacity-60'
                        : 'border-rose-200 bg-white text-slate-800 hover:border-rose-400 hover:bg-rose-50'
                    }`}
                  >
                    <span className="text-4xl" aria-hidden="true">
                      {toy.emoji}
                    </span>
                    <span className="text-sm">{alreadyShared ? 'Shared ✓' : toy.label}</span>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </>
      ) : (
        <div className="rounded-3xl bg-sky-50 border border-sky-200 p-6 text-center space-y-5">
          <p className="text-sm font-bold text-sky-800">Final Step: Fair Turns on the Swing!</p>
          <div className="flex items-center justify-center gap-8">
            <div className={`rounded-3xl p-4 ${swingFriend === 'bunny' ? 'bg-white shadow-sm ring-2 ring-sky-400' : 'opacity-60'}`}>
              <AnimalAvatar character="bunny" size={84} bounce={swingFriend === 'bunny'} />
              <p className="mt-1 text-sm font-bold text-slate-800">
                {swingFriend === 'bunny' ? 'Bunny on Swing!' : 'Bunny Waiting'}
              </p>
            </div>
            <div className={`rounded-3xl p-4 ${swingFriend === 'bear' ? 'bg-white shadow-sm ring-2 ring-sky-400' : 'opacity-60'}`}>
              <AnimalAvatar character="bear" size={84} bounce={swingFriend === 'bear'} />
              <p className="mt-1 text-sm font-bold text-slate-800">
                {swingFriend === 'bear' ? 'Bear on Swing!' : 'Bear Waiting'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleSwingTurn}
            className="inline-flex min-h-[52px] items-center gap-2 rounded-2xl bg-sky-600 px-7 py-3 text-base font-bold text-white hover:bg-sky-700"
          >
            <span>Give {swingFriend === 'bunny' ? 'Bear' : 'Bunny'} a Turn!</span>
          </button>
        </div>
      )}

      <p className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-center text-sm font-bold text-slate-700">
        {feedback}
      </p>
    </div>
  );
};
