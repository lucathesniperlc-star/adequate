import { useState } from 'react';
import {
  Bell,
  Check,
  Copy,
  Download,
  Gift,
  Lock,
  Plus,
  Send,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import type {
  AccountSettings,
  AuthSession,
  FollowerRequest,
  HealthSafetyProfile,
  HouseholdMember,
  LanguageCode,
  PregnancyStatus,
  PrivacyConsentSettings,
  ThemeMode,
  UserProfile,
  WorkspaceTenantType,
} from '../types';
import { applyPregnancySafetyPolicy } from '../utils/careEngine';

interface AccountPrivacyReferralPanelProps {
  sectionMode: 'health_privacy' | 'account_referrals';
  user: UserProfile;
  authSession: AuthSession;
  healthSafety: HealthSafetyProfile;
  privacyConsent: PrivacyConsentSettings;
  accountSettings: AccountSettings;
  followerRequests: FollowerRequest[];
  householdMembers?: HouseholdMember[];
  language: LanguageCode;
  themeMode: ThemeMode;
  referralCode: string;
  referralsInvited: { name: string; email?: string; status: 'Joined' | 'Reward Credited' | 'Pending'; reward: string }[];
  loyaltyPoints: number;
  onUpdateHealthSafety: (next: HealthSafetyProfile) => void;
  onUpdatePrivacyConsent: (next: PrivacyConsentSettings) => void;
  onUpdateAccountSettings: (next: AccountSettings) => void;
  onAddHouseholdMember?: (member: Omit<HouseholdMember, 'id'>) => void;
  onRemoveHouseholdMember?: (memberId: string) => void;
  onResolveFollowerRequest: (requestId: string, decision: 'Approved' | 'Declined') => void;
  onToggleLanguage: () => void;
  onSelectThemeMode: (mode: ThemeMode) => void;
  onOpenAuthModal: () => void;
  onInviteReferral: (name: string, email: string) => void;
  onCreditReferral: (name: string) => void;
  onDeleteAccount: () => void;
  onResetDemo: () => void;
}

function ListChipEditor({
  label,
  items,
  placeholder,
  inputId,
  onAdd,
  onRemove,
}: {
  label: string;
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
    if (!items.some((x) => x.toLowerCase() === clean.toLowerCase())) {
      onAdd(clean);
    }
    setDraft('');
  };

  return (
    <div className="space-y-2">
      <label htmlFor={inputId} className="block text-xs font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
        {label}
      </label>
      <div className="flex flex-wrap gap-1.5">
        {items.length === 0 ? (
          <span className="text-xs text-[#52708F] dark:text-[#9FB8D3]">None listed</span>
        ) : (
          items.map((item) => (
            <span
              key={item}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-[#EDF3FA] dark:bg-[#13263E] navy:bg-[#E7EFF8] border border-[#C6D8E8] dark:border-[#244266] navy:border-[#B7C9E0]"
            >
              <span>{item}</span>
              <button
                type="button"
                onClick={() => onRemove(item)}
                aria-label={`Remove ${item}`}
                className="text-[#3D5E80] hover:text-[#B91C1C] dark:text-[#9FB8D3] dark:hover:text-[#FCA5A5]"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))
        )}
      </div>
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
          className="px-3 py-1.5 rounded-lg bg-[#0F6B46] hover:bg-[#0A4F34] navy:bg-[#0F356B] navy:hover:bg-[#09234A] text-white text-xs font-medium inline-flex items-center gap-1 whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Add</span>
        </button>
      </div>
    </div>
  );
}

export function AccountPrivacyReferralPanel({
  sectionMode,
  user,
  authSession,
  healthSafety,
  privacyConsent,
  accountSettings,
  followerRequests,
  householdMembers = [],
  language,
  themeMode,
  referralCode,
  referralsInvited,
  loyaltyPoints,
  onUpdateHealthSafety,
  onUpdatePrivacyConsent,
  onUpdateAccountSettings,
  onAddHouseholdMember,
  onRemoveHouseholdMember,
  onResolveFollowerRequest,
  onToggleLanguage,
  onSelectThemeMode,
  onOpenAuthModal,
  onInviteReferral,
  onCreditReferral,
  onDeleteAccount,
  onResetDemo,
}: AccountPrivacyReferralPanelProps) {
  const [copiedCode, setCopiedCode] = useState(false);
  const [friendName, setFriendName] = useState('');
  const [friendEmail, setFriendEmail] = useState('');
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [receiptDownloaded, setReceiptDownloaded] = useState(false);
  const [deleteStep, setDeleteStep] = useState<'idle' | 'confirm' | 'deleted'>('idle');
  const [deleteReason, setDeleteReason] = useState('');
  const [hhName, setHhName] = useState('');
  const [hhRelation, setHhRelation] = useState<HouseholdMember['relation']>('Child');

  const pendingRequests = followerRequests.filter((r) => r.status === 'Pending');

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard?.writeText(referralCode);
    } catch {
      // Clipboard may be restricted in headless mode
    }
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setInviteError(null);
    if (!friendName.trim()) {
      setInviteError("Enter your friend's name.");
      return;
    }
    if (!friendEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(friendEmail.trim())) {
      setInviteError('Enter a valid email address.');
      return;
    }
    if (
      referralsInvited.some(
        (r) =>
          (r.email && r.email.toLowerCase() === friendEmail.trim().toLowerCase()) ||
          r.name.toLowerCase() === friendName.trim().toLowerCase()
      )
    ) {
      setInviteError('This friend has already been invited.');
      return;
    }
    onInviteReferral(friendName.trim(), friendEmail.trim());
    setFriendName('');
    setFriendEmail('');
  };

  const handleDownloadConsentReceipt = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      member: { name: user.name, username: user.username, email: user.email },
      privacyConsent,
      healthSafety,
    };
    try {
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `solaia-consent-privacy-${user.username.replace('@', '')}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      // Safe fallback
    }
    setReceiptDownloaded(true);
    setTimeout(() => setReceiptDownloaded(false), 2500);
  };

  if (sectionMode === 'health_privacy') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT 6 COLS: HEALTH & SAFETY PROFILE */}
        <section className="lg:col-span-6 bg-white dark:bg-[#0D1B2E] navy:bg-white border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] rounded-xl p-6 space-y-5">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]" aria-hidden="true" />
            <div>
              <h2 className="text-xl font-medium">Health &amp; Safety Profile</h2>
              <p className="text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                Pregnancy status, medical context, medications, known irritants, and clinician preferences.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="hs-pregnancy" className="block text-xs font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1">
                Pregnancy / Nursing Status
              </label>
              <select
                id="hs-pregnancy"
                value={healthSafety.pregnancyStatus || 'Not applicable'}
                onChange={(e) =>
                  onUpdateHealthSafety(applyPregnancySafetyPolicy(healthSafety, e.target.value as PregnancyStatus))
                }
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
              >
                <option value="Not applicable">Not applicable</option>
                <option value="Pregnant">Pregnant (Flags Retinoids)</option>
                <option value="Nursing">Nursing (Flags Retinoids)</option>
                <option value="Planning">Planning</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </div>

            <label className="flex items-center justify-between gap-3 p-3 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-[#F4F8FB] dark:bg-[#13263E] navy:bg-[#F3F6FA] cursor-pointer">
              <div>
                <p className="text-xs font-semibold">Strict Retinoid Precaution</p>
                <p className="text-[11px] text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">Flag retinoids in routines &amp; shop</p>
              </div>
              <input
                type="checkbox"
                checked={healthSafety.retinoidCaution}
                onChange={(e) => onUpdateHealthSafety({ ...healthSafety, retinoidCaution: e.target.checked })}
                className="w-4 h-4 accent-[#0F6B46] navy:accent-[#0F356B]"
              />
            </label>
          </div>

          <label className="flex items-center justify-between gap-4 p-3 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-[#F4F8FB] dark:bg-[#13263E] navy:bg-[#F3F6FA] cursor-pointer">
            <div>
              <p className="text-sm font-medium">Child &amp; Pediatric Gentle Mode</p>
              <p className="text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                Parent-supervised safety guard for children &amp; young teens — flags acids, retinoids, and harsh actives.
              </p>
            </div>
            <input
              type="checkbox"
              checked={Boolean(healthSafety.pediatricGentleMode)}
              onChange={(e) => onUpdateHealthSafety({ ...healthSafety, pediatricGentleMode: e.target.checked })}
              className="w-4 h-4 accent-[#0F6B46] navy:accent-[#0F356B]"
            />
          </label>

          <ListChipEditor
            label="Medical Conditions"
            items={healthSafety.medicalConditions}
            placeholder="Add condition (e.g., Rosacea, Atopic dermatitis)"
            inputId="hs-conditions-input"
            onAdd={(val) =>
              onUpdateHealthSafety({ ...healthSafety, medicalConditions: [...healthSafety.medicalConditions, val] })
            }
            onRemove={(val) =>
              onUpdateHealthSafety({
                ...healthSafety,
                medicalConditions: healthSafety.medicalConditions.filter((c) => c !== val),
              })
            }
          />

          <ListChipEditor
            label="Current Medications (Topical or Oral)"
            items={healthSafety.medications}
            placeholder="Add medication (e.g., Azelaic Rx 15%)"
            inputId="hs-meds-input"
            onAdd={(val) =>
              onUpdateHealthSafety({ ...healthSafety, medications: [...healthSafety.medications, val] })
            }
            onRemove={(val) =>
              onUpdateHealthSafety({
                ...healthSafety,
                medications: healthSafety.medications.filter((m) => m !== val),
              })
            }
          />

          <ListChipEditor
            label="Known Irritants"
            items={healthSafety.knownIrritants}
            placeholder="Add irritant (e.g., Glycolic, Essential Oils)"
            inputId="hs-irritants-input"
            onAdd={(val) =>
              onUpdateHealthSafety({ ...healthSafety, knownIrritants: [...healthSafety.knownIrritants, val] })
            }
            onRemove={(val) =>
              onUpdateHealthSafety({
                ...healthSafety,
                knownIrritants: healthSafety.knownIrritants.filter((i) => i !== val),
              })
            }
          />

          <div className="pt-2 border-t border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#D5E1F0] space-y-2 text-xs">
            <label className="flex items-center justify-between py-1 cursor-pointer">
              <span>Prefer clinician referral if severe flares occur</span>
              <input
                type="checkbox"
                checked={healthSafety.clinicianReferralPreferred}
                onChange={(e) =>
                  onUpdateHealthSafety({ ...healthSafety, clinicianReferralPreferred: e.target.checked })
                }
                className="w-4 h-4 accent-[#0F6B46] navy:accent-[#0F356B]"
              />
            </label>
            <label className="flex items-center justify-between py-1 cursor-pointer">
              <span>Allow emergency safety follow-up notice</span>
              <input
                type="checkbox"
                checked={healthSafety.emergencyContactConsent}
                onChange={(e) =>
                  onUpdateHealthSafety({ ...healthSafety, emergencyContactConsent: e.target.checked })
                }
                className="w-4 h-4 accent-[#0F6B46] navy:accent-[#0F356B]"
              />
            </label>
          </div>
        </section>

        {/* RIGHT 6 COLS: PRIVACY SETTINGS + FOLLOWER REQUESTS + CONSENT MANAGEMENT */}
        <div className="lg:col-span-6 space-y-6">
          <section className="bg-white dark:bg-[#0D1B2E] navy:bg-white border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]" aria-hidden="true" />
              <h2 className="text-xl font-medium">Privacy Settings &amp; Follower Requests</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="priv-profile" className="block text-xs font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1">
                  Profile Visibility
                </label>
                <select
                  id="priv-profile"
                  value={privacyConsent.profileVisibility}
                  onChange={(e) =>
                    onUpdatePrivacyConsent({
                      ...privacyConsent,
                      profileVisibility: e.target.value as PrivacyConsentSettings['profileVisibility'],
                    })
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
                >
                  <option value="Public">Public</option>
                  <option value="Followers">Followers Only</option>
                  <option value="Private">Private</option>
                </select>
              </div>

              <div>
                <label htmlFor="priv-post" className="block text-xs font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1">
                  Post Visibility
                </label>
                <select
                  id="priv-post"
                  value={privacyConsent.postVisibility}
                  onChange={(e) =>
                    onUpdatePrivacyConsent({
                      ...privacyConsent,
                      postVisibility: e.target.value as PrivacyConsentSettings['postVisibility'],
                    })
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
                >
                  <option value="Public">Public</option>
                  <option value="Followers">Followers Only</option>
                  <option value="Private">Private Drafts</option>
                </select>
              </div>

              <div>
                <label htmlFor="priv-photo" className="block text-xs font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1">
                  Photo Visibility
                </label>
                <select
                  id="priv-photo"
                  value={privacyConsent.photoVisibility}
                  onChange={(e) =>
                    onUpdatePrivacyConsent({
                      ...privacyConsent,
                      photoVisibility: e.target.value as PrivacyConsentSettings['photoVisibility'],
                    })
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
                >
                  <option value="Private">Private (Only Me)</option>
                  <option value="Coach-Only">Coach-Only</option>
                  <option value="Selected Friends">Selected Friends</option>
                  <option value="Community">Community</option>
                </select>
              </div>

              <div>
                <label htmlFor="priv-dm" className="block text-xs font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1">
                  Direct Messages
                </label>
                <select
                  id="priv-dm"
                  value={privacyConsent.allowDirectMessages}
                  onChange={(e) =>
                    onUpdatePrivacyConsent({
                      ...privacyConsent,
                      allowDirectMessages: e.target.value as PrivacyConsentSettings['allowDirectMessages'],
                    })
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
                >
                  <option value="Everyone">Everyone</option>
                  <option value="Followers">Followers Only</option>
                  <option value="Coaches Only">Coaches Only</option>
                </select>
              </div>
            </div>

            <label className="flex items-center justify-between gap-4 p-3 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-[#F4F8FB] dark:bg-[#13263E] navy:bg-[#F3F6FA] cursor-pointer">
              <div>
                <p className="text-xs font-semibold">Require Follower Approval</p>
                <p className="text-[11px] text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                  Review follower requests before granting access to follower-only posts.
                </p>
              </div>
              <input
                type="checkbox"
                checked={privacyConsent.requireFollowerApproval}
                onChange={(e) =>
                  onUpdatePrivacyConsent({ ...privacyConsent, requireFollowerApproval: e.target.checked })
                }
                className="w-4 h-4 accent-[#0F6B46] navy:accent-[#0F356B]"
              />
            </label>

            <div className="p-3 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-[#F4F8FB] dark:bg-[#13263E] navy:bg-[#F3F6FA] space-y-2.5">
              <label className="flex items-center justify-between gap-4 cursor-pointer">
                <div>
                  <p className="text-xs font-semibold">Discreet Privacy Mode (Neutral App Label)</p>
                  <p className="text-[11px] text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                    Replaces sidebar branding &amp; hides sensitive preview counts on lock screens.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={Boolean(accountSettings.discreetMode)}
                  onChange={(e) =>
                    onUpdateAccountSettings({ ...accountSettings, discreetMode: e.target.checked })
                  }
                  className="w-4 h-4 accent-[#0F6B46] navy:accent-[#0F356B]"
                />
              </label>
              {accountSettings.discreetMode && (
                <input
                  type="text"
                  value={accountSettings.discreetAppName || 'Daily Journal'}
                  onChange={(e) =>
                    onUpdateAccountSettings({ ...accountSettings, discreetAppName: e.target.value })
                  }
                  aria-label="Discreet App Title"
                  placeholder="Custom discreet label (e.g., Daily Journal)"
                  className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-[#C6D8E8] dark:border-[#244266] bg-white dark:bg-[#0B1728] navy:bg-white"
                />
              )}
            </div>

            {/* Pending Follower Requests */}
            <div className="pt-2 border-t border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#D5E1F0] space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold flex items-center gap-1.5">
                  <UserCheck className="w-3.5 h-3.5 text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]" aria-hidden="true" />
                  Follower Requests ({pendingRequests.length} pending)
                </span>
              </div>
              {followerRequests.length === 0 ? (
                <p className="text-xs text-[#52708F] dark:text-[#9FB8D3]">No follower requests.</p>
              ) : (
                <div className="divide-y divide-[#D5E2EE] dark:divide-[#1C3452] navy:divide-[#D5E1F0]">
                  {followerRequests.map((req) => (
                    <div key={req.id} className="py-2.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold">
                          {req.name}{' '}
                          <span className="font-normal text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                            {req.handle} · {req.skinType}
                          </span>
                        </p>
                        <p className="text-[11px] text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F] truncate">
                          {req.note}
                        </p>
                      </div>
                      {req.status === 'Pending' ? (
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => onResolveFollowerRequest(req.id, 'Approved')}
                            className="px-2.5 py-1 rounded-md bg-[#0F6B46] hover:bg-[#0A4F34] navy:bg-[#0F356B] text-white text-xs font-medium whitespace-nowrap"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => onResolveFollowerRequest(req.id, 'Declined')}
                            className="px-2.5 py-1 rounded-md border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] text-xs font-medium hover:bg-[#EDF3FA] dark:hover:bg-[#13263E] whitespace-nowrap"
                          >
                            Decline
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs font-medium text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B] shrink-0">
                          {req.status}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* CONSENT MANAGEMENT */}
          <section className="bg-white dark:bg-[#0D1B2E] navy:bg-white border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] rounded-xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-medium">Consent Management</h2>
              <button
                type="button"
                onClick={handleDownloadConsentReceipt}
                className="px-3 py-1.5 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] text-xs font-medium hover:bg-[#EDF3FA] dark:hover:bg-[#13263E] inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{receiptDownloaded ? 'Exported JSON' : 'Export Consent Record'}</span>
              </button>
            </div>

            <div className="space-y-2 text-xs">
              {(
                [
                  ['consentPhotos', 'Progress & Check-In Photo Storage Consent'],
                  ['consentAiAnalysis', 'AI Surface & Routine Compatibility Analysis Consent'],
                  ['consentMarketing', 'Product Refill & Formulation Marketing Consent'],
                  ['consentCommunitySharing', 'Community Space & Anonymous Sharing Consent'],
                  ['consentDataProcessing', 'Core Wellness Data Processing & Sync Consent'],
                  ['consentPartnerSharing', 'Approved Clinic & Partner Data Sharing Consent'],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="flex items-center justify-between gap-3 py-1.5 border-b last:border-b-0 border-[#EDF3FA] dark:border-[#1C3452] cursor-pointer">
                  <span>{label}</span>
                  <input
                    type="checkbox"
                    checked={Boolean(privacyConsent[key])}
                    onChange={(e) => onUpdatePrivacyConsent({ ...privacyConsent, [key]: e.target.checked })}
                    className="w-4 h-4 accent-[#0F6B46] navy:accent-[#0F356B]"
                  />
                </label>
              ))}
            </div>

            <div className="flex items-center justify-between gap-4 pt-2 border-t border-[#D5E2EE] dark:border-[#1C3452] text-xs">
              <label htmlFor="consent-retention" className="font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                Data Retention Window
              </label>
              <select
                id="consent-retention"
                value={privacyConsent.retentionMonths}
                onChange={(e) =>
                  onUpdatePrivacyConsent({
                    ...privacyConsent,
                    retentionMonths: Number(e.target.value) as PrivacyConsentSettings['retentionMonths'],
                  })
                }
                className="px-2.5 py-1.5 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white font-mono-num"
              >
                <option value={6}>6 months</option>
                <option value={12}>12 months</option>
                <option value={24}>24 months</option>
                <option value={36}>36 months</option>
              </select>
            </div>
          </section>

          {/* HOUSEHOLD & FAMILY PROFILES */}
          {householdMembers.length > 0 && (
            <section className="bg-white dark:bg-[#0D1B2E] navy:bg-white border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] rounded-xl p-6 space-y-3 text-xs">
              <h2 className="text-lg font-medium">Household &amp; Dependent Profiles</h2>
              <div className="divide-y divide-[#EDF3FA] dark:divide-[#1C3452]">
                {householdMembers.map((hm) => (
                  <div key={hm.id} className="py-2 flex items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold">
                        {hm.name} · <span className="font-normal">{hm.relation} ({hm.ageGroup})</span>
                      </p>
                      <p className="text-[11px] text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                        Access: {hm.accessLevel} · {hm.activeDomains.join(', ')}
                      </p>
                    </div>
                    {hm.relation !== 'Self' && onRemoveHouseholdMember && (
                      <button
                        type="button"
                        onClick={() => onRemoveHouseholdMember(hm.id)}
                        className="text-[#B91C1C] hover:underline shrink-0"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                ))}
              </div>
              {onAddHouseholdMember && (
                <div className="flex gap-2 pt-2 border-t border-[#EDF3FA] dark:border-[#1C3452]">
                  <input
                    type="text"
                    value={hhName}
                    onChange={(e) => setHhName(e.target.value)}
                    placeholder="Add household member name..."
                    aria-label="Household member name"
                    className="flex-1 px-2.5 py-1.5 rounded-lg border border-[#C6D8E8] dark:border-[#244266] bg-white dark:bg-[#0B1728] navy:bg-white"
                  />
                  <select
                    aria-label="Member relation"
                    value={hhRelation}
                    onChange={(e) => setHhRelation(e.target.value as HouseholdMember['relation'])}
                    className="px-2 py-1.5 rounded-lg border border-[#C6D8E8] dark:border-[#244266] bg-white dark:bg-[#0B1728] navy:bg-white"
                  >
                    <option value="Child">Child</option>
                    <option value="Partner">Partner</option>
                    <option value="Parent">Parent</option>
                    <option value="Caregiver">Caregiver</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      if (!hhName.trim()) return;
                      onAddHouseholdMember({
                        name: hhName.trim(),
                        relation: hhRelation,
                        ageGroup: hhRelation === 'Child' ? 'Child (0-12)' : hhRelation === 'Parent' ? 'Senior (65+)' : 'Adult',
                        accessLevel: hhRelation === 'Child' ? 'View Only' : 'Editor',
                        activeDomains: ['health', 'nutrition', 'home'],
                      });
                      setHhName('');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#0F6B46] navy:bg-[#0F356B] text-white font-medium"
                  >
                    Add
                  </button>
                </div>
              )}
            </section>
          )}
        </div>
      </div>
    );
  }

  // SECTION: ACCOUNT SETTINGS & REFERRAL PROFILE
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* LEFT 6 COLS: ACCOUNT SETTINGS */}
      <section className="lg:col-span-6 bg-white dark:bg-[#0D1B2E] navy:bg-white border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] rounded-xl p-6 space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]" aria-hidden="true" />
            <h2 className="text-xl font-medium">Account Settings</h2>
          </div>
          <button
            type="button"
            onClick={onOpenAuthModal}
            className="px-3 py-1.5 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] hover:bg-[#EDF3FA] dark:hover:bg-[#13263E] text-xs font-medium whitespace-nowrap"
          >
            {authSession.signedIn ? 'Switch / Manage Sign-In' : 'Sign In / Sign Up'}
          </button>
        </div>

        {/* Active session status */}
        <div className="p-3.5 rounded-xl bg-[#F4F8FB] dark:bg-[#13263E] navy:bg-[#F3F6FA] border border-[#D5E2EE] dark:border-[#244266] navy:border-[#B7C9E0] flex flex-wrap items-center justify-between gap-2 text-xs">
          <div>
            <p className="font-semibold">
              {authSession.signedIn
                ? `Active Session · ${authSession.socialProvider || authSession.provider}`
                : 'Signed Out (Guest Mode)'}
            </p>
            <p className="text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
              {authSession.identifier} · Last login {authSession.lastLoginAt}
            </p>
          </div>
          <span className="font-mono-num text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B] font-medium">
            {authSession.signedIn ? 'Verified' : 'Sign In'}
          </span>
        </div>

        {/* Language, Units & Appearance */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div>
            <p className="font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1.5">Language</p>
            <button
              type="button"
              onClick={onToggleLanguage}
              className="w-full px-3 py-2 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] hover:bg-[#EDF3FA] dark:hover:bg-[#13263E] font-medium text-left"
            >
              {language === 'en' ? 'English (EN)' : 'हिन्दी (HI)'}
            </button>
          </div>

          <div>
            <label htmlFor="acct-units" className="block font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1.5">
              Measurement Units
            </label>
            <select
              id="acct-units"
              value={accountSettings.units}
              onChange={(e) =>
                onUpdateAccountSettings({
                  ...accountSettings,
                  units: e.target.value as AccountSettings['units'],
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white"
            >
              <option value="metric">Metric (ml, L)</option>
              <option value="imperial">Imperial (fl oz)</option>
            </select>
          </div>

          <div>
            <label htmlFor="acct-theme" className="block font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1.5">
              Color &amp; Dark Mode
            </label>
            <select
              id="acct-theme"
              value={themeMode}
              onChange={(e) => onSelectThemeMode(e.target.value as ThemeMode)}
              className="w-full px-3 py-2 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white"
            >
              <option value="light">Light (Green, Blue &amp; White)</option>
              <option value="dark">Dark Mode</option>
              <option value="navy">White &amp; Dark Blue</option>
            </select>
          </div>
        </div>

        {/* Workspace Tenant & Quiet Hours */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2 border-t border-[#D5E2EE] dark:border-[#1C3452]">
          <div>
            <label htmlFor="acct-tenant" className="block font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1">
              Workspace Tenant Mode
            </label>
            <select
              id="acct-tenant"
              value={accountSettings.workspaceType || 'Family Household'}
              onChange={(e) =>
                onUpdateAccountSettings({
                  ...accountSettings,
                  workspaceType: e.target.value as WorkspaceTenantType,
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white"
            >
              <option value="Personal">Personal</option>
              <option value="Family Household">Family Household</option>
              <option value="SME Business">SME Business</option>
              <option value="Clinic & Partner">Clinic &amp; Partner</option>
            </select>
          </div>
          <label className="flex items-center justify-between gap-2 p-2.5 rounded-lg border border-[#C6D8E8] dark:border-[#244266] bg-[#F4F8FB] dark:bg-[#13263E] navy:bg-[#F3F6FA] cursor-pointer">
            <div>
              <p className="font-semibold">Quiet Hours</p>
              <p className="text-[11px] font-mono-num text-[#3D5E80] dark:text-[#9FB8D3]">
                {accountSettings.quietHoursRange || '10:00 PM - 7:00 AM'}
              </p>
            </div>
            <input
              type="checkbox"
              checked={Boolean(accountSettings.quietHoursEnabled)}
              onChange={(e) =>
                onUpdateAccountSettings({ ...accountSettings, quietHoursEnabled: e.target.checked })
              }
              className="w-4 h-4 accent-[#0F6B46] navy:accent-[#0F356B]"
            />
          </label>
        </div>

        {/* Notification Preferences */}
        <div className="pt-2 border-t border-[#D5E2EE] dark:border-[#1C3452] space-y-2 text-xs">
          <p className="font-semibold text-[#0B2239] dark:text-white navy:text-[#091D3E]">Notification Preferences (Push / Email / SMS)</p>
          {(
            [
              ['routineReminders', 'AM & PM Routine Step Reminders'],
              ['refillAlerts', 'Low-Stock & Subscription Refill Alerts'],
              ['coachReplies', 'Care Coach & Clinician Reply Alerts'],
              ['communityDms', 'Direct Messages & Circle Notifications'],
              ['safetyAlerts', 'Ingredient Conflict & Batch Recall Alerts'],
              ['smsCriticalAlerts', 'SMS Emergency & Urgent Vet / Safety Escalations'],
              ['pushPwaEnabled', 'Desktop / Mobile PWA Push Reminders'],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="flex items-center justify-between py-1 cursor-pointer">
              <span>{label}</span>
              <input
                type="checkbox"
                checked={Boolean(accountSettings.notifications[key])}
                onChange={(e) =>
                  onUpdateAccountSettings({
                    ...accountSettings,
                    notifications: { ...accountSettings.notifications, [key]: e.target.checked },
                  })
                }
                className="w-4 h-4 accent-[#0F6B46] navy:accent-[#0F356B]"
              />
            </label>
          ))}
        </div>

        {/* Account Deletion & Reset */}
        <div className="pt-3 border-t border-[#D5E2EE] dark:border-[#1C3452] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={onResetDemo}
              className="text-xs font-medium text-[#3D5E80] hover:text-[#0B2239] dark:text-[#9FB8D3] navy:text-[#0F356B] underline"
            >
              Reset Demo Workspace
            </button>
            <button
              type="button"
              onClick={() => setDeleteStep(deleteStep === 'confirm' ? 'idle' : 'confirm')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5] hover:underline"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{deleteStep === 'confirm' ? 'Cancel Account Deletion' : 'Delete Account'}</span>
            </button>
          </div>

          {deleteStep === 'confirm' && (
            <div className="p-3.5 rounded-xl border border-[#B91C1C]/35 bg-[#FEF2F2] dark:bg-[#3A161A]/60 space-y-2.5 text-xs">
              <p className="font-semibold text-[#B91C1C] dark:text-[#FCA5A5]">
                Confirm Permanent Account Deletion
              </p>
              <p className="text-[#7F1D1D] dark:text-[#FECACA]">
                This wipes local session data, routine steps, photos, and resets your account. Type <strong>DELETE</strong> to confirm.
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={deleteReason}
                  onChange={(e) => setDeleteReason(e.target.value)}
                  placeholder="Type DELETE"
                  aria-label="Type DELETE to confirm account deletion"
                  className="flex-1 px-2.5 py-1.5 rounded-lg border border-[#FCA5A5] bg-white dark:bg-[#0B1728] text-xs"
                />
                <button
                  type="button"
                  disabled={deleteReason.trim().toUpperCase() !== 'DELETE'}
                  onClick={() => {
                    onDeleteAccount();
                    setDeleteStep('deleted');
                    setDeleteReason('');
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#B91C1C] disabled:opacity-45 text-white text-xs font-medium whitespace-nowrap"
                >
                  Confirm Deletion
                </button>
              </div>
            </div>
          )}

          {deleteStep === 'deleted' && (
            <p className="text-xs text-[#0F6B46] dark:text-[#7CC6A5] font-medium">
              Account data erased and session signed out. You can sign back in or reset the demo workspace anytime.
            </p>
          )}
        </div>
      </section>

      {/* RIGHT 6 COLS: REFERRAL PROFILE */}
      <section className="lg:col-span-6 bg-white dark:bg-[#0D1B2E] navy:bg-white border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] rounded-xl p-6 space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Gift className="w-4 h-4 text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]" aria-hidden="true" />
            <div>
              <h2 className="text-xl font-medium">Referral Profile &amp; Rewards</h2>
              <p className="text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                Invite friends to earn +150 loyalty points ($7.50 credit) once they join and place an order.
              </p>
            </div>
          </div>
          <span className="font-mono-num text-sm font-semibold text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]">
            {loyaltyPoints} pts
          </span>
        </div>

        {/* Referral Code Card */}
        <div className="p-4 rounded-xl bg-[#0A2540] dark:bg-[#0A1626] navy:bg-[#091D3E] text-white flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] text-[#B4CFE8]">Your Personal Referral Code</p>
            <p className="font-mono-num text-lg font-semibold tracking-wider mt-0.5">{referralCode}</p>
          </div>
          <button
            type="button"
            onClick={handleCopyCode}
            className="px-3.5 py-2 rounded-lg bg-[#0F6B46] hover:bg-[#0A4F34] navy:bg-[#19539E] text-white text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            {copiedCode ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
            <span>{copiedCode ? 'Copied Code' : 'Copy Code'}</span>
          </button>
        </div>

        {/* Invite a Friend Form */}
        <form onSubmit={handleInviteSubmit} className="space-y-3 p-4 rounded-xl bg-[#F4F8FB] dark:bg-[#13263E] navy:bg-[#F3F6FA] border border-[#D5E2EE] dark:border-[#244266] navy:border-[#B7C9E0]">
          <p className="text-xs font-semibold flex items-center gap-1.5">
            <UserPlus className="w-3.5 h-3.5 text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]" aria-hidden="true" />
            Invite a Friend
          </p>
          {inviteError && <p className="text-xs text-[#B91C1C] dark:text-[#FCA5A5]">{inviteError}</p>}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              value={friendName}
              onChange={(e) => setFriendName(e.target.value)}
              placeholder="Friend's full name"
              aria-label="Friend's full name"
              className="px-3 py-2 text-xs rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white"
            />
            <input
              type="email"
              value={friendEmail}
              onChange={(e) => setFriendEmail(e.target.value)}
              placeholder="friend@example.com"
              aria-label="Friend's email address"
              className="px-3 py-2 text-xs rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2 px-4 rounded-lg bg-[#0F6B46] hover:bg-[#0A4F34] navy:bg-[#0F356B] navy:hover:bg-[#09234A] text-white text-xs font-medium inline-flex items-center justify-center gap-1.5"
          >
            <Send className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Send Referral Invite</span>
          </button>
        </form>

        {/* Invited Friends & Reward Status */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold">Invited Friends ({referralsInvited.length})</span>
            <span className="text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">Reward Status</span>
          </div>
          <div className="divide-y divide-[#D5E2EE] dark:divide-[#1C3452] navy:divide-[#D5E1F0]">
            {referralsInvited.map((ref, idx) => (
              <div key={`${ref.name}-${ref.email || ''}-${idx}`} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3 text-xs">
                <div className="min-w-0">
                  <p className="font-medium truncate">
                    {ref.name}{' '}
                    {ref.email && (
                      <span className="font-normal text-[#52708F] dark:text-[#9FB8D3]">({ref.email})</span>
                    )}
                  </p>
                  <p className="text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                    Status: <span className="font-medium">{ref.status}</span> · {ref.reward}
                  </p>
                </div>
                {ref.status !== 'Reward Credited' ? (
                  <button
                    type="button"
                    onClick={() => onCreditReferral(ref.name)}
                    className="px-2.5 py-1 rounded-md border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] hover:border-[#0F6B46] text-xs font-medium whitespace-nowrap shrink-0"
                  >
                    Credit Reward
                  </button>
                ) : (
                  <span className="text-xs font-medium text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B] shrink-0">
                    Credited
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
