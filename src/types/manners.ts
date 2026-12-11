export type AppRoute = 'home' | 'learn' | 'games' | 'stories' | 'rewards' | 'parents';

export type MascotMood =
  | 'idle'
  | 'waving'
  | 'jumping'
  | 'clapping'
  | 'dancing'
  | 'encouraging'
  | 'thinking';

export type AnimalCharacter =
  | 'panda'
  | 'bunny'
  | 'bear'
  | 'elephant'
  | 'monkey'
  | 'squirrel'
  | 'fox'
  | 'duckling'
  | 'turtle'
  | 'hedgehog'
  | 'lion'
  | 'deer'
  | 'owl'
  | 'peacock';

export type LessonSceneKey =
  | 'magic-please'
  | 'magic-thankyou'
  | 'magic-sorry'
  | 'magic-excuseme'
  | 'magic-mayi'
  | 'table-wash'
  | 'table-utensils'
  | 'table-chew'
  | 'table-nofoodwaste'
  | 'table-thankyou'
  | 'greet-morning'
  | 'greet-polite'
  | 'greet-smile'
  | 'greet-goodbye'
  | 'share-toys'
  | 'share-turns'
  | 'share-help'
  | 'share-animals'
  | 'share-comfort'
  | 'hygiene-brush'
  | 'hygiene-wash'
  | 'hygiene-bathe'
  | 'hygiene-cover'
  | 'hygiene-cleanroom'
  | 'public-queue'
  | 'public-softvoice'
  | 'public-cleanpark'
  | 'public-belongings'
  | 'public-listen';

export interface LessonOption {
  id: string;
  label: string;
  emoji: string;
  isCorrect: boolean;
  feedback: string;
}

export interface LessonItem {
  id: string;
  moduleId: string;
  title: string;
  sceneKey: LessonSceneKey;
  explanation: string;
  situation: {
    characterA: AnimalCharacter;
    characterB: AnimalCharacter;
    lineA: string;
    lineB: string;
    setting: string;
  };
  question: string;
  hint: string;
  options: LessonOption[];
}

export interface LearningModule {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  accentBg: string;
  accentBorder: string;
  accentText: string;
  badgeEmoji: string;
  lessons: LessonItem[];
}

export interface StoryPage {
  id: string;
  text: string;
  character: AnimalCharacter;
  mood: MascotMood;
  speechBubble: string;
}

export interface StoryItem {
  id: string;
  title: string;
  moral: string;
  category: 'Original Story' | 'Traditional Lore Retelling';
  loreNote?: string;
  coverImage: string;
  coverAlt: string;
  accentBg: string;
  pages: StoryPage[];
  question: {
    prompt: string;
    options: {
      id: string;
      label: string;
      emoji: string;
      isCorrect: boolean;
      feedback: string;
    }[];
  };
}

export interface DailyChallenge {
  id: string;
  title: string;
  description: string;
  emoji: string;
  bonusStars: number;
}

export interface BadgeDefinition {
  id: string;
  title: string;
  description: string;
  emoji: string;
  colorBg: string;
  colorBorder: string;
  requirementText: string;
  checkUnlocked: (progress: UserProgress) => boolean;
  getProgressFraction: (progress: UserProgress) => number;
}

export type GameId =
  | 'magic-words-match'
  | 'good-or-bad'
  | 'clean-up-challenge'
  | 'sharing-is-caring'
  | 'manners-memory'
  | 'word-puzzles'
  | 'find-difference';

export type StoryVoiceId =
  | 'gentle-storyteller'
  | 'calm-meadow'
  | 'sweet-lullaby'
  | 'warm-grandpa'
  | 'sunny-pip';

export interface UserProgress {
  stars: number;
  completedLessons: string[];
  gamesPlayed: number;
  gameBestScores: Record<GameId, number>;
  completedStories: string[];
  completedChallenges: string[];
  lastChallengeDate: string;
  soundEnabled: boolean;
  musicEnabled: boolean;
  voiceEnabled: boolean;
  storyVoice: StoryVoiceId;
  volume: number;
}

export interface ViewerProfile {
  id: string;
  firstName: string;
  displayName: string;
  avatar: AnimalCharacter;
  createdAt: string;
  progress: UserProgress;
}

export interface ProfileStore {
  activeProfileId: string;
  profiles: ViewerProfile[];
}
