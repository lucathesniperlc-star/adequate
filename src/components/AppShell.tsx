import { useState, type ReactNode } from 'react';
import {
  Apple,
  Briefcase,
  CalendarCheck2,
  ClipboardList,
  Compass,
  Eye,
  Home,
  Map,
  Menu,
  MessageSquareHeart,
  Moon,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Stethoscope,
  Sun,
  TrendingUp,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import type {
  FeatureFlags,
  LanguageCode,
  ThemeMode,
  WorkspaceRole,
  WorkspaceTenantType,
} from '../types';

export type ActiveTab =
  | 'feed'
  | 'today'
  | 'journeys'
  | 'intake'
  | 'routine'
  | 'progress'
  | 'nutrition'
  | 'living'
  | 'growth'
  | 'experts'
  | 'ai'
  | 'products'
  | 'community'
  | 'coach'
  | 'admin';

interface AppShellProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  cartCount: number;
  onOpenCart: () => void;
  themeMode: ThemeMode;
  onSelectThemeMode: (mode: ThemeMode) => void;
  language: LanguageCode;
  onToggleLanguage: () => void;
  role: WorkspaceRole;
  onSelectRole: (role: WorkspaceRole) => void;
  workspaceType?: WorkspaceTenantType;
  onSelectWorkspaceType?: (tenant: WorkspaceTenantType) => void;
  featureFlags?: FeatureFlags;
  discreetMode?: boolean;
  discreetAppName?: string;
  userName: string;
  userHandle: string;
  userSegment: string;
  followersCount: number;
  followingCount: number;
  unreadMessagesCount: number;
  signedIn: boolean;
  authProviderLabel: string;
  onOpenAuth: () => void;
  children: ReactNode;
}

const NAV_ITEMS: {
  id: ActiveTab;
  label: string;
  group: 'social' | 'life' | 'care' | 'ops';
  icon: typeof Compass;
  flagKey?: keyof FeatureFlags;
}[] = [
  { id: 'feed', label: 'Home Feed', group: 'social', icon: Sparkles, flagKey: 'communityFeed' },
  { id: 'community', label: 'Messages & Circles', group: 'social', icon: Users, flagKey: 'communityFeed' },
  { id: 'today', label: 'My Care Hub', group: 'social', icon: Compass },
  { id: 'journeys', label: 'My Journeys', group: 'life', icon: Map },
  { id: 'nutrition', label: 'Nutrition & Fitness', group: 'life', icon: Apple, flagKey: 'nutritionFitness' },
  { id: 'living', label: 'Home, Pets & Plants', group: 'life', icon: Home, flagKey: 'homePetsPlants' },
  { id: 'growth', label: 'Finance, Career & B2B', group: 'life', icon: Briefcase, flagKey: 'financeCareerB2b' },
  { id: 'experts', label: 'Expert Marketplace', group: 'life', icon: UserCheck, flagKey: 'expertMarketplace' },
  { id: 'intake', label: 'Intake & Profile', group: 'care', icon: ClipboardList, flagKey: 'healthBeauty' },
  { id: 'routine', label: 'Routine Builder', group: 'care', icon: CalendarCheck2, flagKey: 'healthBeauty' },
  { id: 'progress', label: 'Progress & Diary', group: 'care', icon: TrendingUp, flagKey: 'healthBeauty' },
  { id: 'ai', label: 'AI & Coach Chat', group: 'care', icon: MessageSquareHeart, flagKey: 'aiAssistant' },
  { id: 'products', label: 'Shop & Plans', group: 'care', icon: ShoppingBag, flagKey: 'commerceStore' },
  { id: 'coach', label: 'Specialist Workspace', group: 'ops', icon: Stethoscope },
  { id: 'admin', label: 'Trust, Flags & Admin', group: 'ops', icon: ShieldCheck },
];

const TAB_TITLES: Record<ActiveTab, string> = {
  feed: 'Social / Home Stream & Stories',
  today: 'Care Hub / Unified Daily Dashboard',
  journeys: 'Journeys / 5-Stage Root-Cause Programs',
  nutrition: 'Wellness / Food, Allergens & Fitness',
  living: 'Living / Home Environment, Pets & Plants',
  growth: 'Growth / Finance, Career & 10 B2B Modules',
  experts: 'Experts / Verified Practitioner Booking',
  intake: 'Profile / Intake, Diary, Privacy & Household',
  routine: 'Care Hub / Routine & Protocol',
  progress: 'Care Hub / Progress & Journal',
  ai: 'Support / AI Care Guide & Coach',
  products: 'Shop / Marketplace, Subscriptions & Plans',
  community: 'Messages / DMs & Concern Circles',
  coach: 'Clinical Operations / Specialist Dashboard',
  admin: 'Governance / Trust, Flags, Analytics & Audit',
};

const HI_LABELS: Record<ActiveTab, string> = {
  feed: 'सोशल फ़ीड',
  today: 'मेरा केयर हब',
  journeys: 'मेरी यात्राएं',
  nutrition: 'पोषण व फिटनेस',
  living: 'घर, पालतू व पौधे',
  growth: 'वित्त, करियर व B2B',
  experts: 'विशेषज्ञ बुकिंग',
  intake: 'इनटेक व प्रोफ़ाइल',
  routine: 'रूटीन बिल्डर',
  progress: 'प्रगति व डायरी',
  ai: 'AI व कोच चैट',
  products: 'शॉप व सब्सक्रिप्शन',
  community: 'संदेश व सर्कल',
  coach: 'विशेषज्ञ कार्यक्षेत्र',
  admin: 'सुरक्षा व एडमिन',
};

const ALL_ROLES: { value: WorkspaceRole; label: string }[] = [
  { value: 'member', label: 'Member' },
  { value: 'caregiver', label: 'Caregiver / Parent' },
  { value: 'coach', label: 'Care Coach' },
  { value: 'dietitian', label: 'Dietitian' },
  { value: 'clinician', label: 'Clinician / MD' },
  { value: 'vet', label: 'Veterinarian' },
  { value: 'horticulturist', label: 'Horticulturist' },
  { value: 'advisor', label: 'Finance / Career Advisor' },
  { value: 'creator', label: 'Creator' },
  { value: 'moderator', label: 'Moderator' },
  { value: 'admin', label: 'Admin' },
  { value: 'super_admin', label: 'Super Admin' },
];

export function AppShell({
  activeTab,
  onSelectTab,
  cartCount,
  onOpenCart,
  themeMode,
  onSelectThemeMode,
  language,
  onToggleLanguage,
  role,
  onSelectRole,
  workspaceType = 'Family Household',
  onSelectWorkspaceType,
  featureFlags,
  discreetMode = false,
  discreetAppName = 'Daily Journal',
  userName,
  userHandle,
  userSegment,
  followersCount,
  followingCount,
  unreadMessagesCount,
  signedIn,
  authProviderLabel,
  onOpenAuth,
  children,
}: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const brandName = discreetMode ? discreetAppName || 'Daily Journal' : 'Solaia';

  const handleNav = (id: ActiveTab) => {
    onSelectTab(id);
    setMobileMenuOpen(false);
  };

  const visibleNavItems = NAV_ITEMS.filter((item) => {
    if (!featureFlags || !item.flagKey) return true;
    return featureFlags[item.flagKey];
  });

  const renderNavGroup = (group: 'social' | 'life' | 'care' | 'ops', heading: string) => {
    const items = visibleNavItems.filter((item) => item.group === group);
    if (items.length === 0) return null;
    return (
      <div className="space-y-1">
        <p className="px-3 text-[11px] font-medium tracking-wide text-[#9ABCE0] dark:text-[#86A3C2] navy:text-[#A8C1E0] mb-1">
          {heading}
        </p>
        {items.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`w-full flex items-center justify-between gap-2.5 px-3 py-1.5 rounded-lg text-xs sm:text-[13px] font-medium transition-colors duration-150 whitespace-nowrap ${
                active
                  ? 'bg-[#0F6B46] navy:bg-[#19539E] text-white shadow-xs'
                  : 'text-[#E6F0FA] navy:text-[#E2ECF8] hover:bg-[#143C63] navy:hover:bg-[#122D58] hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-[#9EC0E6]'}`} aria-hidden="true" />
                <span className="truncate">{language === 'hi' ? HI_LABELS[item.id] : item.label}</span>
              </span>
              {item.id === 'community' && unreadMessagesCount > 0 && !discreetMode && (
                <span className="font-mono-num text-[11px] px-1.5 py-0.5 rounded bg-white/15 text-white leading-none">
                  {unreadMessagesCount}
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <div className="min-h-screen flex bg-[#F4F8FB] dark:bg-[#07111E] navy:bg-[#F3F6FA] text-[#0B2239] dark:text-[#F2F7FC] navy:text-[#091D3E]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-[254px] lg:shrink-0 border-r border-[#193D63] dark:border-[#1C3452] navy:border-[#15315E] bg-[#0A2540] dark:bg-[#0A1626] navy:bg-[#091D3E] text-[#F2F7FC] navy:text-white p-4 justify-between">
        <div className="space-y-5">
          <div className="px-3 pt-1 pb-1 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <svg
                className="w-6 h-6 text-[#5EEAD4] navy:text-[#93C5FD] shrink-0"
                viewBox="0 0 28 28"
                fill="none"
                aria-hidden="true"
              >
                <circle cx="14" cy="14" r="12.5" stroke="currentColor" strokeWidth="1.4" strokeOpacity="0.65" />
                <path
                  d="M14 6.5C17.8 9.2 19.5 12.6 19.5 16.2C19.5 19.4 17 21.5 14 21.5C11 21.5 8.5 19.4 8.5 16.2C8.5 12.6 10.2 9.2 14 6.5Z"
                  stroke="currentColor"
                  strokeWidth="1.4"
                />
                <path d="M14 10.5V21" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
              </svg>
              <span className="font-display text-2xl font-medium tracking-tight text-white whitespace-nowrap truncate">
                {brandName}
              </span>
            </div>
          </div>

          <nav aria-label="Workspace Navigation" className="space-y-4">
            {renderNavGroup('social', 'Social & Hub')}
            {renderNavGroup('life', 'Life & B2B Verticals')}
            {renderNavGroup('care', 'Care & Storefront')}
            {renderNavGroup('ops', 'Operations & Trust')}
          </nav>
        </div>

        <div className="pt-4 border-t border-[#193D63] navy:border-[#1B3A6D] space-y-2.5 mt-4">
          <div className="px-1.5 space-y-1.5">
            <div className="space-y-0.5">
              <p className="text-xs font-semibold text-white truncate">
                {userName} <span className="font-normal text-[#B4CFE8] navy:text-[#B4CBE8]">{userHandle}</span>
              </p>
              <p className="text-[11px] text-[#C7DCF0] navy:text-[#C8DAF0] truncate">
                {discreetMode ? 'Discreet Privacy Active' : userSegment}
              </p>
              <p className="text-[11px] font-mono-num text-[#9ABCE0] navy:text-[#A3BEE0]">
                {followersCount} followers · {followingCount} following
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenAuth}
              className="w-full px-2.5 py-1.5 rounded-md border border-[#1F4A75] navy:border-[#1D4077] bg-[#103254] navy:bg-[#0F2A54] text-[#F2F7FC] text-xs font-medium hover:bg-[#194775] navy:hover:bg-[#15376D] text-left flex items-center justify-between gap-2 transition-colors"
            >
              <span className="truncate">{signedIn ? `Account · ${authProviderLabel}` : 'Sign In / MFA'}</span>
              <span className="text-[11px] text-[#7CC6A5] navy:text-[#93C5FD] shrink-0">
                {signedIn ? 'Manage' : 'Open'}
              </span>
            </button>
          </div>

          {onSelectWorkspaceType && (
            <select
              aria-label="Workspace Tenant"
              value={workspaceType}
              onChange={(e) => onSelectWorkspaceType(e.target.value as WorkspaceTenantType)}
              className="w-full px-2.5 py-1.5 rounded-md border border-[#1F4A75] navy:border-[#1D4077] bg-[#071A2E] navy:bg-[#06142B] text-[#F2F7FC] text-[11px] font-medium"
            >
              <option value="Personal">Workspace: Personal</option>
              <option value="Family Household">Workspace: Family Household</option>
              <option value="SME Business">Workspace: SME Business</option>
              <option value="Clinic & Partner">Workspace: Clinic &amp; Partner</option>
            </select>
          )}

          <select
            aria-label="Workspace RBAC Role"
            value={role}
            onChange={(e) => {
              const r = e.target.value as WorkspaceRole;
              onSelectRole(r);
              if (['coach', 'dietitian', 'clinician', 'vet', 'horticulturist', 'advisor'].includes(r)) {
                onSelectTab('coach');
              } else if (r === 'admin' || r === 'super_admin' || r === 'moderator') {
                onSelectTab('admin');
              }
            }}
            className="w-full px-2.5 py-1.5 rounded-md border border-[#1F4A75] navy:border-[#1D4077] bg-[#071A2E] navy:bg-[#06142B] text-[#F2F7FC] text-[11px] font-medium"
          >
            {ALL_ROLES.map((r) => (
              <option key={r.value} value={r.value}>Role: {r.label}</option>
            ))}
          </select>

          <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#071A2E] navy:bg-[#06142B] border border-[#193D63] navy:border-[#1B3A6D]">
            {(
              [
                ['light', 'Light', 'Green, Blue & White mode'],
                ['dark', 'Dark', 'Dark Blue & Green mode'],
                ['navy', 'Blue', 'White & Dark Blue high-visibility mode'],
              ] as const
            ).map(([mode, label, aria]) => (
              <button
                key={mode}
                type="button"
                onClick={() => onSelectThemeMode(mode)}
                aria-pressed={themeMode === mode}
                aria-label={aria}
                className={`py-1 px-1.5 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap ${
                  themeMode === mode
                    ? 'bg-[#0F6B46] navy:bg-[#19539E] text-white'
                    : 'text-[#9ABCE0] navy:text-[#A8C1E0] hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onToggleLanguage}
            aria-label="Toggle language between English and Hindi"
            className="w-full px-2.5 py-1.5 rounded-md border border-[#1F4A75] navy:border-[#1D4077] bg-[#103254] navy:bg-[#0F2A54] text-[#F2F7FC] text-xs font-medium hover:bg-[#194775] navy:hover:bg-[#15376D] whitespace-nowrap transition-colors"
          >
            {language === 'en' ? 'EN / हिं' : 'हिन्दी / EN'}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex bg-black/50 backdrop-blur-[1px]" role="dialog" aria-modal="true" aria-label="Mobile Navigation">
          <div className="w-72 bg-[#0A2540] dark:bg-[#0A1626] navy:bg-[#091D3E] text-[#F2F7FC] navy:text-white h-full p-4 flex flex-col justify-between overflow-y-auto border-r border-[#193D63] navy:border-[#15315E]">
            <div className="space-y-4">
              <div className="flex items-center justify-between px-2">
                <span className="font-display text-xl font-medium text-white">{brandName}</span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-2 rounded-lg text-[#C7DCF0] navy:text-[#C8DAF0] hover:bg-[#143C63] navy:hover:bg-[#122D58]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {renderNavGroup('social', 'Social & Hub')}
              {renderNavGroup('life', 'Life & B2B Verticals')}
              {renderNavGroup('care', 'Care & Storefront')}
              {renderNavGroup('ops', 'Operations & Trust')}
            </div>

            <div className="pt-4 border-t border-[#193D63] navy:border-[#1B3A6D] space-y-2 mt-4">
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => onSelectThemeMode('light')}
                  className={`py-2 rounded-lg border text-xs font-medium ${
                    themeMode === 'light'
                      ? 'bg-[#0F6B46] border-[#0F6B46] text-white'
                      : 'border-[#1F4A75] navy:border-[#1D4077] bg-[#103254] navy:bg-[#0F2A54] text-[#F2F7FC] navy:text-[#E2ECF8]'
                  }`}
                >
                  Light
                </button>
                <button
                  type="button"
                  onClick={() => onSelectThemeMode('dark')}
                  className={`py-2 rounded-lg border text-xs font-medium ${
                    themeMode === 'dark'
                      ? 'bg-[#0F6B46] border-[#0F6B46] text-white'
                      : 'border-[#1F4A75] navy:border-[#1D4077] bg-[#103254] navy:bg-[#0F2A54] text-[#F2F7FC] navy:text-[#E2ECF8]'
                  }`}
                >
                  Dark
                </button>
                <button
                  type="button"
                  onClick={() => onSelectThemeMode('navy')}
                  className={`py-2 rounded-lg border text-xs font-medium ${
                    themeMode === 'navy'
                      ? 'bg-[#19539E] border-[#19539E] text-white'
                      : 'border-[#1F4A75] navy:border-[#1D4077] bg-[#103254] navy:bg-[#0F2A54] text-[#F2F7FC] navy:text-[#E2ECF8]'
                  }`}
                >
                  Blue
                </button>
              </div>
              <button
                type="button"
                onClick={onToggleLanguage}
                className="w-full py-2 rounded-lg border border-[#1F4A75] navy:border-[#1D4077] bg-[#103254] navy:bg-[#0F2A54] text-[#F2F7FC] text-xs font-medium"
              >
                {language === 'en' ? 'Hindi (हिं)' : 'English'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAuth();
                }}
                className="w-full py-2 rounded-lg bg-[#0F6B46] navy:bg-[#19539E] text-white text-xs font-medium"
              >
                {signedIn ? `Account (${authProviderLabel})` : 'Sign In / MFA'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#0A1626]/95 navy:bg-white/98 backdrop-blur-sm border-b border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] px-3 sm:px-8 py-3 flex items-center justify-between gap-3 sm:gap-8">
          {/* Zone 1: Left Breadcrumb / Mobile Menu */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-1 rounded-lg text-[#1E3B58] dark:text-[#D5E3F2] navy:text-[#091D3E] hover:bg-[#EAF1F8] dark:hover:bg-[#172E4A] navy:hover:bg-[#E8F0FA]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-xs sm:text-sm font-medium text-[#1E3B58] dark:text-[#D5E3F2] navy:text-[#091D3E] truncate whitespace-nowrap">
              {discreetMode ? `${brandName} / Private View` : TAB_TITLES[activeTab]}
            </span>
          </div>

          {/* Zone 2: Center concise single-line text nav links */}
          <nav aria-label="Quick Sections" className="hidden md:flex items-center gap-6 text-sm font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
            {(
              [
                ['feed', 'Feed'],
                ['today', 'My Hub'],
                ['journeys', 'Journeys'],
                ['experts', 'Experts'],
                ['products', 'Shop'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => onSelectTab(id)}
                className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === id
                    ? 'border-[#0F6B46] text-[#0B2239] dark:border-[#7CC6A5] dark:text-white navy:border-[#0F356B] navy:text-[#091D3E] font-semibold'
                    : 'border-transparent hover:text-[#0B2239] dark:hover:text-white navy:hover:text-[#0F356B]'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          {/* Zone 3: 3-Mode Theme Switcher + Primary Action Button */}
          <div className="shrink-0 flex items-center gap-2">
            <div
              role="group"
              aria-label="Color appearance mode"
              className="flex items-center p-0.5 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-[#F1F6FA] dark:bg-[#13263E] navy:bg-[#EDF3FA]"
            >
              <button
                type="button"
                onClick={() => onSelectThemeMode('light')}
                aria-pressed={themeMode === 'light'}
                aria-label="Switch to Green, Blue & White mode"
                title="Green, Blue & White mode"
                className={`px-2 py-1.5 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap flex items-center gap-1 ${
                  themeMode === 'light'
                    ? 'bg-white text-[#0B2239] shadow-xs'
                    : 'text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] hover:text-[#0B2239]'
                }`}
              >
                <Sun className="w-3 h-3" aria-hidden="true" />
                <span className="hidden sm:inline">Light</span>
              </button>
              <button
                type="button"
                onClick={() => onSelectThemeMode('dark')}
                aria-pressed={themeMode === 'dark'}
                aria-label="Switch to Dark Blue & Green mode"
                title="Dark mode"
                className={`px-2 py-1.5 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap flex items-center gap-1 ${
                  themeMode === 'dark'
                    ? 'bg-[#0F6B46] text-white shadow-xs'
                    : 'text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] hover:text-[#0B2239]'
                }`}
              >
                <Moon className="w-3 h-3" aria-hidden="true" />
                <span className="hidden sm:inline">Dark</span>
              </button>
              <button
                type="button"
                onClick={() => onSelectThemeMode('navy')}
                aria-pressed={themeMode === 'navy'}
                aria-label="Switch to White and Dark Blue visibility mode"
                title="White & Dark Blue High-Visibility Mode"
                className={`px-2 py-1.5 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap flex items-center gap-1 ${
                  themeMode === 'navy'
                    ? 'bg-[#0F356B] text-white shadow-xs'
                    : 'text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#0F356B] hover:text-[#091D3E]'
                }`}
              >
                <Eye className="w-3 h-3" aria-hidden="true" />
                <span>Blue</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onOpenCart}
              className="px-3 sm:px-4 py-2 rounded-lg bg-[#0F6B46] hover:bg-[#0A4F34] dark:bg-[#197852] dark:hover:bg-[#0F6B46] navy:bg-[#0F356B] navy:hover:bg-[#09234A] text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 sm:gap-2 shadow-xs"
            >
              <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Care Bag ({cartCount})</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-[1260px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
