import { useEffect, useState, type ChangeEvent } from 'react';
import { ArrowRight, Camera, Check, Plus, Sparkles, Upload, X } from 'lucide-react';
import type { RoutineStep, UserProfile } from '../types';
import { VIBE_WORD_CATALOG, formatUsernameHandle, validatePostMediaFile } from '../utils/careEngine';
import { ResilientImage } from './ResilientImage';
import type { ActiveTab } from './AppShell';

interface ProfileBeautyPanelProps {
  user: UserProfile;
  routineSteps: RoutineStep[];
  onUpdateUserProfile: (next: UserProfile) => void;
  onToggleUserVibe: (vibe: string) => void;
  onNavigate: (tab: ActiveTab) => void;
}

function EditableTagSection({
  title,
  hint,
  items,
  placeholder,
  inputId,
  onAdd,
  onRemove,
}: {
  title: string;
  hint: string;
  items: string[];
  placeholder: string;
  inputId: string;
  onAdd: (val: string) => void;
  onRemove: (val: string) => void;
}) {
  const [draft, setDraft] = useState('');

  const handleAdd = () => {
    const clean = draft.trim();
    if (!clean) return;
    if (!items.some((item) => item.toLowerCase() === clean.toLowerCase())) {
      onAdd(clean);
    }
    setDraft('');
  };

  return (
    <div className="space-y-2 pt-3 border-t border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#D5E1F0] first:border-t-0 first:pt-0">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <label htmlFor={inputId} className="text-xs font-semibold text-[#0B2239] dark:text-white navy:text-[#091D3E]">
          {title}
        </label>
        <span className="text-[11px] text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">{hint}</span>
      </div>

      {items.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {items.map((item) => (
            <span
              key={item}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-[#EDF3FA] dark:bg-[#13263E] navy:bg-[#E7EFF8] text-[#0B2239] dark:text-[#F2F7FC] navy:text-[#091D3E] border border-[#C6D8E8] dark:border-[#244266] navy:border-[#B7C9E0]"
            >
              <span>{item}</span>
              <button
                type="button"
                onClick={() => onRemove(item)}
                aria-label={`Remove ${item} from ${title}`}
                className="text-[#3D5E80] hover:text-[#B91C1C] dark:text-[#9FB8D3] dark:hover:text-[#FCA5A5] navy:text-[#1E3A5F]"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      ) : (
        <p className="text-xs text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">None listed yet.</p>
      )}

      <div className="flex gap-2">
        <input
          id={inputId}
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleAdd();
            }
          }}
          placeholder={placeholder}
          className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
        />
        <button
          type="button"
          onClick={handleAdd}
          className="px-3 py-1.5 rounded-lg bg-[#0F6B46] hover:bg-[#0A4F34] navy:bg-[#0F356B] navy:hover:bg-[#09234A] text-white text-xs font-medium inline-flex items-center gap-1 whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Add</span>
        </button>
      </div>
    </div>
  );
}

export function ProfileBeautyPanel({
  user,
  routineSteps,
  onUpdateUserProfile,
  onToggleUserVibe,
  onNavigate,
}: ProfileBeautyPanelProps) {
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [avatarMessage, setAvatarMessage] = useState<string | null>(null);
  const [usernameDraft, setUsernameDraft] = useState(user.username);

  useEffect(() => {
    setUsernameDraft(user.username);
  }, [user.username]);

  const handleAvatarUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const validation = validatePostMediaFile({ name: file.name, type: file.type, size: file.size }, 0, 'image');
    if (!validation.valid) {
      setAvatarMessage(validation.error);
      return;
    }

    setAvatarUploading(true);
    setAvatarMessage(null);
    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: {
          'Content-Type': file.type || 'image/jpeg',
          'X-File-Name': encodeURIComponent(file.name),
        },
        body: file,
      });
      const data = await res.json();
      if (!res.ok) {
        setAvatarMessage(data.error || 'Could not upload profile photo.');
      } else {
        onUpdateUserProfile({ ...user, avatarUrl: data.url });
        setAvatarMessage('Profile photo updated.');
      }
    } catch {
      const reader = new FileReader();
      reader.onload = () => {
        onUpdateUserProfile({ ...user, avatarUrl: String(reader.result) });
        setAvatarMessage('Profile photo updated locally.');
      };
      reader.readAsDataURL(file);
    } finally {
      setAvatarUploading(false);
    }
  };

  const activeRoutineSummary = {
    morningCount: routineSteps.filter((s) => s.period === 'morning').length,
    eveningCount: routineSteps.filter((s) => s.period === 'evening').length,
    weeklyAndHairCount: routineSteps.filter((s) => s.period === 'weekly' || s.period === 'hair').length,
    topActives: Array.from(new Set(routineSteps.flatMap((s) => s.actives))).slice(0, 6),
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* LEFT 6 COLS: USER PROFILE */}
      <section className="lg:col-span-6 bg-white dark:bg-[#0D1B2E] navy:bg-white border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] rounded-xl p-6 space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-medium">User Profile &amp; Preferences</h2>
            <p className="text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mt-0.5">
              Public identity, contact details, profile photo, and lifestyle preferences.
            </p>
          </div>
          <span className="text-xs font-medium text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B] whitespace-nowrap">
            Synced live
          </span>
        </div>

        {/* Profile Photo Upload */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-xl bg-[#F4F8FB] dark:bg-[#13263E] navy:bg-[#F3F6FA] border border-[#D5E2EE] dark:border-[#244266] navy:border-[#B7C9E0]">
          <div className="w-16 h-16 rounded-full overflow-hidden border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] shrink-0 bg-white">
            <ResilientImage src={user.avatarUrl} alt={`${user.name} profile photo`} className="w-full h-full object-cover" />
          </div>
          <div className="flex-1 min-w-0 space-y-1.5">
            <p className="text-sm font-medium truncate">
              {user.name} <span className="text-xs font-normal text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">{user.username}</span>
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F6B46] hover:bg-[#0A4F34] navy:bg-[#0F356B] navy:hover:bg-[#09234A] text-white text-xs font-medium cursor-pointer whitespace-nowrap">
                {avatarUploading ? <Upload className="w-3.5 h-3.5 animate-pulse" aria-hidden="true" /> : <Camera className="w-3.5 h-3.5" aria-hidden="true" />}
                <span>{avatarUploading ? 'Uploading...' : 'Change Profile Photo'}</span>
                <input type="file" accept="image/*" onChange={handleAvatarUpload} className="sr-only" />
              </label>
              {avatarMessage && (
                <span className="text-xs text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B] flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  {avatarMessage}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
          <div>
            <label htmlFor="prof-name" className="block font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1">
              Full Name
            </label>
            <input
              id="prof-name"
              type="text"
              value={user.name}
              onChange={(e) => onUpdateUserProfile({ ...user, name: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
            />
          </div>

          <div>
            <label htmlFor="prof-username" className="block font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1">
              Username
            </label>
            <input
              id="prof-username"
              type="text"
              value={usernameDraft}
              onChange={(e) => setUsernameDraft(e.target.value)}
              onBlur={() => {
                const formatted = formatUsernameHandle(usernameDraft);
                setUsernameDraft(formatted);
                onUpdateUserProfile({ ...user, username: formatted });
              }}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E] font-mono-num"
            />
          </div>

          <div>
            <label htmlFor="prof-email" className="block font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1">
              Email Address
            </label>
            <input
              id="prof-email"
              type="email"
              value={user.email}
              onChange={(e) => onUpdateUserProfile({ ...user, email: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
            />
          </div>

          <div>
            <label htmlFor="prof-phone" className="block font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1">
              Phone Number
            </label>
            <input
              id="prof-phone"
              type="tel"
              value={user.phone}
              onChange={(e) => onUpdateUserProfile({ ...user, phone: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E] font-mono-num"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="prof-location" className="block font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1">
              Location
            </label>
            <input
              id="prof-location"
              type="text"
              value={user.location}
              onChange={(e) => onUpdateUserProfile({ ...user, location: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="prof-bio" className="block font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1">
              Bio
            </label>
            <textarea
              id="prof-bio"
              rows={2}
              value={user.bio}
              onChange={(e) => onUpdateUserProfile({ ...user, bio: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
            />
          </div>

          <div>
            <label htmlFor="prof-climate" className="block font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1">
              Climate Preference
            </label>
            <select
              id="prof-climate"
              value={user.climate}
              onChange={(e) => onUpdateUserProfile({ ...user, climate: e.target.value as UserProfile['climate'] })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
            >
              <option value="Dry & Cool">Dry &amp; Cool</option>
              <option value="Humid & Warm">Humid &amp; Warm</option>
              <option value="Urban Pollution">Urban Pollution</option>
              <option value="Temperate">Temperate</option>
            </select>
          </div>

          <div>
            <label htmlFor="prof-budget" className="block font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1">
              Formulation Preference
            </label>
            <select
              id="prof-budget"
              value={user.budgetTier}
              onChange={(e) => onUpdateUserProfile({ ...user, budgetTier: e.target.value as UserProfile['budgetTier'] })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
            >
              <option value="Clean & Soft">Clean &amp; Soft</option>
              <option value="Conscious & Sophisticated">Conscious &amp; Sophisticated</option>
            </select>
          </div>
        </div>

        {/* Care Vibe Preferences */}
        <div className="pt-2 border-t border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#D5E1F0] space-y-2">
          <p className="text-xs font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
            Community Care Vibe Preferences
          </p>
          <div className="flex flex-wrap gap-1.5">
            {VIBE_WORD_CATALOG.map((vibe) => {
              const selected = (user.vibeWords || []).includes(vibe);
              return (
                <button
                  key={vibe}
                  type="button"
                  onClick={() => onToggleUserVibe(vibe)}
                  aria-pressed={selected}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                    selected
                      ? 'bg-[#0F6B46] navy:bg-[#0F356B] text-white'
                      : 'border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] hover:bg-[#EDF3FA] dark:hover:bg-[#13263E]'
                  }`}
                >
                  {vibe}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* RIGHT 6 COLS: BEAUTY PROFILE */}
      <section className="lg:col-span-6 bg-white dark:bg-[#0D1B2E] navy:bg-white border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] rounded-xl p-6 space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]" aria-hidden="true" />
            <div>
              <h2 className="text-xl font-medium">Beauty &amp; Care Profile</h2>
              <p className="text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mt-0.5">
                Skin &amp; hair types, allergies (auto-checked against products), goals, and preferred brands.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label htmlFor="bp-skin" className="block text-xs font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1">
              Skin Type
            </label>
            <select
              id="bp-skin"
              value={user.skinType}
              onChange={(e) => onUpdateUserProfile({ ...user, skinType: e.target.value as UserProfile['skinType'] })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
            >
              {(['Dry', 'Combination', 'Oily', 'Normal', 'Sensitive'] as const).map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="bp-hair" className="block text-xs font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1">
              Hair &amp; Scalp Type
            </label>
            <select
              id="bp-hair"
              value={user.hairType}
              onChange={(e) => onUpdateUserProfile({ ...user, hairType: e.target.value as UserProfile['hairType'] })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
            >
              {(['Wavy & Fine', 'Curly & Dry', 'Straight & Oily', 'Coily & Fragile'] as const).map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
        </div>

        <EditableTagSection
          title="Skin & Hair Concerns"
          hint="Shapes coach triage & routine priorities"
          items={user.concerns}
          placeholder="Add concern (e.g., Jawline dryness)"
          inputId="bp-concerns-input"
          onAdd={(val) => onUpdateUserProfile({ ...user, concerns: [...user.concerns, val] })}
          onRemove={(val) =>
            onUpdateUserProfile({ ...user, concerns: user.concerns.filter((c) => c !== val) })
          }
        />

        <EditableTagSection
          title="Sensitivities"
          hint="Actives or textures that sting"
          items={user.sensitivities}
          placeholder="Add sensitivity (e.g., High-% Vitamin C)"
          inputId="bp-sens-input"
          onAdd={(val) => onUpdateUserProfile({ ...user, sensitivities: [...user.sensitivities, val] })}
          onRemove={(val) =>
            onUpdateUserProfile({ ...user, sensitivities: user.sensitivities.filter((c) => c !== val) })
          }
        />

        <EditableTagSection
          title="Allergies (Live INCI Guard)"
          hint="Auto-flagged in Routine & Shop"
          items={user.allergies}
          placeholder="Add allergy (e.g., Fragrance, Centella)"
          inputId="bp-allergy-input"
          onAdd={(val) => onUpdateUserProfile({ ...user, allergies: [...user.allergies, val] })}
          onRemove={(val) =>
            onUpdateUserProfile({ ...user, allergies: user.allergies.filter((c) => c !== val) })
          }
        />

        <EditableTagSection
          title="Care Goals"
          hint="4–12 week milestones"
          items={user.goals}
          placeholder="Add goal (e.g., Even post-blemish marks)"
          inputId="bp-goals-input"
          onAdd={(val) => onUpdateUserProfile({ ...user, goals: [...user.goals, val] })}
          onRemove={(val) => onUpdateUserProfile({ ...user, goals: user.goals.filter((c) => c !== val) })}
        />

        <EditableTagSection
          title="Preferred Brands"
          hint="Prioritized in recommendations"
          items={user.preferredBrands}
          placeholder="Add brand (e.g., Lumina Clinical)"
          inputId="bp-brands-input"
          onAdd={(val) => onUpdateUserProfile({ ...user, preferredBrands: [...user.preferredBrands, val] })}
          onRemove={(val) =>
            onUpdateUserProfile({
              ...user,
              preferredBrands: user.preferredBrands.filter((c) => c !== val),
            })
          }
        />

        {/* Current Routine Summary */}
        <div className="p-4 rounded-xl bg-[#F4F8FB] dark:bg-[#13263E] navy:bg-[#F3F6FA] border border-[#D5E2EE] dark:border-[#244266] navy:border-[#B7C9E0] space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#0B2239] dark:text-white navy:text-[#091D3E]">
              Current Routine Summary
            </p>
            <button
              type="button"
              onClick={() => onNavigate('routine')}
              className="text-xs font-medium text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B] hover:underline inline-flex items-center gap-1 whitespace-nowrap"
            >
              <span>Edit Routine</span>
              <ArrowRight className="w-3 h-3" aria-hidden="true" />
            </button>
          </div>
          <p className="text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] font-mono-num">
            {activeRoutineSummary.morningCount} AM · {activeRoutineSummary.eveningCount} PM ·{' '}
            {activeRoutineSummary.weeklyAndHairCount} Weekly/Hair steps
          </p>
          <p className="text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
            Active focus: {activeRoutineSummary.topActives.join(', ') || 'Hydrating base'}
          </p>
        </div>
      </section>
    </div>
  );
}
