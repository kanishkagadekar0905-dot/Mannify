import { BadgeDefinition, DailyChallenge, UserProgress } from '../types/manners';

export const DAILY_CHALLENGES: DailyChallenge[] = [
  {
    id: 'dc-thank-you',
    title: 'Say "Thank You" Three Times Today',
    description: 'Tell someone who helps you or makes you food a big, cheerful "Thank you!"',
    emoji: '💛',
    bonusStars: 3,
  },
  {
    id: 'dc-share-toy',
    title: 'Share a Toy or Book with a Friend',
    description: 'Invite a friend, sibling, or parent to play with one of your favourite toys.',
    emoji: '🧸',
    bonusStars: 3,
  },
  {
    id: 'dc-help-parents',
    title: 'Be a Little Helper at Home',
    description: 'Put your shoes neatly by the door or tidy up your toys without being asked!',
    emoji: '🧺',
    bonusStars: 3,
  },
  {
    id: 'dc-wash-hands',
    title: 'Twenty-Second Bubble Wash',
    description: 'Wash your hands with warm water and soap before every meal today.',
    emoji: '🧼',
    bonusStars: 3,
  },
  {
    id: 'dc-good-morning',
    title: 'Give a Sunny "Good Morning!"',
    description: 'Greet your family or teacher with a bright smile and say "Good morning!"',
    emoji: '☀️',
    bonusStars: 3,
  },
];

export const ACHIEVEMENT_BADGES: BadgeDefinition[] = [
  {
    id: 'magic-words-master',
    title: 'Magic Words Master',
    description: 'Complete all 5 Magic Words lessons.',
    emoji: '✨',
    colorBg: 'bg-sky-50',
    colorBorder: 'border-sky-200',
    requirementText: 'Finish Module 1 (5 lessons)',
    checkUnlocked: (p: UserProgress) =>
      ['mw-please', 'mw-thankyou', 'mw-sorry', 'mw-excuseme', 'mw-mayi'].every((id) =>
        p.completedLessons.includes(id)
      ),
    getProgressFraction: (p: UserProgress) =>
      ['mw-please', 'mw-thankyou', 'mw-sorry', 'mw-excuseme', 'mw-mayi'].filter((id) =>
        p.completedLessons.includes(id)
      ).length / 5,
  },
  {
    id: 'hygiene-hero',
    title: 'Hygiene Hero',
    description: 'Complete all 5 Personal Hygiene lessons.',
    emoji: '🫧',
    colorBg: 'bg-teal-50',
    colorBorder: 'border-teal-200',
    requirementText: 'Finish Module 5 (5 lessons)',
    checkUnlocked: (p: UserProgress) =>
      ['ph-brush', 'ph-wash', 'ph-bathe', 'ph-cover', 'ph-cleanroom'].every((id) =>
        p.completedLessons.includes(id)
      ),
    getProgressFraction: (p: UserProgress) =>
      ['ph-brush', 'ph-wash', 'ph-bathe', 'ph-cover', 'ph-cleanroom'].filter((id) =>
        p.completedLessons.includes(id)
      ).length / 5,
  },
  {
    id: 'sharing-superstar',
    title: 'Sharing Superstar',
    description: 'Complete all 5 Sharing & Caring lessons.',
    emoji: '💖',
    colorBg: 'bg-rose-50',
    colorBorder: 'border-rose-200',
    requirementText: 'Finish Module 4 (5 lessons)',
    checkUnlocked: (p: UserProgress) =>
      ['sc-toys', 'sc-turns', 'sc-help', 'sc-animals', 'sc-comfort'].every((id) =>
        p.completedLessons.includes(id)
      ),
    getProgressFraction: (p: UserProgress) =>
      ['sc-toys', 'sc-turns', 'sc-help', 'sc-animals', 'sc-comfort'].filter((id) =>
        p.completedLessons.includes(id)
      ).length / 5,
  },
  {
    id: 'kindness-champion',
    title: 'Kindness Champion',
    description: 'Enjoy at least 2 stories and complete 1 daily challenge.',
    emoji: '🌈',
    colorBg: 'bg-amber-50',
    colorBorder: 'border-amber-200',
    requirementText: '2 Stories + 1 Daily Challenge',
    checkUnlocked: (p: UserProgress) =>
      p.completedStories.length >= 2 && p.completedChallenges.length >= 1,
    getProgressFraction: (p: UserProgress) => {
      const storyPart = Math.min(1, p.completedStories.length / 2) * 0.65;
      const challengePart = Math.min(1, p.completedChallenges.length / 1) * 0.35;
      return storyPart + challengePart;
    },
  },
  {
    id: 'manners-champion',
    title: 'Manners Champion',
    description: 'Earn 25 stars and play at least 3 mini-games.',
    emoji: '🏆',
    colorBg: 'bg-violet-50',
    colorBorder: 'border-violet-200',
    requirementText: '25 Stars + 3 Mini-Games Played',
    checkUnlocked: (p: UserProgress) => p.stars >= 25 && p.gamesPlayed >= 3,
    getProgressFraction: (p: UserProgress) => {
      const starPart = Math.min(1, p.stars / 25) * 0.6;
      const gamePart = Math.min(1, p.gamesPlayed / 3) * 0.4;
      return starPart + gamePart;
    },
  },
];

export const PARENT_PRACTICE_TIPS = [
  {
    title: 'Model Magic Words Naturally',
    tip: 'Use "Please", "Thank you", and "Excuse me" in daily family routines—children aged 4–7 copy warm tone and phrasing from trusted adults.',
    moduleTag: 'Magic Words',
  },
  {
    title: 'Make Handwashing Musical',
    tip: 'Sing two verses of "Happy Birthday" or "Twinkle Twinkle" while scrubbing with soap bubbles before meals and after outdoor play.',
    moduleTag: 'Personal Hygiene',
  },
  {
    title: 'Turn Sharing Into Teamwork',
    tip: 'Praise specific cooperative moments ("Look how kindly you took turns on the slide!") instead of generic praise—it reinforces positive habits.',
    moduleTag: 'Sharing & Caring',
  },
  {
    title: 'Respect Personal Comfort & Boundaries',
    tip: 'Let children choose between a wave, high-five, or hug when greeting people, and remind them they can always talk to a trusted adult if something feels uncomfortable.',
    moduleTag: 'Greeting & Safety',
  },
];

export function getTodayKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
}

export function getTodaysChallenge(): DailyChallenge {
  const dayIndex = Math.floor(Date.now() / (1000 * 60 * 60 * 24));
  return DAILY_CHALLENGES[dayIndex % DAILY_CHALLENGES.length];
}
