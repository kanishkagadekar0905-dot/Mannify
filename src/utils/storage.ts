import {
  AnimalCharacter,
  GameId,
  ProfileStore,
  UserProgress,
  ViewerProfile,
} from '../types/manners';

const LEGACY_STORAGE_KEY = 'manners_magic_progress_v1';
const PROFILES_STORAGE_KEY = 'mannify_profiles_store_v1';

export const DEFAULT_PROGRESS: UserProgress = {
  stars: 0,
  completedLessons: [],
  gamesPlayed: 0,
  gameBestScores: {
    'magic-words-match': 0,
    'good-or-bad': 0,
    'clean-up-challenge': 0,
    'sharing-is-caring': 0,
    'manners-memory': 0,
    'word-puzzles': 0,
    'find-difference': 0,
  },
  completedStories: [],
  completedChallenges: [],
  lastChallengeDate: '',
  soundEnabled: true,
  musicEnabled: true,
  voiceEnabled: true,
  storyVoice: 'gentle-storyteller',
  volume: 0.45, // Considerate gentle starting volume
};

const VALID_STORY_VOICES = new Set([
  'gentle-storyteller',
  'calm-meadow',
  'sweet-lullaby',
  'warm-grandpa',
  'sunny-pip',
]);

function sanitizeProgress(raw?: Partial<UserProgress>): UserProgress {
  const storyVoice =
    raw?.storyVoice && VALID_STORY_VOICES.has(raw.storyVoice)
      ? raw.storyVoice
      : DEFAULT_PROGRESS.storyVoice;
  return {
    ...DEFAULT_PROGRESS,
    ...(raw || {}),
    storyVoice,
    gameBestScores: {
      ...DEFAULT_PROGRESS.gameBestScores,
      ...(raw?.gameBestScores || {}),
    },
    completedLessons: Array.isArray(raw?.completedLessons) ? raw.completedLessons : [],
    completedStories: Array.isArray(raw?.completedStories) ? raw.completedStories : [],
    completedChallenges: Array.isArray(raw?.completedChallenges)
      ? raw.completedChallenges
      : [],
  };
}

export function createDefaultProfile(
  firstName = 'Little Hero',
  displayName = 'Little Hero',
  avatar: AnimalCharacter = 'panda',
  initialProgress?: Partial<UserProgress>
): ViewerProfile {
  return {
    id: `profile-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    firstName,
    displayName,
    avatar,
    createdAt: new Date().toISOString(),
    progress: sanitizeProgress(initialProgress),
  };
}

export function loadProfileStore(): ProfileStore {
  if (typeof window === 'undefined') {
    const fallback = createDefaultProfile();
    return { activeProfileId: fallback.id, profiles: [fallback] };
  }

  try {
    const rawStore = window.localStorage.getItem(PROFILES_STORAGE_KEY);
    if (rawStore) {
      const parsed = JSON.parse(rawStore) as Partial<ProfileStore>;
      if (Array.isArray(parsed.profiles) && parsed.profiles.length > 0) {
        const cleaned = parsed.profiles.map((p) => ({
          ...p,
          firstName: p.firstName || 'Little Hero',
          displayName: p.displayName || p.firstName || 'Little Hero',
          avatar: p.avatar || 'panda',
          progress: sanitizeProgress(p.progress),
        }));
        const activeId = cleaned.some((p) => p.id === parsed.activeProfileId)
          ? (parsed.activeProfileId as string)
          : cleaned[0].id;
        return { activeProfileId: activeId, profiles: cleaned };
      }
    }

    // Migrate existing single-user progress if present
    const legacyRaw = window.localStorage.getItem(LEGACY_STORAGE_KEY);
    let legacyProgress: Partial<UserProgress> | undefined;
    if (legacyRaw) {
      legacyProgress = JSON.parse(legacyRaw) as Partial<UserProgress>;
    }
    const starter = createDefaultProfile('Little Hero', 'Happy Hero', 'panda', legacyProgress);
    const store: ProfileStore = { activeProfileId: starter.id, profiles: [starter] };
    saveProfileStore(store);
    return store;
  } catch {
    const fallback = createDefaultProfile();
    return { activeProfileId: fallback.id, profiles: [fallback] };
  }
}

export function saveProfileStore(store: ProfileStore): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function clearProfileProgress(store: ProfileStore): ProfileStore {
  const updatedProfiles = store.profiles.map((p) =>
    p.id === store.activeProfileId
      ? {
          ...p,
          progress: {
            ...DEFAULT_PROGRESS,
            soundEnabled: p.progress.soundEnabled,
            musicEnabled: p.progress.musicEnabled,
            voiceEnabled: p.progress.voiceEnabled,
            storyVoice: p.progress.storyVoice,
            volume: p.progress.volume,
          },
        }
      : p
  );
  const next = { ...store, profiles: updatedProfiles };
  saveProfileStore(next);
  return next;
}

export function updateBestGameScore(
  current: UserProgress,
  gameId: GameId,
  score: number,
  earnedStars: number
): UserProgress {
  const prevBest = current.gameBestScores[gameId] || 0;
  return {
    ...current,
    stars: current.stars + earnedStars,
    gamesPlayed: current.gamesPlayed + 1,
    gameBestScores: {
      ...current.gameBestScores,
      [gameId]: Math.max(prevBest, score),
    },
  };
}

// Fun positive nickname generator (optional suggestion, editable by viewer)
const ADJECTIVES_BY_LETTER: Record<string, string[]> = {
  A: ['Amazing', 'Adventurous', 'Artful'],
  B: ['Brave', 'Bright', 'Bubbly'],
  C: ['Cheerful', 'Clever', 'Caring'],
  D: ['Dazzling', 'Dreamy', 'Delightful'],
  E: ['Eager', 'Energetic', 'Enchanting'],
  F: ['Friendly', 'Fun', 'Fearless'],
  G: ['Gentle', 'Gleaming', 'Grateful'],
  H: ['Happy', 'Helpful', 'Honest'],
  I: ['Inventive', 'Inspiring', 'Imaginative'],
  J: ['Joyful', 'Jolly', 'Jazzy'],
  K: ['Kind', 'Keen', 'Kindhearted'],
  L: ['Lively', 'Lucky', 'Loving'],
  M: ['Magical', 'Marvelous', 'Merry'],
  N: ['Neat', 'Noble', 'Nice'],
  O: ['Optimistic', 'Observant', 'Outstanding'],
  P: ['Polite', 'Playful', 'Peaceful'],
  Q: ['Quick', 'Quietly-Kind', 'Quirky'],
  R: ['Radiant', 'Rainbow', 'Respectful'],
  S: ['Savvy', 'Sunny', 'Sparkling', 'Super'],
  T: ['Thoughtful', 'Terrific', 'Teamwork'],
  U: ['Upbeat', 'Unique', 'Uplifting'],
  V: ['Vibrant', 'Valiant', 'Vivid'],
  W: ['Warm', 'Wise', 'Wonderful'],
  X: ['Xtra-Kind', 'Xtra-Bright'],
  Y: ['Youthful', 'Yay-Day', 'Yonder'],
  Z: ['Zesty', 'Zippy', 'Zealous'],
};

const GENERAL_ADJECTIVES = [
  'Sunny',
  'Kind',
  'Savvy',
  'Cheerful',
  'Brave',
  'Sparkling',
  'Gentle',
  'Playful',
];

export function suggestDisplayNickname(rawFirstName: string, variantIndex = 0): string {
  const cleaned = rawFirstName.trim().replace(/\s+/g, ' ');
  if (!cleaned) {
    const adj = GENERAL_ADJECTIVES[variantIndex % GENERAL_ADJECTIVES.length];
    return `${adj} Explorer`;
  }
  // Keep only first token for clean safe child nickname suggestion
  const firstWord = cleaned.split(' ')[0].slice(0, 18);
  const formattedName =
    firstWord.charAt(0).toUpperCase() + firstWord.slice(1);
  const letter = formattedName.charAt(0).toUpperCase();
  const pool = ADJECTIVES_BY_LETTER[letter] || GENERAL_ADJECTIVES;
  const adj = pool[variantIndex % pool.length];
  return `${adj} ${formattedName}`;
}
