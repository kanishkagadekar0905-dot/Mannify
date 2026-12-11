import React, { useCallback, useEffect, useState } from 'react';
import { Volume2, VolumeX, Music, Star, ShieldCheck, Smartphone } from 'lucide-react';
import {
  AnimalCharacter,
  AppRoute,
  DailyChallenge,
  GameId,
  MascotMood,
  ProfileStore,
  StoryVoiceId,
  UserProgress,
} from './types/manners';
import {
  DAILY_CHALLENGES,
  getTodayKey,
  getTodaysChallenge,
} from './data/rewardsAndChallenges';
import { soundEngine, STORY_VOICE_PROFILES } from './utils/audio';
import {
  clearProfileProgress,
  createDefaultProfile,
  loadProfileStore,
  saveProfileStore,
  updateBestGameScore,
} from './utils/storage';
import { AnimalAvatar, CelebrationBurst } from './components/CartoonArt';
import { MannifyLogo } from './components/MannifyLogo';
import { WelcomeScene } from './components/WelcomeScene';
import { ProfileModal } from './components/ProfileModal';
import { MobilePreviewOverlay } from './components/MobilePreviewOverlay';
import { MascotCompanion } from './components/MascotCompanion';
import { HomeView } from './components/HomeView';
import { LearnView } from './components/LearnView';
import { GamesView } from './components/GamesView';
import { StoriesView, StorySpeakExtras } from './components/StoriesView';
import { RewardsView } from './components/RewardsView';
import { ParentsView } from './components/ParentsView';

const CHEER_MESSAGES = [
  'You are doing amazing, Little Hero! Keep shining!',
  'Kind words and warm smiles make every day magical!',
  'Remember: please, thank you, and sharing bring friends together!',
  'You are a true Mannify Champion! Let us explore more!',
];

export default function App() {
  const isMobilePreview =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('mobilePreview') === '1';

  const [route, setRoute] = useState<AppRoute>('home');
  const [profileStore, setProfileStore] = useState<ProfileStore>(() => loadProfileStore());
  const [showWelcome, setShowWelcome] = useState(!isMobilePreview);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showMobilePreview, setShowMobilePreview] = useState(false);
  const [mascotMood, setMascotMood] = useState<MascotMood>('waving');
  const [mascotMessage, setMascotMessage] = useState<string>(
    'Hello! Ready to learn, play, and dream with Mannify?'
  );
  const [celebrationMsg, setCelebrationMsg] = useState<string | null>(null);
  const [challengeOffset, setChallengeOffset] = useState(0);

  const activeProfile =
    profileStore.profiles.find((p) => p.id === profileStore.activeProfileId) ||
    profileStore.profiles[0];
  const progress = activeProfile.progress;

  const updateProgress = useCallback(
    (updater: (prev: UserProgress) => UserProgress) => {
      setProfileStore((prevStore) => {
        const nextProfiles = prevStore.profiles.map((p) =>
          p.id === prevStore.activeProfileId
            ? { ...p, progress: updater(p.progress) }
            : p
        );
        const nextStore = { ...prevStore, profiles: nextProfiles };
        saveProfileStore(nextStore);
        return nextStore;
      });
    },
    []
  );

  const todaysBaseChallenge = getTodaysChallenge();
  const baseIdx = DAILY_CHALLENGES.findIndex((c) => c.id === todaysBaseChallenge.id);
  const activeChallenge =
    DAILY_CHALLENGES[(Math.max(0, baseIdx) + challengeOffset) % DAILY_CHALLENGES.length];

  // Sync audio engine with active profile preferences & save store
  useEffect(() => {
    soundEngine.setMuted(!progress.soundEnabled || showMobilePreview);
    soundEngine.setVolume(progress.volume);
    soundEngine.setStoryVoice(progress.storyVoice);
    if (progress.soundEnabled && progress.musicEnabled && !showMobilePreview) {
      soundEngine.startMusic();
    } else {
      soundEngine.stopMusic();
    }
    saveProfileStore(profileStore);
  }, [
    progress.soundEnabled,
    progress.musicEnabled,
    progress.volume,
    progress.storyVoice,
    profileStore,
    showMobilePreview,
  ]);

  // Unlock browser AudioContext smoothly on first pointer/keyboard interaction
  useEffect(() => {
    const unlock = () => {
      soundEngine.unlockFromGesture();
    };
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
      soundEngine.stopMusic();
      soundEngine.stopSpeaking();
    };
  }, []);

  const playSound = useCallback(
    (type: 'click' | 'success' | 'tryAgain' | 'celebration') => {
      soundEngine.unlockFromGesture();
      if (!progress.soundEnabled) return;
      if (type === 'click') soundEngine.playClick();
      if (type === 'success') soundEngine.playSuccess();
      if (type === 'tryAgain') soundEngine.playTryAgain();
      if (type === 'celebration') soundEngine.playCelebration();
    },
    [progress.soundEnabled]
  );

  const speakText = useCallback(
    (text: string, onEnd?: () => void, extras?: StorySpeakExtras) => {
      soundEngine.unlockFromGesture();
      if (!progress.soundEnabled || !progress.voiceEnabled) {
        onEnd?.();
        return;
      }
      soundEngine.speakExpressive({
        text,
        enabled: true,
        voiceOverride: progress.storyVoice,
        ...extras,
        onEnd,
      });
    },
    [progress.soundEnabled, progress.voiceEnabled, progress.storyVoice]
  );

  const stopSpeaking = useCallback(() => {
    soundEngine.stopSpeaking();
  }, []);

  const triggerCelebration = useCallback((message: string) => {
    setCelebrationMsg(message);
    window.setTimeout(() => {
      setCelebrationMsg(null);
    }, 1500);
  }, []);

  const updateMascot = useCallback(
    (mood: MascotMood, message: string, speakNow = false) => {
      setMascotMood(mood);
      setMascotMessage(message);
      if (speakNow) {
        speakText(message);
      }
    },
    [speakText]
  );

  const handleNavigate = (next: AppRoute) => {
    playSound('click');
    stopSpeaking();
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (next === 'home') {
      updateMascot('waving', `Hello, ${activeProfile.displayName}! Pick any magical adventure!`);
    } else if (next === 'learn') {
      updateMascot('idle', 'Choose a module to learn a new superpower habit!');
    } else if (next === 'games') {
      updateMascot('jumping', 'Playtime! Try word puzzles, find the difference, and more!');
    } else if (next === 'stories') {
      updateMascot('waving', 'Cozy up for Story Time with our friendly animal pals!');
    } else if (next === 'rewards') {
      updateMascot('clapping', 'Look at all the stars and badges you earned!');
    }
  };

  const handleCompleteLesson = (lessonId: string) => {
    updateProgress((prev) => {
      if (prev.completedLessons.includes(lessonId)) return prev;
      return {
        ...prev,
        stars: prev.stars + 2,
        completedLessons: [...prev.completedLessons, lessonId],
      };
    });
  };

  const handleFinishGame = (gameId: GameId, score: number, earnedStars: number) => {
    updateProgress((prev) => updateBestGameScore(prev, gameId, score, earnedStars));
  };

  const handleCompleteStory = (storyId: string) => {
    updateProgress((prev) => {
      if (prev.completedStories.includes(storyId)) return prev;
      return {
        ...prev,
        stars: prev.stars + 2,
        completedStories: [...prev.completedStories, storyId],
      };
    });
  };

  const handleCompleteChallenge = (challenge: DailyChallenge) => {
    if (progress.completedChallenges.includes(challenge.id)) return;
    playSound('celebration');
    triggerCelebration(`+${challenge.bonusStars} Bonus Stars! 🌟`);
    updateMascot(
      'dancing',
      `Hooray! You completed "${challenge.title}"! What a thoughtful Little Hero!`,
      true
    );
    updateProgress((prev) => ({
      ...prev,
      stars: prev.stars + challenge.bonusStars,
      lastChallengeDate: getTodayKey(),
      completedChallenges: [...prev.completedChallenges, challenge.id],
    }));
  };

  const handleMascotCheer = () => {
    playSound('success');
    const msg = CHEER_MESSAGES[Math.floor(Math.random() * CHEER_MESSAGES.length)];
    updateMascot('dancing', msg, true);
  };

  const handleSelectProfile = (profileId: string) => {
    playSound('click');
    const chosen = profileStore.profiles.find((p) => p.id === profileId);
    setProfileStore((prev) => {
      const next = { ...prev, activeProfileId: profileId };
      saveProfileStore(next);
      return next;
    });
    if (chosen) {
      updateMascot('waving', `Welcome back, ${chosen.displayName}! Let us explore!`);
    }
  };

  const handleCreateProfile = (
    firstName: string,
    displayName: string,
    avatar: AnimalCharacter
  ) => {
    playSound('celebration');
    const created = createDefaultProfile(firstName, displayName, avatar, {
      soundEnabled: progress.soundEnabled,
      musicEnabled: progress.musicEnabled,
      voiceEnabled: progress.voiceEnabled,
      volume: progress.volume,
    });
    setProfileStore((prev) => {
      const next = {
        activeProfileId: created.id,
        profiles: [...prev.profiles, created],
      };
      saveProfileStore(next);
      return next;
    });
    updateMascot('jumping', `Yay! Welcome to Mannify, ${displayName}!`);
    setShowProfileModal(false);
  };

  const handleUpdateActiveProfile = (
    firstName: string,
    displayName: string,
    avatar: AnimalCharacter
  ) => {
    playSound('success');
    setProfileStore((prev) => {
      const nextProfiles = prev.profiles.map((p) =>
        p.id === prev.activeProfileId
          ? { ...p, firstName, displayName, avatar }
          : p
      );
      const next = { ...prev, profiles: nextProfiles };
      saveProfileStore(next);
      return next;
    });
    updateMascot('clapping', `Awesome new look, ${displayName}!`);
  };

  const navItems: { id: AppRoute; label: string }[] = [
    { id: 'home', label: 'Home' },
    { id: 'learn', label: 'Learn' },
    { id: 'games', label: 'Games' },
    { id: 'stories', label: 'Stories' },
    { id: 'rewards', label: 'Rewards' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F4FAFF] text-slate-800">
      <CelebrationBurst visible={celebrationMsg !== null} message={celebrationMsg || undefined} />

      {showWelcome && (
        <WelcomeScene
          activeProfile={activeProfile}
          onEnterApp={() => {
            playSound('click');
            setShowWelcome(false);
          }}
          onOpenProfiles={() => {
            playSound('click');
            setShowProfileModal(true);
          }}
          onSpeakGreeting={speakText}
        />
      )}

      <ProfileModal
        isOpen={showProfileModal}
        profiles={profileStore.profiles}
        activeProfileId={profileStore.activeProfileId}
        onClose={() => setShowProfileModal(false)}
        onSelectProfile={handleSelectProfile}
        onCreateProfile={handleCreateProfile}
        onUpdateActiveProfile={handleUpdateActiveProfile}
      />

      <MobilePreviewOverlay
        isOpen={showMobilePreview}
        onClose={() => setShowMobilePreview(false)}
      />

      {/* Clean Single-Row Top Bar (3 Zones) */}
      <header className="sticky top-0 z-40 border-b border-sky-200/80 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 sm:gap-8 px-4 sm:px-6 py-2.5">
          {/* Zone 1: Brand Wordmark + Mannify Logo */}
          <button
            type="button"
            onClick={() => handleNavigate('home')}
            className="shrink-0 hover:opacity-90 transition-opacity"
            aria-label="Mannify Home"
          >
            <MannifyLogo size="sm" />
          </button>

          {/* Zone 2: Concise Navigation Links (Desktop) */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-6 text-sm font-bold text-slate-600"
          >
            {navItems.map((item) => {
              const active = route === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`py-1.5 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    active
                      ? 'border-sky-600 text-sky-700'
                      : 'border-transparent hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action (Parents) */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => handleNavigate('parents')}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold transition-colors whitespace-nowrap shrink-0 ${
                route === 'parents'
                  ? 'bg-sky-700 text-white'
                  : 'bg-slate-900 text-white hover:bg-slate-800'
              }`}
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Parents</span>
            </button>
          </div>
        </div>

        {/* Mobile Nav Row */}
        <nav
          aria-label="Mobile Navigation"
          className="flex md:hidden items-center justify-around border-t border-sky-100 bg-white px-1.5 sm:px-2 py-1.5"
        >
          {navItems.map((item) => {
            const active = route === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`min-h-[38px] rounded-xl px-2 sm:px-3 py-1 text-xs font-bold whitespace-nowrap shrink-0 ${
                  active ? 'bg-sky-100 text-sky-800' : 'text-slate-600'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content Container */}
      <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Interactive Workspace Bar: Profile Switcher + Stars + Gentle Xylophone Controls */}
        {route !== 'parents' && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-200/80 bg-white/90 px-4 py-2.5 shadow-xs">
            <div className="flex flex-wrap items-center gap-3 text-sm font-bold text-slate-800">
              <button
                type="button"
                onClick={() => {
                  playSound('click');
                  setShowProfileModal(true);
                }}
                className="inline-flex min-h-[38px] items-center gap-2 rounded-xl border border-violet-200 bg-violet-50 px-3 py-1 text-xs sm:text-sm font-bold text-violet-900 hover:bg-violet-100 whitespace-nowrap shrink-0"
                title="Switch or edit explorer profile"
              >
                <AnimalAvatar character={activeProfile.avatar} size={24} />
                <span>{activeProfile.displayName}</span>
              </button>

              <div className="flex items-center gap-1.5">
                <Star className="h-5 w-5 fill-amber-400 text-amber-500" aria-hidden="true" />
                <span className="tabular-nums">{progress.stars} Stars</span>
                <span className="text-slate-300" aria-hidden="true">·</span>
                <span className="text-slate-600 tabular-nums">
                  {progress.completedLessons.length} Lessons
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  soundEngine.unlockFromGesture();
                  updateProgress((p) => ({ ...p, soundEnabled: !p.soundEnabled }));
                }}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold whitespace-nowrap shrink-0 ${
                  progress.soundEnabled
                    ? 'border-sky-200 bg-sky-50 text-sky-800'
                    : 'border-slate-200 bg-slate-50 text-slate-600'
                }`}
                aria-label={progress.soundEnabled ? 'Mute all sounds' : 'Unmute sounds'}
              >
                {progress.soundEnabled ? (
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <VolumeX className="h-4 w-4" aria-hidden="true" />
                )}
                <span>{progress.soundEnabled ? 'Sound On' : 'Muted'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.unlockFromGesture();
                  updateProgress((p) => ({
                    ...p,
                    soundEnabled: true,
                    musicEnabled: !p.musicEnabled,
                  }));
                }}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold whitespace-nowrap shrink-0 ${
                  progress.musicEnabled && progress.soundEnabled
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-slate-200 bg-slate-50 text-slate-600'
                }`}
              >
                <Music className="h-4 w-4" aria-hidden="true" />
                <span>
                  {progress.musicEnabled && progress.soundEnabled ? 'Xylophone On' : 'Xylophone Off'}
                </span>
              </button>

              <label className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-violet-200 bg-violet-50 px-2.5 py-1.5 text-xs font-bold text-violet-900">
                <span>Book Voice</span>
                <select
                  value={progress.storyVoice}
                  onChange={(e) => {
                    const chosen = e.target.value as StoryVoiceId;
                    soundEngine.unlockFromGesture();
                    soundEngine.setStoryVoice(chosen);
                    updateProgress((p) => ({
                      ...p,
                      storyVoice: chosen,
                      soundEnabled: true,
                      voiceEnabled: true,
                    }));
                    const profile = STORY_VOICE_PROFILES.find((v) => v.id === chosen);
                    soundEngine.speakExpressive({
                      text: `Hello, little explorer! <breath> I am ${profile?.label || 'your storyteller'}, and I cannot wait to tell our next story together!`,
                      enabled: true,
                      voiceOverride: chosen,
                    });
                  }}
                  aria-label="Soft reading voice for books"
                  className="bg-transparent font-bold text-violet-950 focus:outline-none cursor-pointer"
                >
                  {STORY_VOICE_PROFILES.map((vp) => (
                    <option key={vp.id} value={vp.id}>
                      {vp.emoji} {vp.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="hidden sm:inline-flex items-center gap-2 text-xs font-bold text-slate-600 pl-1">
                <span>Volume</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={progress.volume}
                  onChange={(e) =>
                    updateProgress((p) => ({ ...p, volume: parseFloat(e.target.value) }))
                  }
                  aria-label="Audio volume"
                  className="w-20 accent-sky-600"
                />
              </label>

              {!isMobilePreview && (
                <button
                  type="button"
                  onClick={() => {
                    playSound('click');
                    setShowMobilePreview(true);
                  }}
                  className="hidden md:inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-800 hover:bg-indigo-100 whitespace-nowrap shrink-0"
                  title="Preview Mannify mobile phone interface"
                >
                  <Smartphone className="h-4 w-4" aria-hidden="true" />
                  <span>Mobile View</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Active Screen */}
        {route === 'home' && (
          <HomeView
            activeProfile={activeProfile}
            progress={progress}
            todaysChallenge={activeChallenge}
            onNavigate={handleNavigate}
            onCompleteChallenge={handleCompleteChallenge}
            onNextChallenge={() => {
              playSound('click');
              setChallengeOffset((c) => c + 1);
            }}
            onSpeakGreeting={(txt) => speakText(txt)}
            onPlaySound={playSound}
            onOpenProfiles={() => {
              playSound('click');
              setShowProfileModal(true);
            }}
            onReplayWelcome={() => {
              playSound('click');
              setShowWelcome(true);
            }}
            mascotMood={mascotMood}
          />
        )}

        {route === 'learn' && (
          <LearnView
            progress={progress}
            onCompleteLesson={handleCompleteLesson}
            onMascotUpdate={updateMascot}
            onSpeakText={speakText}
            onPlaySound={playSound}
            onCelebrate={triggerCelebration}
          />
        )}

        {route === 'games' && (
          <GamesView
            progress={progress}
            onFinishGame={handleFinishGame}
            onMascotUpdate={updateMascot}
            onPlaySound={playSound}
            onCelebrate={triggerCelebration}
          />
        )}

        {route === 'stories' && (
          <StoriesView
            progress={progress}
            onCompleteStory={handleCompleteStory}
            onMascotUpdate={updateMascot}
            onSpeakText={speakText}
            onStopSpeaking={stopSpeaking}
            onSelectStoryVoice={(chosen) => {
              soundEngine.unlockFromGesture();
              soundEngine.setStoryVoice(chosen);
              updateProgress((p) => ({
                ...p,
                storyVoice: chosen,
                soundEnabled: true,
                voiceEnabled: true,
              }));
              const profile = STORY_VOICE_PROFILES.find((v) => v.id === chosen);
              soundEngine.speakExpressive({
                text: `Hello! <breath> I am ${profile?.label || 'your storyteller'}, ready to read every magical tale with feeling!`,
                enabled: true,
                voiceOverride: chosen,
              });
            }}
            onPlaySound={playSound}
            onCelebrate={triggerCelebration}
          />
        )}

        {route === 'rewards' && (
          <RewardsView
            progress={progress}
            onCelebrate={triggerCelebration}
            onPlaySound={playSound}
          />
        )}

        {route === 'parents' && (
          <ParentsView
            progress={progress}
            onUpdateAudio={(patch) => updateProgress((prev) => ({ ...prev, ...patch }))}
            onResetProgress={() => {
              const resetStore = clearProfileProgress(profileStore);
              setProfileStore(resetStore);
              updateMascot('waving', 'Fresh start! Ready for a brand new Mannify adventure!');
            }}
            onGoHome={() => handleNavigate('home')}
          />
        )}

        {/* Talking Mascot Companion Dock */}
        {route !== 'parents' && route !== 'home' && (
          <MascotCompanion
            mood={mascotMood}
            message={mascotMessage}
            onSpeak={() => speakText(mascotMessage)}
            onCheer={handleMascotCheer}
            voiceEnabled={progress.voiceEnabled}
          />
        )}
      </main>

      <footer className="mt-8 border-t border-sky-200/70 bg-white/80 py-6 px-4">
        <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-center justify-between gap-4">
          <MannifyLogo size="sm" showTagline />
          <p className="text-center sm:text-right text-xs font-bold text-slate-500">
            Safe, Ad-Free Children’s Learning Playground · Progress saved locally for {activeProfile.displayName}
          </p>
        </div>
      </footer>
    </div>
  );
}
