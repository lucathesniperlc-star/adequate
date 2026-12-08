import { useState, type ChangeEvent } from 'react';
import { Camera, Check, Plus, RefreshCw, Smartphone, Sparkles } from 'lucide-react';
import type {
  AccountSettings,
  AuthSession,
  FollowerRequest,
  HealthSafetyProfile,
  HouseholdMember,
  IntakeQuestionnaire,
  InventoryProduct,
  LanguageCode,
  PrivacyConsentSettings,
  ProfileAssessment,
  RoutineStep,
  SymptomDiaryEntry,
  ThemeMode,
  UserProfile,
  WearableSnapshot,
} from '../types';
import { ResilientImage } from './ResilientImage';
import { ProfileBeautyPanel } from './ProfileBeautyPanel';
import { AccountPrivacyReferralPanel } from './AccountPrivacyReferralPanel';
import type { ActiveTab } from './AppShell';

interface IntakeProfileViewProps {
  user: UserProfile;
  authSession: AuthSession;
  intake: IntakeQuestionnaire;
  assessment: ProfileAssessment;
  healthSafety: HealthSafetyProfile;
  privacyConsent: PrivacyConsentSettings;
  accountSettings: AccountSettings;
  followerRequests: FollowerRequest[];
  householdMembers?: HouseholdMember[];
  wearable: WearableSnapshot;
  diaries: SymptomDiaryEntry[];
  inventory: InventoryProduct[];
  routineSteps: RoutineStep[];
  language: LanguageCode;
  themeMode: ThemeMode;
  loyaltyPoints: number;
  referralCode: string;
  referralsInvited: { name: string; email?: string; status: 'Joined' | 'Reward Credited' | 'Pending'; reward: string }[];
  onUpdateIntake: (next: IntakeQuestionnaire) => void;
  onAddDiary: (entry: Omit<SymptomDiaryEntry, 'id'>) => void;
  onAddInventory: (item: Omit<InventoryProduct, 'id'>) => void;
  onToggleWearable: (provider: WearableSnapshot['provider']) => void;
  onUpdateHealthSafety: (next: HealthSafetyProfile) => void;
  onUpdatePrivacyConsent: (next: PrivacyConsentSettings) => void;
  onUpdateAccountSettings: (next: AccountSettings) => void;
  onAddHouseholdMember?: (member: Omit<HouseholdMember, 'id'>) => void;
  onRemoveHouseholdMember?: (memberId: string) => void;
  onUpdateUserProfile: (next: UserProfile) => void;
  onToggleUserVibe: (vibe: string) => void;
  onResolveFollowerRequest: (requestId: string, decision: 'Approved' | 'Declined') => void;
  onToggleLanguage: () => void;
  onSelectThemeMode: (mode: ThemeMode) => void;
  onOpenAuthModal: () => void;
  onInviteReferral: (name: string, email: string) => void;
  onCreditReferral: (name: string) => void;
  onDeleteAccount: () => void;
  onNavigate: (tab: ActiveTab) => void;
  onResetDemo: () => void;
}

type IntakeSection =
  | 'questionnaire'
  | 'diary'
  | 'inventory'
  | 'photo'
  | 'profile'
  | 'privacy'
  | 'account';

export function IntakeProfileView({
  user,
  authSession,
  intake,
  assessment,
  healthSafety,
  privacyConsent,
  accountSettings,
  followerRequests,
  householdMembers = [],
  wearable,
  diaries,
  inventory,
  routineSteps,
  language,
  themeMode,
  loyaltyPoints,
  referralCode,
  referralsInvited,
  onUpdateIntake,
  onAddDiary,
  onAddInventory,
  onToggleWearable,
  onUpdateHealthSafety,
  onUpdatePrivacyConsent,
  onUpdateAccountSettings,
  onAddHouseholdMember,
  onRemoveHouseholdMember,
  onUpdateUserProfile,
  onToggleUserVibe,
  onResolveFollowerRequest,
  onToggleLanguage,
  onSelectThemeMode,
  onOpenAuthModal,
  onInviteReferral,
  onCreditReferral,
  onDeleteAccount,
  onNavigate,
  onResetDemo,
}: IntakeProfileViewProps) {
  const [section, setSection] = useState<IntakeSection>('questionnaire');

  // Diary form state
  const [dryness, setDryness] = useState(2);
  const [redness, setRedness] = useState(2);
  const [itching, setItching] = useState(1);
  const [breakouts, setBreakouts] = useState(1);
  const [scalpItch, setScalpItch] = useState(1);
  const [hairFall, setHairFall] = useState(2);
  const [sleepHours, setSleepHours] = useState(7);
  const [stressLevel, setStressLevel] = useState(3);
  const [humidityPct, setHumidityPct] = useState(44);
  const [newProductUsed, setNewProductUsed] = useState('');
  const [diaryNotes, setDiaryNotes] = useState('');

  // Shelf form state
  const [prodName, setProdName] = useState('');
  const [prodBrand, setProdBrand] = useState('');
  const [prodActives, setProdActives] = useState('');
  const [prodExpiry, setProdExpiry] = useState('2027-09-01');
  const [prodPatchTested, setProdPatchTested] = useState(true);

  // AI Photo Check state
  const [photoPreview, setPhotoPreview] = useState<string>(user.avatarUrl);
  const [photoChecking, setPhotoChecking] = useState(false);
  const [photoResult, setPhotoResult] = useState<{
    lighting?: string;
    sharpness?: string;
    alignment?: string;
    observation?: string;
    error?: string;
  } | null>(null);

  // AI Assessment synthesis state
  const [aiAssessmentText, setAiAssessmentText] = useState<string | null>(null);
  const [aiAssessmentError, setAiAssessmentError] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  const pendingReqCount = followerRequests.filter((r) => r.status === 'Pending').length;

  const handleDiarySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddDiary({
      date: new Date().toISOString().slice(0, 10),
      dryness,
      redness,
      itching,
      breakouts,
      flaking: Math.max(1, dryness - 1),
      oiliness: 1,
      scalpItch,
      hairFall,
      sleepHours,
      stressLevel,
      humidityPct,
      newProductUsed: newProductUsed.trim() || undefined,
      weatherNote: intake.climate,
      notes: diaryNotes.trim() || 'Daily evening check-in logged.',
    });
    setNewProductUsed('');
    setDiaryNotes('');
  };

  const handleAddInventorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodName.trim()) return;
    onAddInventory({
      name: prodName.trim(),
      brand: prodBrand.trim() || 'Personal Shelf',
      category: 'Treatment',
      keyActives: prodActives
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      expiryDate: prodExpiry,
      openedDate: new Date().toISOString().slice(0, 10),
      usageFrequencyPerWeek: 7,
      estimatedDaysTotal: 60,
      daysUsed: 1,
      tolerance: 'Well Tolerated',
      patchTested: prodPatchTested,
      notes: 'Added via Intake Product Inventory.',
    });
    setProdName('');
    setProdBrand('');
    setProdActives('');
  };

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = String(reader.result);
      setPhotoPreview(dataUrl);
      const base64 = dataUrl.split(',')[1];
      setPhotoChecking(true);
      setPhotoResult(null);
      try {
        const res = await fetch('/api/ai/photo-check', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            imageBase64: base64,
            imageMimeType: file.type || 'image/jpeg',
            focusArea: 'cheek barrier & skin texture',
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setPhotoResult({ error: data.error || 'Unable to run AI photo quality check.' });
        } else {
          setPhotoResult(data);
        }
      } catch (err) {
        setPhotoResult({ error: err instanceof Error ? err.message : 'Network error' });
      } finally {
        setPhotoChecking(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleGenerateAiSummary = async () => {
    setAiLoading(true);
    setAiAssessmentError(null);
    try {
      const res = await fetch('/api/ai/assessment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profileSummary: `Segment: ${assessment.segment}, Skin: ${intake.skinType}, Hair: ${intake.hairType}, Concerns: ${intake.primaryConcerns.join(', ')}, Sleep: ${intake.sleepHoursAvg}h, Climate: ${intake.climate}, Readiness: ${assessment.readinessScore}/100`,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAiAssessmentError(data.error || 'Could not reach AI assessment endpoint.');
      } else {
        setAiAssessmentText(data.summary);
      }
    } catch (err) {
      setAiAssessmentError(err instanceof Error ? err.message : 'Network error');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Section Header + Segmented Navigation */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-medium tracking-tight">
              Intake, Profile, Privacy &amp; Account
            </h1>
            <p className="text-sm text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mt-1">
              Manage your care profile, beauty &amp; health preferences, privacy controls, consent, account settings, and referrals.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EDF3FA] dark:bg-[#13263E] navy:bg-[#E7EFF8] rounded-lg w-fit max-w-full">
          {(
            [
              ['questionnaire', 'Questionnaire'],
              ['diary', 'Symptom Diary'],
              ['inventory', 'Product Shelf'],
              ['photo', 'Photo Check'],
              ['profile', 'Profile & Beauty'],
              ['privacy', pendingReqCount > 0 ? `Health, Privacy & Consent (${pendingReqCount})` : 'Health, Privacy & Consent'],
              ['account', 'Account & Referrals'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSection(id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap ${
                section === id
                  ? 'bg-white dark:bg-[#1C3452] navy:bg-white text-[#0B2239] dark:text-white navy:text-[#091D3E] shadow-xs'
                  : 'bg-transparent text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] hover:text-[#0B2239] dark:hover:text-white navy:hover:text-[#091D3E]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Live Profile Engine Banner */}
      <div className="bg-white dark:bg-[#0D1B2E] navy:bg-white border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] rounded-xl p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
            <span className="font-semibold text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]">
              Live Classification: {assessment.segment}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-num">Readiness {assessment.readinessScore}/100</span>
            <span aria-hidden="true">·</span>
            <span>Focus: {assessment.recommendedFocus.join(' / ')}</span>
          </div>
          <p className="text-sm text-[#1E3B58] dark:text-[#C7DCF0] navy:text-[#091D3E]">{assessment.summary}</p>
          {aiAssessmentText && (
            <p className="text-xs text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B] pt-1">{aiAssessmentText}</p>
          )}
          {aiAssessmentError && (
            <p className="text-xs text-[#B91C1C] dark:text-[#FCA5A5] pt-1">{aiAssessmentError}</p>
          )}
        </div>
        <button
          type="button"
          onClick={handleGenerateAiSummary}
          disabled={aiLoading}
          className="px-4 py-2 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] navy:bg-white navy:text-[#091D3E] text-xs font-medium hover:bg-[#EDF3FA] dark:hover:bg-[#172E4A] navy:hover:bg-[#E7EFF8] whitespace-nowrap shrink-0 flex items-center gap-2"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]" aria-hidden="true" />
          <span>{aiLoading ? 'Synthesizing...' : 'Generate AI Strategy'}</span>
        </button>
      </div>

      {/* 1. GUIDED QUESTIONNAIRE */}
      {section === 'questionnaire' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-white dark:bg-[#0D1B2E] navy:bg-white border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] rounded-xl p-6 space-y-6">
            <h2 className="text-xl font-medium">Guided Skin, Hair &amp; Lifestyle Assessment</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="q-skin" className="block text-xs font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1.5">
                  Skin Type
                </label>
                <select
                  id="q-skin"
                  value={intake.skinType}
                  onChange={(e) =>
                    onUpdateIntake({ ...intake, skinType: e.target.value as IntakeQuestionnaire['skinType'] })
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
                >
                  {(['Dry', 'Combination', 'Oily', 'Normal', 'Sensitive'] as const).map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="q-hair" className="block text-xs font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1.5">
                  Hair &amp; Scalp Type
                </label>
                <select
                  id="q-hair"
                  value={intake.hairType}
                  onChange={(e) =>
                    onUpdateIntake({ ...intake, hairType: e.target.value as IntakeQuestionnaire['hairType'] })
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
                >
                  {(['Wavy & Fine', 'Curly & Dry', 'Straight & Oily', 'Coily & Fragile'] as const).map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="q-sensitivity" className="block text-xs font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1.5">
                  Sensitivity Level
                </label>
                <select
                  id="q-sensitivity"
                  value={intake.sensitivityLevel}
                  onChange={(e) =>
                    onUpdateIntake({
                      ...intake,
                      sensitivityLevel: e.target.value as IntakeQuestionnaire['sensitivityLevel'],
                    })
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
                >
                  {(['Low', 'Moderate', 'High'] as const).map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="q-climate" className="block text-xs font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1.5">
                  Local Climate
                </label>
                <select
                  id="q-climate"
                  value={intake.climate}
                  onChange={(e) =>
                    onUpdateIntake({ ...intake, climate: e.target.value as IntakeQuestionnaire['climate'] })
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
                >
                  {(['Dry & Cool', 'Humid & Warm', 'Urban Pollution', 'Temperate'] as const).map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="q-audience" className="block text-xs font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1.5">
                  Who Is This Care Plan For? (Child / Family, Men, Women, or All-Gender)
                </label>
                <select
                  id="q-audience"
                  value={intake.careAudience || user.careAudience || 'All-Gender Adult'}
                  onChange={(e) => {
                    const nextAudience = e.target.value as NonNullable<UserProfile['careAudience']>;
                    onUpdateIntake({ ...intake, careAudience: nextAudience });
                    onUpdateUserProfile({ ...user, careAudience: nextAudience });
                    if (nextAudience === 'Child & Family (Supervised)' && !healthSafety.pediatricGentleMode) {
                      onUpdateHealthSafety({ ...healthSafety, pediatricGentleMode: true });
                    }
                  }}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
                >
                  <option value="All-Gender Adult">All-Gender Adult</option>
                  <option value="Men">Men (Including Shave &amp; Beard Zone Care)</option>
                  <option value="Women">Women</option>
                  <option value="Child & Family (Supervised)">Child &amp; Family (Parent-Supervised Gentle Mode)</option>
                </select>
              </div>
            </div>

            <div className="space-y-2.5 pt-2">
              <p className="text-xs font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">Primary Focus Flags</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="flex items-center gap-2.5 p-3 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-[#F4F8FB] dark:bg-[#13263E] navy:bg-[#F3F6FA] cursor-pointer text-sm">
                  <input
                    type="checkbox"
                    checked={intake.barrierSymptoms}
                    onChange={(e) => onUpdateIntake({ ...intake, barrierSymptoms: e.target.checked })}
                    className="accent-[#0F6B46] navy:accent-[#0F356B]"
                  />
                  <span>Barrier tightness / flaking</span>
                </label>
                <label className="flex items-center gap-2.5 p-3 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-[#F4F8FB] dark:bg-[#13263E] navy:bg-[#F3F6FA] cursor-pointer text-sm">
                  <input
                    type="checkbox"
                    checked={intake.pigmentationConcern}
                    onChange={(e) => onUpdateIntake({ ...intake, pigmentationConcern: e.target.checked })}
                    className="accent-[#0F6B46] navy:accent-[#0F356B]"
                  />
                  <span>Dark spots / uneven tone</span>
                </label>
                <label className="flex items-center gap-2.5 p-3 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-[#F4F8FB] dark:bg-[#13263E] navy:bg-[#F3F6FA] cursor-pointer text-sm">
                  <input
                    type="checkbox"
                    checked={intake.scalpHairConcern}
                    onChange={(e) => onUpdateIntake({ ...intake, scalpHairConcern: e.target.checked })}
                    className="accent-[#0F6B46] navy:accent-[#0F356B]"
                  />
                  <span>Scalp dryness / hair fall</span>
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div>
                <label htmlFor="q-sleep" className="block text-xs font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1">
                  Avg Sleep ({intake.sleepHoursAvg}h)
                </label>
                <input
                  id="q-sleep"
                  type="range"
                  min={4}
                  max={9.5}
                  step={0.5}
                  value={intake.sleepHoursAvg}
                  onChange={(e) => onUpdateIntake({ ...intake, sleepHoursAvg: Number(e.target.value) })}
                  className="w-full accent-[#0F6B46] navy:accent-[#0F356B]"
                />
              </div>
              <div>
                <label htmlFor="q-stress" className="block text-xs font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1">
                  Stress Level ({intake.stressLevel}/5)
                </label>
                <input
                  id="q-stress"
                  type="range"
                  min={1}
                  max={5}
                  step={1}
                  value={intake.stressLevel}
                  onChange={(e) => onUpdateIntake({ ...intake, stressLevel: Number(e.target.value) })}
                  className="w-full accent-[#0F6B46] navy:accent-[#0F356B]"
                />
              </div>
              <div>
                <label htmlFor="q-budget" className="block text-xs font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1">
                  Formulation Budget Tier
                </label>
                <select
                  id="q-budget"
                  value={intake.budgetTier}
                  onChange={(e) =>
                    onUpdateIntake({ ...intake, budgetTier: e.target.value as IntakeQuestionnaire['budgetTier'] })
                  }
                  className="w-full px-3 py-1.5 text-sm rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
                >
                  <option value="Clean & Soft">Clean &amp; Soft</option>
                  <option value="Conscious & Sophisticated">Conscious &amp; Sophisticated</option>
                </select>
              </div>
            </div>
          </div>

          {/* Wearable & Recovery Sync Panel */}
          <div className="lg:col-span-4 bg-white dark:bg-[#0D1B2E] navy:bg-white border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] rounded-xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-medium">Wearable &amp; Recovery Sync</h2>
              <Smartphone className="w-4 h-4 text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#0F356B]" aria-hidden="true" />
            </div>
            <p className="text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
              Optional sleep, HRV, stress, and activity integration helps detect cortisol, dryness, or barrier skin triggers.
            </p>

            <div className="space-y-2">
              {(['Oura Ring', 'Apple Health', 'Google Fit', 'Fitbit'] as const).map((provider) => {
                const active = wearable.provider === provider && wearable.connected;
                return (
                  <button
                    key={provider}
                    type="button"
                    onClick={() => onToggleWearable(provider)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg border text-sm transition-colors ${
                      active
                        ? 'border-[#0F6B46] bg-[#0F6B46]/8 text-[#0F6B46] dark:border-[#7CC6A5] dark:text-[#7CC6A5] navy:border-[#0F356B] navy:bg-[#E5EEF9] navy:text-[#0F356B]'
                        : 'border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] hover:bg-[#EDF3FA] dark:hover:bg-[#172E4A] navy:hover:bg-[#E7EFF8]'
                    }`}
                  >
                    <span className="font-medium">{provider}</span>
                    <span className="text-xs">{active ? 'Synced' : 'Connect'}</span>
                  </button>
                );
              })}
            </div>

            <div className="pt-3 border-t border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#D5E1F0] space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">Last Sleep Duration</span>
                <span className="font-mono-num font-medium">{wearable.sleepHours} hrs</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">Recovery Stress Index</span>
                <span className="font-mono-num font-medium">{wearable.stressScore}/100</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">Heart Rate Variability (HRV)</span>
                <span className="font-mono-num font-medium">
                  {wearable.hrvMs} ms ({wearable.recoveryStatus})
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. SYMPTOM & ENVIRONMENT DIARY */}
      {section === 'diary' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleDiarySubmit}
            className="lg:col-span-5 bg-white dark:bg-[#0D1B2E] navy:bg-white border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] rounded-xl p-6 space-y-4"
          >
            <h2 className="text-xl font-medium">Log Symptom Diary Entry</h2>
            <div className="grid grid-cols-2 gap-3">
              {(
                [
                  ['Dryness', dryness, setDryness],
                  ['Redness', redness, setRedness],
                  ['Itching', itching, setItching],
                  ['Breakouts', breakouts, setBreakouts],
                  ['Scalp Itch', scalpItch, setScalpItch],
                  ['Hair Fall', hairFall, setHairFall],
                ] as const
              ).map(([label, val, setter]) => (
                <div key={label}>
                  <label className="block text-xs font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1">
                    {label}: <span className="font-mono-num">{val}/5</span>
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={5}
                    value={val}
                    onChange={(e) => setter(Number(e.target.value))}
                    className="w-full accent-[#0F6B46] navy:accent-[#0F356B]"
                  />
                </div>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label htmlFor="d-sleep" className="block text-xs font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1">
                  Sleep (h)
                </label>
                <input
                  id="d-sleep"
                  type="number"
                  step={0.5}
                  min={2}
                  max={12}
                  value={sleepHours}
                  onChange={(e) => setSleepHours(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 text-sm rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E] font-mono-num"
                />
              </div>
              <div>
                <label htmlFor="d-stress" className="block text-xs font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1">
                  Stress (1-5)
                </label>
                <input
                  id="d-stress"
                  type="number"
                  min={1}
                  max={5}
                  value={stressLevel}
                  onChange={(e) => setStressLevel(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 text-sm rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E] font-mono-num"
                />
              </div>
              <div>
                <label htmlFor="d-humidity" className="block text-xs font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1">
                  Humidity (%)
                </label>
                <input
                  id="d-humidity"
                  type="number"
                  min={10}
                  max={100}
                  value={humidityPct}
                  onChange={(e) => setHumidityPct(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 text-sm rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E] font-mono-num"
                />
              </div>
            </div>

            <div>
              <label htmlFor="d-newprod" className="block text-xs font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1">
                New Product Introduced Today (optional)
              </label>
              <input
                id="d-newprod"
                type="text"
                value={newProductUsed}
                onChange={(e) => setNewProductUsed(e.target.value)}
                placeholder="e.g., Bakuchiol Emulsion"
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
              />
            </div>

            <div>
              <label htmlFor="d-notes" className="block text-xs font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1">
                Observations
              </label>
              <textarea
                id="d-notes"
                rows={2}
                value={diaryNotes}
                onChange={(e) => setDiaryNotes(e.target.value)}
                placeholder="Warmth, tightness, scalp comfort, or weather changes..."
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-lg bg-[#0F6B46] hover:bg-[#0A4F34] navy:bg-[#0F356B] navy:hover:bg-[#09234A] text-white text-sm font-medium transition-colors"
            >
              Save Diary Entry (+15 Loyalty pts)
            </button>
          </form>

          <div className="lg:col-span-7 bg-white dark:bg-[#0D1B2E] navy:bg-white border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] rounded-xl p-6 space-y-4">
            <h2 className="text-xl font-medium">Symptom History ({diaries.length} logs)</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                    <th className="py-2 pr-3 font-medium">Date</th>
                    <th className="py-2 px-2 font-medium text-right">Dry</th>
                    <th className="py-2 px-2 font-medium text-right">Red</th>
                    <th className="py-2 px-2 font-medium text-right">Breakout</th>
                    <th className="py-2 px-2 font-medium text-right">Hair Fall</th>
                    <th className="py-2 px-2 font-medium text-right">Sleep</th>
                    <th className="py-2 pl-3 font-medium">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDF3FA] dark:divide-[#1C3452] navy:divide-[#D5E1F0]">
                  {diaries.map((d) => (
                    <tr key={d.id} className="hover:bg-[#F4F8FB] dark:hover:bg-[#13263E] navy:hover:bg-[#F3F6FA]">
                      <td className="py-2.5 pr-3 font-mono-num whitespace-nowrap">{d.date}</td>
                      <td className="py-2.5 px-2 font-mono-num text-right">{d.dryness}/5</td>
                      <td className="py-2.5 px-2 font-mono-num text-right">{d.redness}/5</td>
                      <td className="py-2.5 px-2 font-mono-num text-right">{d.breakouts}/5</td>
                      <td className="py-2.5 px-2 font-mono-num text-right">{d.hairFall}/5</td>
                      <td className="py-2.5 px-2 font-mono-num text-right">{d.sleepHours}h</td>
                      <td className="py-2.5 pl-3 text-[#1E3B58] dark:text-[#C7DCF0] navy:text-[#1E3A5F]">
                        {d.notes}
                        {d.newProductUsed ? ` (Tried: ${d.newProductUsed})` : ''}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 3. PRODUCT INVENTORY & PATCH TESTING */}
      {section === 'inventory' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleAddInventorySubmit}
            className="lg:col-span-4 bg-white dark:bg-[#0D1B2E] navy:bg-white border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] rounded-xl p-6 space-y-4"
          >
            <h2 className="text-xl font-medium">Add Current Product</h2>
            <div>
              <label htmlFor="inv-name" className="block text-xs font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1">
                Product Name
              </label>
              <input
                id="inv-name"
                type="text"
                required
                value={prodName}
                onChange={(e) => setProdName(e.target.value)}
                placeholder="e.g., Azelaic 10% Suspension"
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
              />
            </div>
            <div>
              <label htmlFor="inv-brand" className="block text-xs font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1">
                Brand
              </label>
              <input
                id="inv-brand"
                type="text"
                value={prodBrand}
                onChange={(e) => setProdBrand(e.target.value)}
                placeholder="Brand name"
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
              />
            </div>
            <div>
              <label htmlFor="inv-actives" className="block text-xs font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1">
                Key Actives (comma-separated)
              </label>
              <input
                id="inv-actives"
                type="text"
                value={prodActives}
                onChange={(e) => setProdActives(e.target.value)}
                placeholder="Azelaic Acid, Panthenol"
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
              />
            </div>
            <div>
              <label htmlFor="inv-expiry" className="block text-xs font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1">
                Expiry Date
              </label>
              <input
                id="inv-expiry"
                type="date"
                value={prodExpiry}
                onChange={(e) => setProdExpiry(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E] font-mono-num"
              />
            </div>
            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={prodPatchTested}
                onChange={(e) => setProdPatchTested(e.target.checked)}
                className="accent-[#0F6B46] navy:accent-[#0F356B]"
              />
              <span>48-hour inner forearm patch test completed</span>
            </label>
            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-lg bg-[#0F6B46] hover:bg-[#0A4F34] navy:bg-[#0F356B] navy:hover:bg-[#09234A] text-white text-sm font-medium flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Add to Shelf</span>
            </button>
          </form>

          <div className="lg:col-span-8 space-y-4">
            <div className="bg-white dark:bg-[#0D1B2E] navy:bg-white border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] rounded-xl p-6 space-y-4">
              <h2 className="text-xl font-medium">Active Shelf &amp; Patch-Test Status</h2>
              <div className="divide-y divide-[#EDF3FA] dark:divide-[#1C3452] navy:divide-[#D5E1F0]">
                {inventory.map((item) => (
                  <div key={item.id} className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium">
                        {item.name} · <span className="text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] font-normal">{item.brand}</span>
                      </p>
                      <p className="text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mt-0.5">
                        Actives: {item.keyActives.join(', ') || 'Hydrating base'} · Exp{' '}
                        <span className="font-mono-num">{item.expiryDate}</span> · {item.tolerance}
                      </p>
                    </div>
                    <span className="text-xs font-medium text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B] whitespace-nowrap">
                      {item.patchTested ? 'Patch Tested' : 'Patch Test Needed'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white dark:bg-[#0D1B2E] navy:bg-white border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] rounded-xl p-6 space-y-2">
              <h3 className="text-base font-medium">48-Hour Patch-Test Protocol</h3>
              <p className="text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] leading-relaxed">
                Apply a rice-grain amount behind the ear or inner forearm for 2 consecutive evenings before full facial application. If itching, hives, or persistent stinging occurs, mark tolerance as Irritating and flag in Safety Settings.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 4. PHOTO CAPTURE & AI QUALITY CHECK */}
      {section === 'photo' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 bg-white dark:bg-[#0D1B2E] navy:bg-white border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] rounded-xl p-6 space-y-4">
            <h2 className="text-xl font-medium">Guided Photo Capture &amp; Quality Check</h2>
            <p className="text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
              Face a soft north-facing window, tie hair back from hairline, and keep chin level. AI verifies lighting, sharpness, and angle alignment before saving.
            </p>
            <div className="aspect-square max-w-sm rounded-xl overflow-hidden border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0]">
              <ResilientImage src={photoPreview} alt="Skin check-in preview" className="w-full h-full object-cover" />
            </div>
            <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0F6B46] hover:bg-[#0A4F34] navy:bg-[#0F356B] navy:hover:bg-[#09234A] text-white text-sm font-medium cursor-pointer">
              <Camera className="w-4 h-4" />
              <span>{photoChecking ? 'Analyzing Photo Quality...' : 'Upload Check-In Photo'}</span>
              <input type="file" accept="image/*" onChange={handlePhotoUpload} className="sr-only" />
            </label>
          </div>

          <div className="lg:col-span-6 bg-white dark:bg-[#0D1B2E] navy:bg-white border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] rounded-xl p-6 space-y-4">
            <h2 className="text-xl font-medium">Quality &amp; Surface Assessment</h2>
            {photoChecking ? (
              <div className="flex items-center gap-2 text-sm text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Evaluating blur, exposure, alignment, and surface hydration...</span>
              </div>
            ) : photoResult?.error ? (
              <div className="p-4 rounded-lg border border-[#B91C1C]/30 bg-[#B91C1C]/5 text-xs text-[#B91C1C] dark:text-[#FCA5A5]">
                {photoResult.error}
              </div>
            ) : photoResult ? (
              <div className="space-y-3 text-sm">
                <div className="grid grid-cols-3 gap-3">
                  <div className="p-3 rounded-lg border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] navy:bg-[#F3F6FA]">
                    <p className="text-xs text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">Lighting</p>
                    <p className="font-medium mt-0.5">{photoResult.lighting || 'Optimal'}</p>
                  </div>
                  <div className="p-3 rounded-lg border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] navy:bg-[#F3F6FA]">
                    <p className="text-xs text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">Sharpness</p>
                    <p className="font-medium mt-0.5">{photoResult.sharpness || 'Sharp'}</p>
                  </div>
                  <div className="p-3 rounded-lg border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] navy:bg-[#F3F6FA]">
                    <p className="text-xs text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">Alignment</p>
                    <p className="font-medium mt-0.5">{photoResult.alignment || 'Centered'}</p>
                  </div>
                </div>
                <p className="text-sm text-[#1E3B58] dark:text-[#C7DCF0] navy:text-[#091D3E]">{photoResult.observation}</p>
              </div>
            ) : (
              <div className="space-y-2 text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                <p>Latest baseline photo passed automated checks:</p>
                <ul className="space-y-1.5 pt-1">
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]" /> Natural daylight exposure balanced
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]" /> Sharp malar &amp; jawline focus
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]" /> Zero duplicate hash match
                  </li>
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 5. USER PROFILE & BEAUTY PROFILE */}
      {section === 'profile' && (
        <ProfileBeautyPanel
          user={user}
          routineSteps={routineSteps}
          onUpdateUserProfile={onUpdateUserProfile}
          onToggleUserVibe={onToggleUserVibe}
          onNavigate={onNavigate}
        />
      )}

      {/* 6. HEALTH & SAFETY, PRIVACY SETTINGS, FOLLOWER REQUESTS & CONSENT MANAGEMENT */}
      {section === 'privacy' && (
        <AccountPrivacyReferralPanel
          sectionMode="health_privacy"
          user={user}
          authSession={authSession}
          healthSafety={healthSafety}
          privacyConsent={privacyConsent}
          accountSettings={accountSettings}
          followerRequests={followerRequests}
          householdMembers={householdMembers}
          language={language}
          themeMode={themeMode}
          referralCode={referralCode}
          referralsInvited={referralsInvited}
          loyaltyPoints={loyaltyPoints}
          onUpdateHealthSafety={onUpdateHealthSafety}
          onUpdatePrivacyConsent={onUpdatePrivacyConsent}
          onUpdateAccountSettings={onUpdateAccountSettings}
          onAddHouseholdMember={onAddHouseholdMember}
          onRemoveHouseholdMember={onRemoveHouseholdMember}
          onResolveFollowerRequest={onResolveFollowerRequest}
          onToggleLanguage={onToggleLanguage}
          onSelectThemeMode={onSelectThemeMode}
          onOpenAuthModal={onOpenAuthModal}
          onInviteReferral={onInviteReferral}
          onCreditReferral={onCreditReferral}
          onDeleteAccount={onDeleteAccount}
          onResetDemo={onResetDemo}
        />
      )}

      {/* 7. ACCOUNT SETTINGS & REFERRAL PROFILE */}
      {section === 'account' && (
        <AccountPrivacyReferralPanel
          sectionMode="account_referrals"
          user={user}
          authSession={authSession}
          healthSafety={healthSafety}
          privacyConsent={privacyConsent}
          accountSettings={accountSettings}
          followerRequests={followerRequests}
          householdMembers={householdMembers}
          language={language}
          themeMode={themeMode}
          referralCode={referralCode}
          referralsInvited={referralsInvited}
          loyaltyPoints={loyaltyPoints}
          onUpdateHealthSafety={onUpdateHealthSafety}
          onUpdatePrivacyConsent={onUpdatePrivacyConsent}
          onUpdateAccountSettings={onUpdateAccountSettings}
          onAddHouseholdMember={onAddHouseholdMember}
          onRemoveHouseholdMember={onRemoveHouseholdMember}
          onResolveFollowerRequest={onResolveFollowerRequest}
          onToggleLanguage={onToggleLanguage}
          onSelectThemeMode={onSelectThemeMode}
          onOpenAuthModal={onOpenAuthModal}
          onInviteReferral={onInviteReferral}
          onCreditReferral={onCreditReferral}
          onDeleteAccount={onDeleteAccount}
          onResetDemo={onResetDemo}
        />
      )}
    </div>
  );
}
