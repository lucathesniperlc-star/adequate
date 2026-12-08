import { useEffect, useMemo, useState } from 'react';
import { AppShell, type ActiveTab } from './components/AppShell';
import { TodayDashboard } from './components/TodayDashboard';
import { IntakeProfileView } from './components/IntakeProfileView';
import { RoutineProtocolView } from './components/RoutineProtocolView';
import { ProgressDiaryView } from './components/ProgressDiaryView';
import { AiCoachView } from './components/AiCoachView';
import { ProductsStoreView } from './components/ProductsStoreView';
import { CommunityMessagesView } from './components/CommunityMessagesView';
import { CoachWorkspaceView } from './components/CoachWorkspaceView';
import { TrustAdminView } from './components/TrustAdminView';
import { SocialFeedView } from './components/SocialFeedView';
import { JourneysHubView } from './components/JourneysHubView';
import { NutritionFitnessView } from './components/NutritionFitnessView';
import { LivingPetsPlantsView } from './components/LivingPetsPlantsView';
import { FinanceCareerB2bView } from './components/FinanceCareerB2bView';
import { ExpertsMarketplaceView } from './components/ExpertsMarketplaceView';
import { CartDrawer } from './components/CartDrawer';
import { AuthModal } from './components/AuthModal';
import { INITIAL_STATE, type PlatformState } from './data/seedData';
import {
  classifySkinProfile,
  detectIngredientConflicts,
  detectSymptomTriggers,
  hydratePlatformState,
  predictRefillDates,
} from './utils/careEngine';
import { applyPlantWatering } from './utils/blueprintEngine';
import type {
  AuditLogEntry,
  LanguageCode,
  LifeDomainKey,
  LifeJourney,
  OrderRecord,
  ProgressEntry,
  RoutinePeriod,
  SocialCreatorProfile,
  SubscriptionPlanTier,
  ThemeMode,
  WorkspaceRole,
  WorkspaceTenantType,
} from './types';

function appendAuditLog(
  prev: PlatformState,
  actor: string,
  actorRole: WorkspaceRole,
  action: string,
  resource: string
): AuditLogEntry[] {
  return [
    {
      id: `audlog-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
      actor,
      role: actorRole,
      action,
      resource,
    },
    ...prev.auditLogs,
  ];
}

const STORAGE_KEY = 'solaia-platform-state-v1';

function loadLocalState(): PlatformState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return hydratePlatformState(JSON.parse(raw), INITIAL_STATE);
    }
  } catch {
    // Fallback to initial seed data
  }
  return INITIAL_STATE;
}

const THEME_KEY = 'solaia-theme';

function loadInitialThemeMode(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light' || saved === 'navy') return saved;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export default function App() {
  const [state, setState] = useState<PlatformState>(loadLocalState);
  const [activeTab, setActiveTab] = useState<ActiveTab>('feed');
  const [cartOpen, setCartOpen] = useState(false);
  const [themeMode, setThemeMode] = useState<ThemeMode>(loadInitialThemeMode);
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [role, setRole] = useState<WorkspaceRole>('member');
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [authOpen, setAuthOpen] = useState(false);

  // Hydrate from server JSON store if present
  useEffect(() => {
    fetch('/api/state')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.persisted && data.state) {
          setState((prev) => hydratePlatformState(data.state, hydratePlatformState(prev, INITIAL_STATE)));
        }
      })
      .catch(() => {
        // Local storage already hydrated
      });
  }, []);

  // Persist changes to localStorage and server API
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
    const timer = setTimeout(() => {
      fetch('/api/state', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(state),
      }).catch(() => {
        // Non-blocking background sync
      });
    }, 300);
    return () => clearTimeout(timer);
  }, [state]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', themeMode === 'dark');
    document.documentElement.classList.toggle('theme-navy', themeMode === 'navy');
    try {
      localStorage.setItem(THEME_KEY, themeMode);
    } catch {
      // Ignore storage errors
    }
  }, [themeMode]);

  const assessment = useMemo(() => classifySkinProfile(state.intake), [state.intake]);
  const warnings = useMemo(
    () => detectIngredientConflicts(state.routineSteps, state.healthSafety, state.user.allergies),
    [state.routineSteps, state.healthSafety, state.user.allergies]
  );
  const triggers = useMemo(() => detectSymptomTriggers(state.diaries), [state.diaries]);
  const refills = useMemo(() => predictRefillDates(state.inventory, '2026-11-23'), [state.inventory]);

  const cartCount = state.cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleToggleStep = (stepId: string) => {
    setState((prev) => ({
      ...prev,
      routineSteps: prev.routineSteps.map((s) => (s.id === stepId ? { ...s, completedToday: !s.completedToday } : s)),
    }));
  };

  const handleAddToCart = (productId: string, isSubscription: boolean, cadenceDays: 30 | 45 | 60) => {
    setState((prev) => {
      const existing = prev.cart.find((c) => c.productId === productId);
      if (existing) {
        return {
          ...prev,
          cart: prev.cart.map((c) =>
            c.productId === productId ? { ...c, quantity: c.quantity + 1, isSubscription } : c
          ),
        };
      }
      return {
        ...prev,
        cart: [...prev.cart, { productId, quantity: 1, isSubscription, cadenceDays }],
      };
    });
  };

  const handleQuickAddRefillByName = (productName: string) => {
    const match = state.products.find((p) => p.name.toLowerCase() === productName.toLowerCase()) || state.products[2];
    if (match) {
      handleAddToCart(match.id, true, 45);
      setCartOpen(true);
    }
  };

  const handleCompleteOrder = (
    paymentMethod: OrderRecord['paymentMethod'],
    couponCode: string,
    redeemPoints: boolean
  ) => {
    setState((prev) => {
      const items = prev.cart
        .map((c) => {
          const p = prev.products.find((prod) => prod.id === c.productId);
          if (!p) return null;
          return {
            productName: p.name,
            quantity: c.quantity,
            price: c.isSubscription ? p.subscriptionPrice : p.price,
            isSubscription: c.isSubscription,
            productId: p.id,
            cadenceDays: c.cadenceDays,
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);

      const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
      const couponDiscount = couponCode.trim().toUpperCase() === 'CALM20' ? Math.round(subtotal * 0.15) : 0;
      const pointsDiscount = redeemPoints
        ? Math.min(Math.floor(prev.loyaltyPoints / 100) * 5, Math.max(0, subtotal - couponDiscount))
        : 0;
      const shipping = subtotal >= 50 || subtotal === 0 ? 0 : 6;
      const total = Math.max(0, subtotal - couponDiscount - pointsDiscount + shipping);

      const newOrder: OrderRecord = {
        id: `ORD-${Math.floor(4100 + Math.random() * 899)}`,
        createdAt: new Date().toISOString().slice(0, 10),
        items: items.map(({ productName, quantity, price, isSubscription }) => ({
          productName,
          quantity,
          price,
          isSubscription,
        })),
        total,
        paymentMethod,
        status: 'Confirmed',
        trackingCode: `SOL-${Math.floor(10000 + Math.random() * 89999)}-US`,
      };

      const newSubs = items
        .filter((i) => i.isSubscription && !prev.subscriptions.some((s) => s.productId === i.productId))
        .map((i) => ({
          id: `sub-${Date.now()}-${i.productId}`,
          productId: i.productId,
          productName: i.productName,
          cadenceDays: i.cadenceDays,
          nextDeliveryDate: '2027-01-07',
          status: 'Active' as const,
          price: i.price,
        }));

      const pointsSpent = redeemPoints ? Math.floor(pointsDiscount / 5) * 100 : 0;
      const pointsEarned = Math.round(total * 2);

      return {
        ...prev,
        cart: [],
        orders: [newOrder, ...prev.orders],
        subscriptions: [...newSubs, ...prev.subscriptions],
        loyaltyPoints: Math.max(0, prev.loyaltyPoints - pointsSpent + pointsEarned),
      };
    });
  };

  const handleShareRoutineToFeed = (period: RoutinePeriod) => {
    const periodSteps = state.routineSteps.filter((s) => s.period === period);
    setState((prev) => ({
      ...prev,
      communityPosts: [
        {
          id: `post-${Date.now()}`,
          authorName: prev.user.name,
          authorHandle: prev.user.username,
          authorAvatar: prev.user.avatarUrl,
          authorRole: 'Member',
          anonymous: false,
          space: period === 'hair' ? 'Scalp care' : 'Skin barrier',
          postType: 'Routine',
          createdAt: 'Just now',
          content: `Sharing my ${period} ${assessment.segment} routine (${periodSteps.length} steps). Keeping active pacing steady this week! #RoutineShare #BarrierRepair`,
          hashtags: ['#routineshare', '#barrierrepair'],
          taggedRoutine: `${assessment.segment} ${period.toUpperCase()}`,
          routineSnapshot: {
            title: `${prev.user.name.split(' ')[0]}'s ${period} Routine`,
            periodSummary: `${periodSteps.length} steps · ${assessment.segment}`,
            steps: periodSteps.map((s) => ({
              title: s.title,
              productName: s.productName,
              frequency: s.frequency,
            })),
          },
          reactions: { like: 1, love: 0, helpful: 0, relatable: 0 },
          userReacted: null,
          repostCount: 0,
          repostedByMe: false,
          saved: false,
          comments: [],
          reported: false,
        },
        ...prev.communityPosts,
      ],
    }));
    setActiveTab('feed');
  };

  const handleShareProgressEntryToFeed = (entry: ProgressEntry) => {
    const baseline = state.progressEntries[state.progressEntries.length - 1] || entry;
    setState((prev) => ({
      ...prev,
      communityPosts: [
        {
          id: `post-${Date.now()}`,
          authorName: entry.anonymous ? 'Anonymous Member' : prev.user.name,
          authorHandle: entry.anonymous ? '@anonymous' : prev.user.username,
          authorAvatar: entry.anonymous ? undefined : prev.user.avatarUrl,
          authorRole: 'Member',
          anonymous: entry.anonymous,
          space: 'Skin barrier',
          postType: 'Before/After',
          createdAt: 'Just now',
          content: `${entry.title}: ${entry.aiObservation} #ProgressCheckIn #BarrierReset`,
          hashtags: ['#progresscheckin', '#barrierreset'],
          mediaUrl: entry.imageUrl,
          beforeAfterMetrics: {
            label: entry.title,
            hydrationBefore: baseline.metrics.hydration,
            hydrationAfter: entry.metrics.hydration,
            rednessBefore: baseline.metrics.redness,
            rednessAfter: entry.metrics.redness,
          },
          reactions: { like: 1, love: 0, helpful: 0, relatable: 0 },
          userReacted: null,
          repostCount: 0,
          repostedByMe: false,
          saved: false,
          comments: [],
          reported: false,
        },
        ...prev.communityPosts,
      ],
    }));
    setActiveTab('feed');
  };

  const handleToggleUserVibe = (vibe: string) => {
    setState((prev) => {
      const currentVibes = prev.user.vibeWords || ['Calm Barrier', 'Minimalist', 'Slow Ritual'];
      const exists = currentVibes.includes(vibe);
      const nextVibes = exists
        ? currentVibes.length > 1
          ? currentVibes.filter((v) => v !== vibe)
          : currentVibes
        : [...currentVibes, vibe];
      return {
        ...prev,
        user: { ...prev.user, vibeWords: nextVibes },
        creators: prev.creators.map((c) =>
          c.handle === prev.user.username ? { ...c, vibeWords: nextVibes } : c
        ),
      };
    });
  };

  const handleConnectUser = (creator: SocialCreatorProfile, viaVibe?: string) => {
    const targetThreadId =
      creator.handle === '@drelena_derm'
        ? 'th-coach'
        : `th-user-${creator.handle.replace(/[^a-zA-Z0-9]/g, '')}`;

    setState((prev) => {
      const alreadyFollowing = prev.followingHandles.includes(creator.handle);
      const existingThread = prev.directThreads.find((t) => t.id === targetThreadId);
      const introText = viaVibe
        ? `Connected via "${viaVibe}" vibe — excited to swap ${creator.skinType.toLowerCase()} skin & ${creator.hairType.toLowerCase()} routine notes!`
        : `Connected with ${creator.name} (${creator.handle}) from Solaia Profile Finder.`;

      const nextThreads = existingThread
        ? prev.directThreads
        : [
            {
              id: targetThreadId,
              title: `${creator.name} (${creator.handle})`,
              type: '1:1' as const,
              participantRole:
                (creator.vibeWords || []).length > 0
                  ? `${creator.role} · ${(creator.vibeWords || []).slice(0, 2).join(', ')}`
                  : creator.role,
              unreadCount: 0,
              blocked: false,
              messages: [
                {
                  id: `dm-${Date.now()}`,
                  sender: prev.user.name,
                  text: introText,
                  timestamp: new Date().toTimeString().slice(0, 5),
                  read: true,
                  sharedCard: viaVibe ? `Vibe Match: ${viaVibe}` : undefined,
                },
              ],
            },
            ...prev.directThreads,
          ];

      return {
        ...prev,
        followingHandles: alreadyFollowing ? prev.followingHandles : [...prev.followingHandles, creator.handle],
        creators: alreadyFollowing
          ? prev.creators
          : prev.creators.map((c) =>
              c.handle === creator.handle ? { ...c, followersCount: c.followersCount + 1 } : c
            ),
        directThreads: nextThreads,
      };
    });

    setSelectedThreadId(targetThreadId);
    setActiveTab('community');
  };

  const myCreator = state.creators.find((c) => c.handle === state.user.username) || state.creators[0];
  const unreadMessagesCount = state.directThreads.reduce((sum, t) => sum + t.unreadCount, 0);

  const handleSelectPlan = (plan: SubscriptionPlanTier) => {
    setState((prev) => ({
      ...prev,
      accountSettings: { ...prev.accountSettings, subscriptionPlan: plan },
      auditLogs: appendAuditLog(prev, prev.user.name, role, 'Updated SaaS Plan', plan),
    }));
  };

  return (
    <AppShell
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      cartCount={cartCount}
      onOpenCart={() => setCartOpen(true)}
      themeMode={themeMode}
      onSelectThemeMode={setThemeMode}
      language={language}
      onToggleLanguage={() => setLanguage((l) => (l === 'en' ? 'hi' : 'en'))}
      role={role}
      onSelectRole={setRole}
      workspaceType={state.accountSettings.workspaceType || 'Family Household'}
      onSelectWorkspaceType={(workspaceType: WorkspaceTenantType) =>
        setState((prev) => ({
          ...prev,
          accountSettings: { ...prev.accountSettings, workspaceType },
          auditLogs: appendAuditLog(prev, prev.user.name, role, 'Switched Workspace Tenant', workspaceType),
        }))
      }
      featureFlags={state.featureFlags}
      discreetMode={Boolean(state.accountSettings.discreetMode)}
      discreetAppName={state.accountSettings.discreetAppName || 'Daily Journal'}
      userName={state.user.name}
      userHandle={state.user.username}
      userSegment={assessment.segment}
      followersCount={myCreator?.followersCount ?? 184}
      followingCount={state.followingHandles.length}
      unreadMessagesCount={unreadMessagesCount}
      signedIn={state.authSession.signedIn}
      authProviderLabel={state.authSession.socialProvider || state.authSession.provider}
      onOpenAuth={() => setAuthOpen(true)}
    >
      {activeTab === 'feed' && (
        <SocialFeedView
          user={state.user}
          assessment={assessment}
          privacyConsent={state.privacyConsent}
          posts={state.communityPosts}
          creators={state.creators}
          followingHandles={state.followingHandles}
          stories={state.stories}
          notifications={state.notifications}
          joinedCircles={state.joinedCircles}
          products={state.products}
          routineSteps={state.routineSteps}
          progressEntries={state.progressEntries}
          onCreatePost={(post) =>
            setState((prev) => ({
              ...prev,
              communityPosts: [
                {
                  ...post,
                  id: `post-${Date.now()}`,
                  createdAt: 'Just now',
                  reactions: { like: 1, love: 0, helpful: 0, relatable: 0 },
                  userReacted: null,
                  saved: false,
                  comments: [],
                  reported: false,
                },
                ...prev.communityPosts,
              ],
            }))
          }
          onReactPost={(postId, reaction) =>
            setState((prev) => ({
              ...prev,
              communityPosts: prev.communityPosts.map((p) => {
                if (p.id !== postId) return p;
                const already = p.userReacted === reaction;
                return {
                  ...p,
                  userReacted: already ? null : reaction,
                  reactions: {
                    ...p.reactions,
                    [reaction]: Math.max(0, p.reactions[reaction] + (already ? -1 : 1)),
                  },
                };
              }),
            }))
          }
          onRepostPost={(postId) =>
            setState((prev) => ({
              ...prev,
              communityPosts: prev.communityPosts.map((p) => {
                if (p.id !== postId) return p;
                const nextReposted = !p.repostedByMe;
                return {
                  ...p,
                  repostedByMe: nextReposted,
                  repostCount: Math.max(0, (p.repostCount ?? 0) + (nextReposted ? 1 : -1)),
                };
              }),
            }))
          }
          onVotePoll={(postId, optionId) =>
            setState((prev) => ({
              ...prev,
              communityPosts: prev.communityPosts.map((p) =>
                p.id === postId && p.pollOptions
                  ? {
                      ...p,
                      pollOptions: p.pollOptions.map((o) =>
                        o.id === optionId ? { ...o, votes: o.votes + 1 } : o
                      ),
                    }
                  : p
              ),
            }))
          }
          onAddComment={(postId, text) =>
            setState((prev) => ({
              ...prev,
              communityPosts: prev.communityPosts.map((p) =>
                p.id === postId
                  ? {
                      ...p,
                      comments: [
                        ...p.comments,
                        { id: `c-${Date.now()}`, author: prev.user.username, text, createdAt: 'Just now' },
                      ],
                    }
                  : p
              ),
            }))
          }
          onToggleSavePost={(postId) =>
            setState((prev) => ({
              ...prev,
              communityPosts: prev.communityPosts.map((p) => (p.id === postId ? { ...p, saved: !p.saved } : p)),
            }))
          }
          onReportPost={(postId) =>
            setState((prev) => {
              const target = prev.communityPosts.find((p) => p.id === postId);
              const alreadyQueued = prev.moderationQueue.some((m) => m.id === `mod-${postId}`);
              return {
                ...prev,
                communityPosts: prev.communityPosts.map((p) => (p.id === postId ? { ...p, reported: true } : p)),
                moderationQueue:
                  target && !alreadyQueued
                    ? [
                        {
                          id: `mod-${postId}`,
                          source: 'Community Post',
                          author: target.authorHandle,
                          excerpt: target.content.slice(0, 120),
                          reason: 'Member-reported post flagged from Social Feed',
                          status: 'Pending',
                        },
                        ...prev.moderationQueue,
                      ]
                    : prev.moderationQueue,
              };
            })
          }
          onToggleFollow={(handle) =>
            setState((prev) => {
              const isFollowing = prev.followingHandles.includes(handle);
              return {
                ...prev,
                followingHandles: isFollowing
                  ? prev.followingHandles.filter((h) => h !== handle)
                  : [...prev.followingHandles, handle],
                creators: prev.creators.map((c) =>
                  c.handle === handle
                    ? { ...c, followersCount: Math.max(0, c.followersCount + (isFollowing ? -1 : 1)) }
                    : c
                ),
              };
            })
          }
          onConnectUser={handleConnectUser}
          onToggleUserVibe={handleToggleUserVibe}
          onViewStory={(storyId) =>
            setState((prev) => ({
              ...prev,
              stories: prev.stories.map((s) => (s.id === storyId ? { ...s, viewed: true } : s)),
            }))
          }
          onCreateStory={(story) =>
            setState((prev) => ({
              ...prev,
              stories: [{ ...story, id: `st-${Date.now()}`, viewed: false }, ...prev.stories],
            }))
          }
          onMarkNotificationsRead={() =>
            setState((prev) => ({
              ...prev,
              notifications: prev.notifications.map((n) => ({ ...n, read: true })),
            }))
          }
          onToggleJoinCircle={(circleName) =>
            setState((prev) => ({
              ...prev,
              joinedCircles: prev.joinedCircles.includes(circleName)
                ? prev.joinedCircles.filter((c) => c !== circleName)
                : [...prev.joinedCircles, circleName],
            }))
          }
          onAddToCart={handleAddToCart}
          onOpenCart={() => setCartOpen(true)}
          onSharePostToDm={(postSummary) =>
            setState((prev) => ({
              ...prev,
              directThreads: prev.directThreads.map((t) =>
                t.id === 'th-group'
                  ? {
                      ...t,
                      messages: [
                        ...t.messages,
                        {
                          id: `dm-${Date.now()}`,
                          sender: prev.user.name,
                          text: postSummary,
                          timestamp: new Date().toTimeString().slice(0, 5),
                          read: true,
                        },
                      ],
                    }
                  : t
              ),
            }))
          }
          onNavigate={setActiveTab}
          onCopyRoutineStep={(step) =>
            setState((prev) => ({
              ...prev,
              routineSteps: [
                ...prev.routineSteps,
                {
                  id: `rt-${Date.now()}`,
                  period: 'evening',
                  order: prev.routineSteps.filter((s) => s.period === 'evening').length + 1,
                  title: step.title,
                  productName: step.productName,
                  actives: ['Social Routine Step'],
                  frequency: step.frequency,
                  introductionWeek: 1,
                  completedToday: false,
                  notes: 'Imported from Social Feed routine card.',
                },
              ],
            }))
          }
        />
      )}

      {activeTab === 'today' && (
        <TodayDashboard
          user={state.user}
          language={language}
          assessment={assessment}
          routineSteps={state.routineSteps}
          diaries={state.diaries}
          progressEntries={state.progressEntries}
          warnings={warnings}
          triggers={triggers}
          refills={refills}
          wearable={state.wearable}
          loyaltyPoints={state.loyaltyPoints}
          units={state.accountSettings.units}
          waterIntakeLiters={state.intake.waterIntakeLiters}
          journeys={state.journeys}
          homeEnv={state.homeEnv}
          meals={state.meals}
          bookings={state.expertBookings}
          onToggleStep={handleToggleStep}
          onNavigate={setActiveTab}
          onQuickAddRefill={handleQuickAddRefillByName}
        />
      )}

      {activeTab === 'journeys' && (
        <JourneysHubView
          journeys={state.journeys}
          subscriptionPlan={state.accountSettings.subscriptionPlan || 'Plus'}
          onSelectPlan={handleSelectPlan}
          onActivateJourney={(journeyId) =>
            setState((prev) => {
              const target = prev.journeys.find((j) => j.id === journeyId);
              const nextStatus: LifeJourney['status'] =
                target?.status === 'Active' ? 'Available' : 'Active';
              return {
                ...prev,
                journeys: prev.journeys.map((j) =>
                  j.id === journeyId ? { ...j, status: nextStatus } : j
                ),
                auditLogs: appendAuditLog(
                  prev,
                  prev.user.name,
                  role,
                  nextStatus === 'Active' ? 'Activated Journey' : 'Moved Journey to Library',
                  target?.title || journeyId
                ),
              };
            })
          }
          onToggleStep={(journeyId, stepId) =>
            setState((prev) => ({
              ...prev,
              journeys: prev.journeys.map((j) => {
                if (j.id !== journeyId) return j;
                const nextSteps = j.protocolSteps.map((s) =>
                  s.id === stepId ? { ...s, completed: !s.completed } : s
                );
                const completedCount = nextSteps.filter((s) => s.completed).length;
                const nextScore = Math.min(98, Math.max(45, Math.round(58 + (completedCount / Math.max(1, nextSteps.length)) * 36)));
                return {
                  ...j,
                  protocolSteps: nextSteps,
                  currentScore: nextScore,
                };
              }),
            }))
          }
          onTriggerExpertReview={(journeyId) =>
            setState((prev) => {
              const j = prev.journeys.find((item) => item.id === journeyId);
              return {
                ...prev,
                coachEscalated: true,
                journeys: prev.journeys.map((item) =>
                  item.id === journeyId ? { ...item, expertReviewTriggered: true } : item
                ),
                auditLogs: appendAuditLog(
                  prev,
                  prev.user.name,
                  role,
                  'Requested Expert Journey Review',
                  j?.title || journeyId
                ),
              };
            })
          }
          onCreateCustomJourney={({ title, domain, goalSummary, symptomOrTrigger }: { title: string; domain: LifeDomainKey; goalSummary: string; symptomOrTrigger: string }) =>
            setState((prev) => {
              const newJourney: LifeJourney = {
                id: `jrn-${Date.now()}`,
                domain,
                title,
                status: 'Active',
                goalSummary,
                riskLevel: 'Moderate',
                confidencePct: 84,
                rootCauseSummary: `Baseline intake flagged: ${symptomOrTrigger}. Pairing low-friction daily steps with 14-day reflection metrics.`,
                baselineScore: 66,
                currentScore: 72,
                targetScore: 88,
                nextAction: `Complete step 1 and log symptoms related to ${symptomOrTrigger.slice(0, 42)}.`,
                assignedSpecialist:
                  domain === 'pets'
                    ? 'Verified Veterinarian'
                    : domain === 'plants'
                      ? 'Horticulture Specialist'
                      : domain === 'nutrition'
                        ? 'Registered Dietitian'
                        : domain === 'finance' || domain === 'b2b'
                          ? 'Certified Advisor'
                          : 'Care Coordinator & Coach',
                expertReviewTriggered: false,
                protocolSteps: [
                  { id: `js-${Date.now()}-1`, label: 'Establish 7-day baseline telemetry & trigger log', cadence: 'Daily', completed: false },
                  { id: `js-${Date.now()}-2`, label: `Primary intervention targeting: ${symptomOrTrigger.slice(0, 48)}`, cadence: 'AM / Daily', completed: false },
                  { id: `js-${Date.now()}-3`, label: '14-day review & outcome adjustment', cadence: 'Biweekly', completed: false },
                ],
              };
              return {
                ...prev,
                journeys: [newJourney, ...prev.journeys],
                auditLogs: appendAuditLog(prev, prev.user.name, role, 'Created Custom Journey', `${domain}: ${title}`),
              };
            })
          }
          onNavigate={setActiveTab}
        />
      )}

      {activeTab === 'nutrition' && (
        <NutritionFitnessView
          meals={state.meals}
          workouts={state.workouts}
          activeDiets={state.activeDietPreferences}
          userAllergies={state.user.allergies}
          onToggleDiet={(diet) =>
            setState((prev) => ({
              ...prev,
              activeDietPreferences: prev.activeDietPreferences.includes(diet)
                ? prev.activeDietPreferences.filter((d) => d !== diet)
                : [...prev.activeDietPreferences, diet],
            }))
          }
          onAddMeal={(meal) =>
            setState((prev) => ({
              ...prev,
              meals: [{ ...meal, id: `meal-${Date.now()}` }, ...prev.meals],
              loyaltyPoints: prev.loyaltyPoints + 10,
            }))
          }
          onAddWorkout={(workout) =>
            setState((prev) => ({
              ...prev,
              workouts: [{ ...workout, id: `wk-${Date.now()}` }, ...prev.workouts],
              loyaltyPoints: prev.loyaltyPoints + 15,
            }))
          }
        />
      )}

      {activeTab === 'living' && (
        <LivingPetsPlantsView
          homeEnv={state.homeEnv}
          pets={state.pets}
          plants={state.plants}
          onToggleChore={(choreId) =>
            setState((prev) => ({
              ...prev,
              homeEnv: {
                ...prev.homeEnv,
                chores: prev.homeEnv.chores.map((c) =>
                  c.id === choreId ? { ...c, done: !c.done } : c
                ),
              },
            }))
          }
          onAddChore={(task, assignee) =>
            setState((prev) => ({
              ...prev,
              homeEnv: {
                ...prev.homeEnv,
                chores: [
                  { id: `ch-${Date.now()}`, task, assignee, due: 'This week', done: false },
                  ...prev.homeEnv.chores,
                ],
              },
            }))
          }
          onUpdateHomeEnv={(homeEnv) => setState((prev) => ({ ...prev, homeEnv }))}
          onUpdatePet={(petId, updater) =>
            setState((prev) => ({
              ...prev,
              pets: prev.pets.map((p) => (p.id === petId ? updater(p) : p)),
            }))
          }
          onWaterPlant={(plantId) =>
            setState((prev) => ({
              ...prev,
              plants: prev.plants.map((pl) =>
                pl.id === plantId ? applyPlantWatering(pl, '2026-11-23') : pl
              ),
            }))
          }
          onOpenExpertsForSpecialty={() => setActiveTab('experts')}
        />
      )}

      {activeTab === 'growth' && (
        <FinanceCareerB2bView
          budgetItems={state.budgetItems}
          careerApps={state.careerApplications}
          b2bModules={state.b2bModules}
          onAddBudgetItem={(item) =>
            setState((prev) => ({
              ...prev,
              budgetItems: [{ ...item, id: `fin-${Date.now()}` }, ...prev.budgetItems],
            }))
          }
          onAdvanceCareerStage={(appId, stage) =>
            setState((prev) => ({
              ...prev,
              careerApplications: prev.careerApplications.map((app) =>
                app.id === appId ? { ...app, stage } : app
              ),
            }))
          }
          onAddCareerApp={(app) =>
            setState((prev) => ({
              ...prev,
              careerApplications: [{ ...app, id: `car-${Date.now()}` }, ...prev.careerApplications],
            }))
          }
          onToggleB2bChecklist={(moduleKey, itemId) =>
            setState((prev) => ({
              ...prev,
              b2bModules: prev.b2bModules.map((mod) =>
                mod.key === moduleKey
                  ? {
                      ...mod,
                      checklist: mod.checklist.map((c) =>
                        c.id === itemId ? { ...c, done: !c.done } : c
                      ),
                    }
                  : mod
              ),
            }))
          }
        />
      )}

      {activeTab === 'experts' && (
        <ExpertsMarketplaceView
          experts={state.expertsDirectory}
          bookings={state.expertBookings}
          onBookExpert={(booking) =>
            setState((prev) => ({
              ...prev,
              expertBookings: [
                { ...booking, id: `bk-${Date.now()}`, status: 'Confirmed' },
                ...prev.expertBookings,
              ],
              loyaltyPoints: prev.loyaltyPoints + 25,
              auditLogs: appendAuditLog(
                prev,
                prev.user.name,
                role,
                'Booked Expert Consultation',
                `${booking.expertName} (${booking.modality})`
              ),
            }))
          }
          onUpdateBookingStatus={(bookingId, status) =>
            setState((prev) => ({
              ...prev,
              expertBookings: prev.expertBookings.map((b) =>
                b.id === bookingId ? { ...b, status } : b
              ),
            }))
          }
        />
      )}

      {activeTab === 'intake' && (
        <IntakeProfileView
          user={state.user}
          authSession={state.authSession}
          intake={state.intake}
          assessment={assessment}
          healthSafety={state.healthSafety}
          privacyConsent={state.privacyConsent}
          accountSettings={state.accountSettings}
          followerRequests={state.followerRequests}
          householdMembers={state.householdMembers}
          wearable={state.wearable}
          diaries={state.diaries}
          inventory={state.inventory}
          routineSteps={state.routineSteps}
          language={language}
          themeMode={themeMode}
          loyaltyPoints={state.loyaltyPoints}
          referralCode={state.referralCode}
          referralsInvited={state.referralsInvited}
          onUpdateIntake={(intake) => setState((prev) => ({ ...prev, intake }))}
          onAddDiary={(entry) =>
            setState((prev) => ({
              ...prev,
              diaries: [{ ...entry, id: `d-${Date.now()}` }, ...prev.diaries],
              loyaltyPoints: prev.loyaltyPoints + 15,
            }))
          }
          onAddInventory={(item) =>
            setState((prev) => ({
              ...prev,
              inventory: [{ ...item, id: `inv-${Date.now()}` }, ...prev.inventory],
            }))
          }
          onToggleWearable={(provider) =>
            setState((prev) => ({
              ...prev,
              wearable: {
                ...prev.wearable,
                provider,
                connected: true,
                lastSynced: new Date().toISOString().slice(0, 16),
              },
            }))
          }
          onUpdateHealthSafety={(healthSafety) => setState((prev) => ({ ...prev, healthSafety }))}
          onUpdatePrivacyConsent={(privacyConsent) => setState((prev) => ({ ...prev, privacyConsent }))}
          onUpdateAccountSettings={(accountSettings) => setState((prev) => ({ ...prev, accountSettings }))}
          onAddHouseholdMember={(member) =>
            setState((prev) => ({
              ...prev,
              householdMembers: [...prev.householdMembers, { ...member, id: `hh-${Date.now()}` }],
              auditLogs: appendAuditLog(prev, prev.user.name, role, 'Added Household Profile', `${member.name} (${member.relation})`),
            }))
          }
          onRemoveHouseholdMember={(memberId) =>
            setState((prev) => ({
              ...prev,
              householdMembers: prev.householdMembers.filter((m) => m.id !== memberId),
            }))
          }
          onUpdateUserProfile={(user) =>
            setState((prev) => ({
              ...prev,
              user,
              creators: prev.creators.map((c) =>
                c.handle === prev.user.username
                  ? {
                      ...c,
                      name: user.name,
                      handle: user.username,
                      bio: user.bio,
                      location: user.location,
                      avatarUrl: user.avatarUrl,
                      skinType: user.skinType,
                      hairType: user.hairType,
                      vibeWords: user.vibeWords || c.vibeWords,
                    }
                  : c
              ),
            }))
          }
          onToggleUserVibe={handleToggleUserVibe}
          onResolveFollowerRequest={(requestId, decision) =>
            setState((prev) => {
              const target = prev.followerRequests.find((r) => r.id === requestId);
              const newlyApproved = target && target.status === 'Pending' && decision === 'Approved';
              return {
                ...prev,
                followerRequests: prev.followerRequests.map((r) =>
                  r.id === requestId ? { ...r, status: decision } : r
                ),
                creators: newlyApproved
                  ? prev.creators.map((c) =>
                      c.handle === prev.user.username
                        ? { ...c, followersCount: c.followersCount + 1 }
                        : c
                    )
                  : prev.creators,
              };
            })
          }
          onToggleLanguage={() => setLanguage((l) => (l === 'en' ? 'hi' : 'en'))}
          onSelectThemeMode={setThemeMode}
          onOpenAuthModal={() => setAuthOpen(true)}
          onInviteReferral={(name, email) =>
            setState((prev) => ({
              ...prev,
              referralsInvited: [
                {
                  name,
                  email,
                  status: 'Pending',
                  reward: '+150 pts ($7.50 credit on first order)',
                },
                ...prev.referralsInvited,
              ],
            }))
          }
          onCreditReferral={(name) =>
            setState((prev) => {
              let awarded = false;
              const nextReferrals = prev.referralsInvited.map((r) => {
                if (r.name === name && r.status !== 'Reward Credited') {
                  awarded = true;
                  return {
                    ...r,
                    status: 'Reward Credited' as const,
                    reward: '+150 pts ($7.50 credit)',
                  };
                }
                return r;
              });
              return {
                ...prev,
                referralsInvited: nextReferrals,
                loyaltyPoints: awarded ? prev.loyaltyPoints + 150 : prev.loyaltyPoints,
              };
            })
          }
          onDeleteAccount={() => {
            localStorage.removeItem(STORAGE_KEY);
            fetch('/api/state', { method: 'DELETE' }).catch(() => {});
            setState({
              ...INITIAL_STATE,
              authSession: {
                signedIn: false,
                provider: 'Email',
                identifier: 'Deleted account',
                lastLoginAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
              },
              user: {
                ...INITIAL_STATE.user,
                name: 'Guest Member',
                username: '@guest',
                email: '',
                phone: '',
                bio: '',
              },
              diaries: [],
              progressEntries: [],
              orders: [],
            });
          }}
          onNavigate={setActiveTab}
          onResetDemo={() => {
            localStorage.removeItem(STORAGE_KEY);
            fetch('/api/state', { method: 'DELETE' }).catch(() => {});
            setState(INITIAL_STATE);
          }}
        />
      )}

      {activeTab === 'routine' && (
        <RoutineProtocolView
          steps={state.routineSteps}
          warnings={warnings}
          versions={state.protocolVersions}
          auditTrail={state.auditTrail}
          refills={refills}
          products={state.products}
          inventory={state.inventory}
          onToggleStep={handleToggleStep}
          onAddStep={(step) =>
            setState((prev) => ({
              ...prev,
              routineSteps: [...prev.routineSteps, { ...step, id: `rt-${Date.now()}` }],
            }))
          }
          onRemoveStep={(stepId) =>
            setState((prev) => ({
              ...prev,
              routineSteps: prev.routineSteps.filter((s) => s.id !== stepId),
            }))
          }
          onSubstituteStep={(stepId, newProd) =>
            setState((prev) => ({
              ...prev,
              routineSteps: prev.routineSteps.map((s) =>
                s.id === stepId
                  ? {
                      ...s,
                      productId: newProd.id,
                      productName: newProd.name,
                      actives: newProd.actives,
                      notes: `Substituted with ${newProd.brand} (${newProd.tier})`,
                    }
                  : s
              ),
            }))
          }
          onAddRefillToCart={(productId) => {
            const invItem = state.inventory.find((i) => i.id === productId);
            const matchedProd =
              state.products.find((p) => p.name.toLowerCase() === invItem?.name.toLowerCase()) ||
              state.products[2];
            if (matchedProd) {
              handleAddToCart(matchedProd.id, true, 45);
              setCartOpen(true);
            }
          }}
          onShareRoutineToFeed={handleShareRoutineToFeed}
        />
      )}

      {activeTab === 'progress' && (
        <ProgressDiaryView
          entries={state.progressEntries}
          onAddEntry={(entry) =>
            setState((prev) => ({
              ...prev,
              progressEntries: [{ ...entry, id: `prg-${Date.now()}` }, ...prev.progressEntries],
            }))
          }
          onUpdatePrivacy={(entryId, privacy, anonymous) =>
            setState((prev) => ({
              ...prev,
              progressEntries: prev.progressEntries.map((e) =>
                e.id === entryId ? { ...e, privacy, anonymous } : e
              ),
            }))
          }
          onShareEntryToFeed={handleShareProgressEntryToFeed}
        />
      )}

      {activeTab === 'ai' && (
        <AiCoachView
          messages={state.chatMessages}
          language={language}
          assessment={assessment}
          routineSteps={state.routineSteps}
          triggers={triggers}
          healthSafety={state.healthSafety}
          coachEscalated={state.coachEscalated}
          onAddMessage={(msg) =>
            setState((prev) => ({
              ...prev,
              chatMessages: [...prev.chatMessages, { ...msg, id: `msg-${Date.now()}-${Math.random()}` }],
            }))
          }
          onEscalateToCoach={(reason) =>
            setState((prev) => ({
              ...prev,
              coachEscalated: true,
              coachCases: prev.coachCases.map((c) =>
                c.clientName === prev.user.name ? { ...c, riskFlag: 'Clinician Escalation', notes: reason } : c
              ),
            }))
          }
          onToggleLanguage={() => setLanguage((l) => (l === 'en' ? 'hi' : 'en'))}
        />
      )}

      {activeTab === 'products' && (
        <ProductsStoreView
          products={state.products}
          assessment={assessment}
          healthSafety={state.healthSafety}
          allergies={state.user.allergies}
          units={state.accountSettings.units}
          subscriptionPlan={state.accountSettings.subscriptionPlan || 'Plus'}
          onSelectPlan={handleSelectPlan}
          orders={state.orders}
          subscriptions={state.subscriptions}
          loyaltyPoints={state.loyaltyPoints}
          referralCode={state.referralCode}
          onAddToCart={handleAddToCart}
          onUpdateSubscriptionStatus={(subId, status) =>
            setState((prev) => ({
              ...prev,
              subscriptions: prev.subscriptions.map((s) => (s.id === subId ? { ...s, status } : s)),
            }))
          }
          onOpenCart={() => setCartOpen(true)}
        />
      )}

      {activeTab === 'community' && (
        <CommunityMessagesView
          threads={state.directThreads}
          creators={state.creators}
          currentUserHandle={state.user.username}
          userVibes={state.user.vibeWords || ['Calm Barrier', 'Minimalist', 'Slow Ritual']}
          selectedThreadId={selectedThreadId}
          onSelectThread={setSelectedThreadId}
          joinedCircles={state.joinedCircles}
          onToggleJoinCircle={(circleName) =>
            setState((prev) => ({
              ...prev,
              joinedCircles: prev.joinedCircles.includes(circleName)
                ? prev.joinedCircles.filter((c) => c !== circleName)
                : [...prev.joinedCircles, circleName],
            }))
          }
          onConnectUser={handleConnectUser}
          onSendDirectMessage={(threadId, text, sharedCard) =>
            setState((prev) => ({
              ...prev,
              directThreads: prev.directThreads.map((t) =>
                t.id === threadId
                  ? {
                      ...t,
                      unreadCount: 0,
                      messages: [
                        ...t.messages,
                        {
                          id: `dm-${Date.now()}`,
                          sender: prev.user.name,
                          text,
                          timestamp: new Date().toTimeString().slice(0, 5),
                          read: true,
                          sharedCard,
                        },
                      ],
                    }
                  : t
              ),
            }))
          }
          onDeleteDirectMessage={(threadId, msgId) =>
            setState((prev) => ({
              ...prev,
              directThreads: prev.directThreads.map((t) =>
                t.id === threadId
                  ? { ...t, messages: t.messages.filter((m) => m.id !== msgId) }
                  : t
              ),
            }))
          }
          onToggleBlockThread={(threadId) =>
            setState((prev) => ({
              ...prev,
              directThreads: prev.directThreads.map((t) =>
                t.id === threadId ? { ...t, blocked: !t.blocked } : t
              ),
            }))
          }
          onNavigate={setActiveTab}
        />
      )}

      {activeTab === 'coach' && (
        <CoachWorkspaceView
          cases={state.coachCases}
          mayaAssessment={assessment}
          mayaRoutine={state.routineSteps}
          auditTrail={state.auditTrail}
          onCoachUpdateProtocol={(stepId, frequency, note) =>
            setState((prev) => {
              const step = prev.routineSteps.find((s) => s.id === stepId);
              const nextVerNum = prev.protocolVersions.length + 1;
              const newVer = `v1.${nextVerNum}`;
              return {
                ...prev,
                routineSteps: prev.routineSteps.map((s) =>
                  s.id === stepId ? { ...s, frequency, notes: note } : s
                ),
                protocolVersions: [
                  {
                    version: newVer,
                    updatedAt: new Date().toISOString().slice(0, 10),
                    updatedBy: 'Dr. Elena Rostova (Lead Coach)',
                    summary: `Adjusted ${step?.productName || 'step'} cadence to ${frequency}.`,
                    stepsCount: prev.routineSteps.length,
                  },
                  ...prev.protocolVersions,
                ],
                auditTrail: [
                  {
                    id: `aud-${Date.now()}`,
                    timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
                    actor: 'Dr. Elena Rostova (Coach)',
                    change: `Updated ${step?.productName || 'step'} frequency to "${frequency}" — ${note}`,
                  },
                  ...prev.auditTrail,
                ],
              };
            })
          }
          onUpdateCaseFlag={(caseId, riskFlag, notes) =>
            setState((prev) => ({
              ...prev,
              coachCases: prev.coachCases.map((c) => (c.id === caseId ? { ...c, riskFlag, notes } : c)),
            }))
          }
        />
      )}

      {activeTab === 'admin' && (
        <TrustAdminView
          moderationQueue={state.moderationQueue}
          adverseEvents={state.adverseEvents}
          activeBatchRecall={state.activeBatchRecall}
          featureFlags={state.featureFlags}
          auditLogs={state.auditLogs}
          workspaceType={state.accountSettings.workspaceType || 'Family Household'}
          onToggleFeatureFlag={(flag) =>
            setState((prev) => {
              const nextVal = !prev.featureFlags[flag];
              return {
                ...prev,
                featureFlags: { ...prev.featureFlags, [flag]: nextVal },
                auditLogs: appendAuditLog(
                  prev,
                  prev.user.name,
                  role,
                  nextVal ? 'Enabled Feature Flag' : 'Disabled Feature Flag',
                  flag
                ),
              };
            })
          }
          onModerationAction={(id, status) =>
            setState((prev) => ({
              ...prev,
              moderationQueue: prev.moderationQueue.map((m) => (m.id === id ? { ...m, status } : m)),
              auditLogs: appendAuditLog(prev, prev.user.name, role, `Moderation ${status}`, id),
            }))
          }
          onReportAdverseEvent={(report) =>
            setState((prev) => ({
              ...prev,
              adverseEvents: [
                {
                  ...report,
                  id: `ae-${Date.now()}`,
                  reportedAt: new Date().toISOString().slice(0, 10),
                  status: 'Under Review',
                },
                ...prev.adverseEvents,
              ],
            }))
          }
          onTriggerBatchNotice={() =>
            setState((prev) => ({
              ...prev,
              activeBatchRecall: {
                ...prev.activeBatchRecall,
                notifiedCount: prev.activeBatchRecall.notifiedCount + 1,
              },
              auditLogs: appendAuditLog(prev, prev.user.name, role, 'Sent Batch Safety Notice', prev.activeBatchRecall.batchCode),
            }))
          }
        />
      )}

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={state.cart}
        products={state.products}
        loyaltyPoints={state.loyaltyPoints}
        onUpdateQty={(productId, delta) =>
          setState((prev) => ({
            ...prev,
            cart: prev.cart
              .map((c) => (c.productId === productId ? { ...c, quantity: c.quantity + delta } : c))
              .filter((c) => c.quantity > 0),
          }))
        }
        onToggleSubscription={(productId) =>
          setState((prev) => ({
            ...prev,
            cart: prev.cart.map((c) =>
              c.productId === productId ? { ...c, isSubscription: !c.isSubscription } : c
            ),
          }))
        }
        onRemoveItem={(productId) =>
          setState((prev) => ({
            ...prev,
            cart: prev.cart.filter((c) => c.productId !== productId),
          }))
        }
        onCompleteOrder={handleCompleteOrder}
      />
      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        authSession={state.authSession}
        user={state.user}
        onCompleteAuth={({ session, userUpdates }) =>
          setState((prev) => ({
            ...prev,
            authSession: session,
            user: { ...prev.user, ...(userUpdates || {}) },
          }))
        }
        onSignOut={() =>
          setState((prev) => ({
            ...prev,
            authSession: {
              ...prev.authSession,
              signedIn: false,
            },
          }))
        }
      />
    </AppShell>
  );
}
