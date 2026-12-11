import React, { useState } from 'react';
import { Check, Plus, RefreshCw, Sparkles, UserPlus, X } from 'lucide-react';
import { AnimalCharacter, ViewerProfile } from '../types/manners';
import { suggestDisplayNickname } from '../utils/storage';
import { AnimalAvatar } from './CartoonArt';
import { MannifyLogo } from './MannifyLogo';

interface ProfileModalProps {
  isOpen: boolean;
  profiles: ViewerProfile[];
  activeProfileId: string;
  onClose: () => void;
  onSelectProfile: (profileId: string) => void;
  onCreateProfile: (firstName: string, displayName: string, avatar: AnimalCharacter) => void;
  onUpdateActiveProfile: (firstName: string, displayName: string, avatar: AnimalCharacter) => void;
}

const AVATAR_OPTIONS: { id: AnimalCharacter; label: string }[] = [
  { id: 'panda', label: 'Panda' },
  { id: 'bunny', label: 'Bunny' },
  { id: 'bear', label: 'Bear' },
  { id: 'elephant', label: 'Elephant' },
  { id: 'lion', label: 'Lion' },
  { id: 'fox', label: 'Fox' },
  { id: 'owl', label: 'Owl' },
  { id: 'monkey', label: 'Monkey' },
];

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  profiles,
  activeProfileId,
  onClose,
  onSelectProfile,
  onCreateProfile,
  onUpdateActiveProfile,
}) => {
  const activeProfile = profiles.find((p) => p.id === activeProfileId) || profiles[0];

  const [mode, setMode] = useState<'list' | 'create' | 'edit'>('list');
  const [firstName, setFirstName] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [suggestionSeed, setSuggestionSeed] = useState(0);
  const [hasManualDisplayEdit, setHasManualDisplayEdit] = useState(false);
  const [selectedAvatar, setSelectedAvatar] = useState<AnimalCharacter>('panda');
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const openCreateForm = () => {
    setMode('create');
    setFirstName('');
    setDisplayName('Sunny Explorer');
    setSuggestionSeed(0);
    setHasManualDisplayEdit(false);
    setSelectedAvatar('bunny');
    setErrorMsg('');
  };

  const openEditForm = () => {
    setMode('edit');
    setFirstName(activeProfile.firstName);
    setDisplayName(activeProfile.displayName);
    setSuggestionSeed(0);
    setHasManualDisplayEdit(true);
    setSelectedAvatar(activeProfile.avatar);
    setErrorMsg('');
  };

  const handleFirstNameChange = (value: string) => {
    setFirstName(value);
    setErrorMsg('');
    if (!hasManualDisplayEdit) {
      setDisplayName(suggestDisplayNickname(value, suggestionSeed));
    }
  };

  const handleShuffleSuggestion = () => {
    const nextSeed = suggestionSeed + 1;
    setSuggestionSeed(nextSeed);
    setHasManualDisplayEdit(false);
    setDisplayName(suggestDisplayNickname(firstName, nextSeed));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanFirst = firstName.trim().slice(0, 20) || 'Little Hero';
    const cleanDisplay =
      displayName.trim().slice(0, 28) || suggestDisplayNickname(cleanFirst, suggestionSeed);

    if (!cleanDisplay) {
      setErrorMsg('Please enter a friendly nickname to continue.');
      return;
    }

    if (mode === 'create') {
      onCreateProfile(cleanFirst, cleanDisplay, selectedAvatar);
    } else {
      onUpdateActiveProfile(cleanFirst, cleanDisplay, selectedAvatar);
    }
    setMode('list');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Viewer Profiles"
    >
      <div className="w-full max-w-xl rounded-[2rem] border border-sky-200 bg-white p-6 sm:p-7 shadow-xl space-y-6 my-auto">
        <div className="flex items-center justify-between gap-4">
          <MannifyLogo size="sm" showTagline />
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
            aria-label="Close profiles window"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {mode === 'list' ? (
          <div className="space-y-5">
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-900">
                Who Is Exploring Today?
              </h2>
              <p className="text-sm font-semibold text-slate-600">
                Each explorer gets their own star counter, badges, and saved progress right on this device.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {profiles.map((prof) => {
                const isActive = prof.id === activeProfileId;
                return (
                  <button
                    key={prof.id}
                    type="button"
                    onClick={() => {
                      onSelectProfile(prof.id);
                      onClose();
                    }}
                    className={`flex items-center gap-3 rounded-2xl border-2 p-3.5 text-left transition-all ${
                      isActive
                        ? 'border-sky-500 bg-sky-50 ring-2 ring-sky-200'
                        : 'border-slate-200 bg-white hover:border-sky-300 hover:bg-sky-50/40'
                    }`}
                  >
                    <AnimalAvatar character={prof.avatar} size={56} />
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-lg font-bold text-slate-900 truncate">
                        {prof.displayName}
                      </p>
                      <p className="text-xs font-bold text-slate-500 tabular-nums">
                        {prof.progress.stars} Stars · {prof.progress.completedLessons.length} Lessons
                      </p>
                    </div>
                    {isActive && (
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sky-600 text-white">
                        <Check className="h-4 w-4" aria-hidden="true" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={openCreateForm}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-sky-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-sky-700"
              >
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                <span>Add New Explorer</span>
              </button>

              <button
                type="button"
                onClick={openEditForm}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-100"
              >
                <Sparkles className="h-4 w-4 text-amber-500" aria-hidden="true" />
                <span>Edit Current Nickname</span>
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold text-slate-900">
                {mode === 'create' ? 'Create Explorer Profile' : 'Edit Explorer Profile'}
              </h2>
              <button
                type="button"
                onClick={() => setMode('list')}
                className="text-sm font-bold text-sky-700 hover:underline"
              >
                Back to Profiles
              </button>
            </div>

            <p className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-bold text-emerald-900">
              Child-Safe Privacy: Just enter a first name or playful nickname—no email, age, or personal info needed!
            </p>

            <div className="space-y-4">
              <label className="block space-y-1.5">
                <span className="text-sm font-bold text-slate-800">
                  First Name or Nickname (optional)
                </span>
                <input
                  type="text"
                  maxLength={20}
                  value={firstName}
                  onChange={(e) => handleFirstNameChange(e.target.value)}
                  placeholder="For example: Sara"
                  className="w-full min-h-[46px] rounded-2xl border border-slate-300 px-4 py-2 text-base font-bold text-slate-900 focus:border-sky-500"
                />
              </label>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="display-nickname-input" className="text-sm font-bold text-slate-800">
                    Display Nickname
                  </label>
                  <button
                    type="button"
                    onClick={handleShuffleSuggestion}
                    className="inline-flex items-center gap-1 text-xs font-bold text-sky-700 hover:underline"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Try Fun Suggestion</span>
                  </button>
                </div>
                <input
                  id="display-nickname-input"
                  type="text"
                  maxLength={28}
                  value={displayName}
                  onChange={(e) => {
                    setHasManualDisplayEdit(true);
                    setDisplayName(e.target.value);
                  }}
                  placeholder="e.g. Savvy Sara"
                  className="w-full min-h-[46px] rounded-2xl border border-slate-300 px-4 py-2 text-base font-bold text-slate-900 focus:border-sky-500"
                />
                <p className="text-xs font-semibold text-slate-500">
                  Above is an optional fun nickname suggestion (like “Savvy Sara”). You can edit it or type any nickname you like!
                </p>
              </div>

              <div className="space-y-2">
                <span className="block text-sm font-bold text-slate-800">
                  Choose Your Animal Pal
                </span>
                <div className="grid grid-cols-4 gap-2.5">
                  {AVATAR_OPTIONS.map((av) => {
                    const active = selectedAvatar === av.id;
                    return (
                      <button
                        key={av.id}
                        type="button"
                        onClick={() => setSelectedAvatar(av.id)}
                        className={`flex flex-col items-center gap-1 rounded-2xl border-2 p-2 transition-all ${
                          active
                            ? 'border-sky-500 bg-sky-50'
                            : 'border-slate-200 bg-white hover:border-sky-200'
                        }`}
                      >
                        <AnimalAvatar character={av.id} size={46} />
                        <span className="text-xs font-bold text-slate-700">{av.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {errorMsg && (
              <p className="text-sm font-bold text-rose-600" role="alert">
                {errorMsg}
              </p>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setMode('list')}
                className="min-h-[44px] rounded-2xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-emerald-600 px-6 py-2 text-sm font-bold text-white hover:bg-emerald-700"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{mode === 'create' ? 'Start Exploring!' : 'Save Changes'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
