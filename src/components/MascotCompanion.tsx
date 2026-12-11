import React from 'react';
import { Volume2, Sparkles } from 'lucide-react';
import { MascotMood } from '../types/manners';
import { PipMascot } from './CartoonArt';

interface MascotCompanionProps {
  mood: MascotMood;
  message: string;
  onSpeak: () => void;
  onCheer: () => void;
  voiceEnabled: boolean;
}

export const MascotCompanion: React.FC<MascotCompanionProps> = ({
  mood,
  message,
  onSpeak,
  onCheer,
  voiceEnabled,
}) => {
  return (
    <section
      aria-label="Pip the Polite Panda Mascot"
      className="rounded-3xl border border-sky-200 bg-white p-4 sm:p-5 shadow-xs"
    >
      <div className="flex flex-col sm:flex-row items-center gap-4">
        <button
          type="button"
          onClick={onCheer}
          className="group relative shrink-0 rounded-2xl bg-sky-50 p-2 transition-transform hover:scale-105 active:scale-95"
          title="Tap Pip for a hero cheer!"
          aria-label="Tap Pip the Panda for a happy dance"
        >
          <PipMascot mood={mood} size="sm" />
        </button>

        <div className="flex-1 text-center sm:text-left">
          <div className="mb-1 flex items-center justify-center sm:justify-start gap-2 text-xs font-bold text-sky-700">
            <span>Pip the Polite Panda</span>
            <span aria-hidden="true">·</span>
            <span>Your Manners Pal</span>
          </div>
          <p className="text-base sm:text-lg font-bold text-slate-800 leading-snug">
            “{message}”
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onSpeak}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-sky-200 bg-sky-50 px-4 py-2 text-sm font-bold text-sky-800 transition-colors hover:bg-sky-100 whitespace-nowrap shrink-0"
            aria-label={voiceEnabled ? 'Hear Pip speak' : 'Read Pip message'}
          >
            <Volume2 className="h-4 w-4" aria-hidden="true" />
            <span>Listen</span>
          </button>
          <button
            type="button"
            onClick={onCheer}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-amber-400 px-4 py-2 text-sm font-bold text-slate-900 transition-transform hover:bg-amber-300 active:scale-95 whitespace-nowrap shrink-0"
            aria-label="Make Pip do a happy dance"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>Cheer</span>
          </button>
        </div>
      </div>
    </section>
  );
};
