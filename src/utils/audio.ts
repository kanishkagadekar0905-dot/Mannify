// Child-friendly sound effects, gentle wooden xylophone background melody, and expressive Gemini TTS storyteller
// Automatically pauses/ducks background xylophone music whenever spoken narration or game instructions play.
import { AnimalCharacter, MascotMood, StoryVoiceId } from '../types/manners';

export interface StoryVoiceProfile {
  id: StoryVoiceId;
  label: string;
  emoji: string;
  description: string;
  rate: number;
  pitch: number;
  volumeScale: number;
  preferredKeywords: string[];
  fallbackIndex: number;
}

export interface SpeakExpressiveOptions {
  text: string;
  enabled?: boolean;
  voiceOverride?: StoryVoiceId;
  speechBubble?: string;
  character?: AnimalCharacter;
  mood?: MascotMood;
  onStart?: () => void;
  onEnd?: () => void;
  onLoadingChange?: (loading: boolean) => void;
  onError?: (message: string) => void;
}

export const STORY_VOICE_PROFILES: StoryVoiceProfile[] = [
  {
    id: 'gentle-storyteller',
    label: 'Gentle Storyteller',
    emoji: '🌷',
    description: 'Warm, expressive narrator with cozy wonder & character voices',
    rate: 0.87,
    pitch: 1.04,
    volumeScale: 0.94,
    preferredKeywords: ['Samantha', 'Ava', 'Karen', 'Victoria', 'Aria', 'Jenny', 'Google UK English Female', 'Natural'],
    fallbackIndex: 0,
  },
  {
    id: 'calm-meadow',
    label: 'Calm Meadow',
    emoji: '🌿',
    description: 'Extra-soft, slow & soothing bedtime storyteller',
    rate: 0.78,
    pitch: 0.96,
    volumeScale: 0.84,
    preferredKeywords: ['Moira', 'Serena', 'Tessa', 'Martha', 'Libby', 'Google US English', 'Natural'],
    fallbackIndex: 1,
  },
  {
    id: 'sweet-lullaby',
    label: 'Soft Whisper Fairy',
    emoji: '✨',
    description: 'Dreamy fairy-tale teller with sparkling warmth',
    rate: 0.84,
    pitch: 1.14,
    volumeScale: 0.82,
    preferredKeywords: ['Zira', 'Sonia', 'Catherine', 'Fiona', 'Emma', 'Google UK English Female'],
    fallbackIndex: 2,
  },
  {
    id: 'warm-grandpa',
    label: 'Warm Owl',
    emoji: '🦉',
    description: 'Deep, comforting fireside storyteller with gentle chuckles',
    rate: 0.82,
    pitch: 0.84,
    volumeScale: 0.92,
    preferredKeywords: ['Daniel', 'Arthur', 'Aaron', 'Oliver', 'Ryan', 'Guy', 'Google UK English Male', 'Alex'],
    fallbackIndex: 3,
  },
  {
    id: 'sunny-pip',
    label: 'Sunny Pip',
    emoji: '🐼',
    description: 'Playful, cheerful storyteller full of happy gasps & smiles',
    rate: 0.93,
    pitch: 1.12,
    volumeScale: 0.96,
    preferredKeywords: ['Google', 'Samantha', 'Jenny', 'Natural'],
    fallbackIndex: 0,
  },
];

function base64ToBlobUrl(base64: string, mimeType = 'audio/wav'): string {
  const binary = window.atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType });
  return URL.createObjectURL(blob);
}

class SoundEngine {
  private ctx: AudioContext | null = null;
  private musicTimer: number | null = null;
  private musicStep = 0;
  private muted = false;
  private musicDesired = false;
  private musicPlaying = false;
  private speechDucking = false;
  private duckTimer: number | null = null;
  private volume = 0.55;
  private storyVoice: StoryVoiceId = 'gentle-storyteller';

  private ttsBlobCache = new Map<string, string>();
  private ttsPendingFetches = new Map<string, Promise<string>>();
  private activeAudio: HTMLAudioElement | null = null;
  private activeFetchAbort: AbortController | null = null;
  private activeSpeakSeq = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlockFromGesture() {
    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    if (!this.muted && this.musicDesired && !this.musicPlaying) {
      this.startMusic();
    }
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (muted) {
      this.stopMusic(false);
      this.stopSpeaking();
    } else if (this.musicDesired) {
      this.startMusic();
    }
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.activeAudio) {
      const profile =
        STORY_VOICE_PROFILES.find((p) => p.id === this.storyVoice) || STORY_VOICE_PROFILES[0];
      this.activeAudio.volume = Math.max(
        0.08,
        Math.min(1, (this.volume + 0.16) * profile.volumeScale)
      );
    }
  }

  public setStoryVoice(voiceId: StoryVoiceId) {
    this.storyVoice = voiceId;
  }

  public getStoryVoice(): StoryVoiceId {
    return this.storyVoice;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    delay = 0,
    gainPeak = 0.14
  ) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    const effectiveGain = Math.max(0.0008, gainPeak * this.volume);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(effectiveGain, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  // Gentle wooden xylophone bar note with warm mallet attack and resonant decay
  private playXylophoneNote(freq: number, duration = 0.55) {
    if (this.muted || this.speechDucking) return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const master = ctx.createGain();
    const baseLevel = Math.max(0.0006, 0.055 * this.volume);

    master.gain.setValueAtTime(0.0001, now);
    master.gain.linearRampToValueAtTime(baseLevel, now + 0.008);
    master.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    master.connect(ctx.destination);

    // Fundamental sine tone (warm wooden bar)
    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);
    osc1.connect(master);
    osc1.start(now);
    osc1.stop(now + duration + 0.02);

    // Subtle 2nd harmonic chime (soft mallet sparkle, decays fast)
    const harmonicGain = ctx.createGain();
    harmonicGain.gain.setValueAtTime(0.0001, now);
    harmonicGain.gain.linearRampToValueAtTime(baseLevel * 0.25, now + 0.005);
    harmonicGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
    harmonicGain.connect(ctx.destination);

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, now);
    osc2.connect(harmonicGain);
    osc2.start(now);
    osc2.stop(now + 0.16);
  }

  public playClick() {
    this.playTone(540, 0.08, 'sine', 0, 0.09);
  }

  public playSuccess() {
    this.duckMusicTemporarily(900);
    this.playTone(523.25, 0.14, 'triangle', 0, 0.14);
    this.playTone(659.25, 0.14, 'triangle', 0.09, 0.14);
    this.playTone(783.99, 0.24, 'triangle', 0.18, 0.16);
  }

  public playTryAgain() {
    this.playTone(392, 0.14, 'sine', 0, 0.09);
    this.playTone(349.23, 0.18, 'sine', 0.11, 0.08);
  }

  public playStar() {
    this.playTone(880, 0.1, 'sine', 0, 0.11);
    this.playTone(1046.5, 0.18, 'sine', 0.08, 0.12);
  }

  public playCelebration() {
    this.duckMusicTemporarily(1400);
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    const times = [0, 0.09, 0.18, 0.28, 0.42, 0.54];
    notes.forEach((n, idx) => {
      this.playTone(n, idx === notes.length - 1 ? 0.35 : 0.14, 'triangle', times[idx], 0.16);
    });
  }

  public duckMusicTemporarily(ms = 1200) {
    this.speechDucking = true;
    if (this.duckTimer !== null) {
      clearTimeout(this.duckTimer);
    }
    this.duckTimer = window.setTimeout(() => {
      this.speechDucking = false;
      this.duckTimer = null;
    }, ms);
  }

  public startMusic() {
    this.musicDesired = true;
    if (this.muted || this.musicPlaying) return;
    this.ensureContext();
    this.musicPlaying = true;

    // Gentle cheerful C-major pentatonic xylophone lullaby/playtime phrase (null = soft rest)
    const melody: (number | null)[] = [
      523.25, // C5
      659.25, // E5
      783.99, // G5
      659.25, // E5
      587.33, // D5
      659.25, // E5
      523.25, // C5
      null,
      440.0,  // A4
      523.25, // C5
      659.25, // E5
      587.33, // D5
      523.25, // C5
      783.99, // G5
      659.25, // E5
      null,
    ];

    const playStep = () => {
      if (!this.musicPlaying || this.muted || this.speechDucking) return;
      const freq = melody[this.musicStep % melody.length];
      if (freq !== null) {
        this.playXylophoneNote(freq, 0.62);
      }
      this.musicStep += 1;
    };

    playStep();
    this.musicTimer = window.setInterval(playStep, 620);
  }

  public stopMusic(clearDesired = true) {
    if (clearDesired) {
      this.musicDesired = false;
    }
    this.musicPlaying = false;
    if (this.musicTimer !== null) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  public isSpeechSupported(): boolean {
    return typeof window !== 'undefined';
  }

  private buildTtsCacheKey(opts: {
    text: string;
    voiceId: StoryVoiceId;
    speechBubble?: string;
    character?: AnimalCharacter;
    mood?: MascotMood;
  }): string {
    return [
      opts.voiceId,
      opts.text.trim(),
      opts.speechBubble?.trim() || '',
      opts.character || '',
      opts.mood || '',
    ].join('::');
  }

  private async fetchStoryAudioBlobUrl(
    opts: {
      text: string;
      voiceId: StoryVoiceId;
      speechBubble?: string;
      character?: AnimalCharacter;
      mood?: MascotMood;
    },
    signal?: AbortSignal
  ): Promise<string> {
    const key = this.buildTtsCacheKey(opts);
    const cached = this.ttsBlobCache.get(key);
    if (cached) return cached;

    const existing = this.ttsPendingFetches.get(key);
    if (existing) return existing;

    const promise = (async () => {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal,
        body: JSON.stringify({
          text: opts.text,
          voiceId: opts.voiceId,
          speechBubble: opts.speechBubble,
          character: opts.character,
          mood: opts.mood,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        audioBase64?: string;
        mimeType?: string;
        error?: string;
      };

      if (!res.ok || !data.audioBase64) {
        throw new Error(
          data.error || 'Could not generate the expressive storyteller voice right now.'
        );
      }

      const blobUrl = base64ToBlobUrl(data.audioBase64, data.mimeType || 'audio/wav');
      if (this.ttsBlobCache.size >= 80) {
        const firstKey = this.ttsBlobCache.keys().next().value;
        if (firstKey !== undefined) {
          const oldUrl = this.ttsBlobCache.get(firstKey);
          if (oldUrl) URL.revokeObjectURL(oldUrl);
          this.ttsBlobCache.delete(firstKey);
        }
      }
      this.ttsBlobCache.set(key, blobUrl);
      return blobUrl;
    })();

    this.ttsPendingFetches.set(key, promise);
    try {
      return await promise;
    } finally {
      this.ttsPendingFetches.delete(key);
    }
  }

  public prefetchStoryPage(opts: {
    text: string;
    voiceOverride?: StoryVoiceId;
    speechBubble?: string;
    character?: AnimalCharacter;
    mood?: MascotMood;
  }): void {
    if (typeof window === 'undefined' || this.muted) return;
    const voiceId = opts.voiceOverride ?? this.storyVoice;
    this.fetchStoryAudioBlobUrl({
      text: opts.text,
      voiceId,
      speechBubble: opts.speechBubble,
      character: opts.character,
      mood: opts.mood,
    }).catch(() => {
      // Silent background prefetch
    });
  }

  public speakExpressive(options: SpeakExpressiveOptions): boolean {
    const {
      text,
      enabled = true,
      voiceOverride,
      speechBubble,
      character,
      mood,
      onStart,
      onEnd,
      onLoadingChange,
      onError,
    } = options;

    if (this.muted || !enabled || typeof window === 'undefined') {
      onLoadingChange?.(false);
      onEnd?.();
      return false;
    }

    this.stopSpeaking();
    const mySeq = ++this.activeSpeakSeq;
    const voiceId = voiceOverride ?? this.storyVoice;
    const profile =
      STORY_VOICE_PROFILES.find((p) => p.id === voiceId) || STORY_VOICE_PROFILES[0];

    this.speechDucking = true;

    const controller = new AbortController();
    this.activeFetchAbort = controller;

    const key = this.buildTtsCacheKey({
      text,
      voiceId,
      speechBubble,
      character,
      mood,
    });
    const isCached = this.ttsBlobCache.has(key);
    if (!isCached) {
      onLoadingChange?.(true);
    }

    this.fetchStoryAudioBlobUrl(
      { text, voiceId, speechBubble, character, mood },
      controller.signal
    )
      .then((blobUrl) => {
        if (controller.signal.aborted || mySeq !== this.activeSpeakSeq || this.muted) {
          onLoadingChange?.(false);
          return;
        }

        onLoadingChange?.(false);
        const audio = new Audio(blobUrl);
        audio.volume = Math.max(
          0.08,
          Math.min(1, (this.volume + 0.16) * profile.volumeScale)
        );
        this.activeAudio = audio;

        audio.onplay = () => {
          if (mySeq !== this.activeSpeakSeq) return;
          this.speechDucking = true;
          onStart?.();
        };

        audio.onended = () => {
          if (mySeq !== this.activeSpeakSeq) return;
          this.activeAudio = null;
          this.speechDucking = false;
          onEnd?.();
        };

        audio.onerror = () => {
          if (mySeq !== this.activeSpeakSeq) return;
          this.activeAudio = null;
          this.speechDucking = false;
          onError?.('Unable to play storyteller audio.');
          onEnd?.();
        };

        audio.play().catch(() => {
          if (mySeq !== this.activeSpeakSeq) return;
          this.activeAudio = null;
          this.speechDucking = false;
          onError?.('Tap Play or Read This Page to hear the storyteller.');
          onEnd?.();
        });
      })
      .catch((err) => {
        if (controller.signal.aborted || mySeq !== this.activeSpeakSeq) {
          onLoadingChange?.(false);
          return;
        }
        this.speechDucking = false;
        onLoadingChange?.(false);
        const msg =
          err instanceof Error
            ? err.message
            : 'Expressive storyteller audio could not load.';
        onError?.(msg);
        onEnd?.();
      });

    return true;
  }

  public speak(
    text: string,
    enabled = true,
    onStart?: () => void,
    onEnd?: () => void,
    voiceOverride?: StoryVoiceId
  ): boolean {
    return this.speakExpressive({
      text,
      enabled,
      voiceOverride,
      onStart,
      onEnd,
    });
  }

  public stopSpeaking() {
    this.activeSpeakSeq += 1;
    this.speechDucking = false;

    if (this.activeFetchAbort) {
      this.activeFetchAbort.abort();
      this.activeFetchAbort = null;
    }

    if (this.activeAudio) {
      try {
        this.activeAudio.onplay = null;
        this.activeAudio.onended = null;
        this.activeAudio.onerror = null;
        this.activeAudio.pause();
        this.activeAudio.currentTime = 0;
      } catch {
        // Ignore cleanup errors
      }
      this.activeAudio = null;
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Graceful fallback
      }
    }
  }
}

export const soundEngine = new SoundEngine();
