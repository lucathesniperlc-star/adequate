import type {
  CommunityPost,
  HealthSafetyProfile,
  IngredientWarning,
  IntakeQuestionnaire,
  InventoryProduct,
  PregnancyStatus,
  ProfileAssessment,
  ProfileSegment,
  RefillPrediction,
  RoutineStep,
  SocialCreatorProfile,
  SymptomDiaryEntry,
  TriggerInsight,
} from '../types';

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(val)));
}

export function classifySkinProfile(intake: IntakeQuestionnaire): ProfileAssessment {
  const concerns = intake.primaryConcerns.map((c) => c.toLowerCase());
  const hasBarrier =
    intake.barrierSymptoms ||
    concerns.some((c) => c.includes('barrier') || c.includes('dry') || c.includes('tight') || c.includes('flak'));
  const hasScalpHair =
    intake.scalpHairConcern ||
    concerns.some((c) => c.includes('scalp') || c.includes('hair') || c.includes('shedding'));
  const hasPigment =
    intake.pigmentationConcern ||
    concerns.some((c) => c.includes('pigment') || c.includes('dark spot') || c.includes('uneven'));
  const isSensitive =
    intake.sensitivityLevel === 'High' ||
    intake.skinType === 'Sensitive' ||
    concerns.some((c) => c.includes('redness') || c.includes('reactive'));

  let segment: ProfileSegment = 'Barrier-Stressed';
  if (hasScalpHair && !hasBarrier && !isSensitive) {
    segment = 'Scalp & Hair Repair';
  } else if (hasBarrier && intake.sensitivityLevel !== 'High') {
    segment = 'Barrier-Stressed';
  } else if (isSensitive) {
    segment = 'Sensitive & Reactive';
  } else if (hasPigment) {
    segment = 'Pigmentation-Prone';
  } else if (hasScalpHair) {
    segment = 'Scalp & Hair Repair';
  }

  const baseHydration =
    intake.skinType === 'Dry' ? 48 : intake.skinType === 'Oily' ? 74 : intake.skinType === 'Sensitive' ? 54 : 64;
  const hydration = clamp(
    baseHydration + (intake.waterIntakeLiters - 1.5) * 8 - (hasBarrier ? 12 : 0),
    25,
    95
  );
  const redness = clamp(
    (isSensitive ? 68 : 30) + (hasBarrier ? 14 : 0) + (intake.stressLevel - 3) * 6,
    10,
    95
  );
  const texture = clamp(62 - (intake.currentStepsCount > 5 ? 10 : 0) + (intake.sleepHoursAvg >= 7 ? 10 : -8), 25, 95);
  const pigmentation = clamp(hasPigment ? 66 : 26, 10, 95);
  const acneTendency = clamp(
    (intake.skinType === 'Oily' ? 62 : intake.skinType === 'Combination' ? 46 : 24) + (intake.stressLevel - 2) * 5,
    10,
    95
  );
  const scalpHealth = clamp(hasScalpHair ? 48 : 76, 20, 95);
  const hairStrength = clamp(hasScalpHair ? 52 : 78, 20, 95);

  const readinessScore = clamp(
    58 +
      (intake.sleepHoursAvg >= 7 ? 10 : -5) +
      (intake.waterIntakeLiters >= 2 ? 6 : 0) +
      (intake.currentStepsCount <= 4 ? 12 : -8) +
      (intake.sensitivityLevel === 'High' ? -6 : 6),
    35,
    98
  );

  const focusMap: Record<ProfileSegment, string[]> = {
    'Barrier-Stressed': ['Lipid replenishment (Ceramides 3:1:1)', 'Pause strong exfoliants for 14 days', 'Evening occlusive lock'],
    'Sensitive & Reactive': ['Fragrance-free calming humectants', 'Patch test every new step for 48h', 'Mineral UV shielding'],
    'Pigmentation-Prone': ['Morning antioxidant + broad-spectrum SPF', 'Gentle azelaic / niacinamide brightening', 'Melanin-trigger UV discipline'],
    'Scalp & Hair Repair': ['Microbiome-friendly scalp cleanse', 'Peptide & rosemary follicle serum', 'Low-tension thermal protection'],
  };

  const summaryMap: Record<ProfileSegment, string> = {
    'Barrier-Stressed':
      'Your stratum corneum shows signs of moisture loss and reactive tightness. Prioritizing lipid restoration before reintroducing actives will stabilize reactivity within 2–3 weeks.',
    'Sensitive & Reactive':
      'Heightened neuro-sensory reactivity benefits from minimal-ingredient layering, buffered actives, and strict avoidance of overlapping acids.',
    'Pigmentation-Prone':
      'Target uneven tone with steady tyrosinase-modulating actives paired with daily UV protection while keeping inflammation low.',
    'Scalp & Hair Repair':
      'Focusing on follicular circulation, balanced scalp sebum, and gentle tensile care supports stronger density across growth cycles.',
  };

  return {
    segment,
    readinessScore,
    scores: {
      hydration,
      redness,
      texture,
      pigmentation,
      acneTendency,
      scalpHealth,
      hairStrength,
    },
    summary: summaryMap[segment],
    recommendedFocus: focusMap[segment],
  };
}

export function detectIngredientConflicts(
  steps: RoutineStep[],
  healthProfile: HealthSafetyProfile,
  allergies: string[] = []
): IngredientWarning[] {
  const warnings: IngredientWarning[] = [];
  const periods: Array<RoutineStep['period']> = ['morning', 'evening', 'weekly', 'hair'];

  if (healthProfile.retinoidCaution) {
    const retinoidSteps = steps.filter((s) =>
      s.actives.some((a) => /retinol|retinoid|retinal|adapalene|tretinoin/i.test(a))
    );
    if (retinoidSteps.length > 0) {
      warnings.push({
        id: 'warn-retinoid-caution',
        severity: 'critical',
        title: 'Safety Precaution Alert: Retinoid Detected',
        detail: 'Retinoids are flagged under your Health & Safety active-precaution setting.',
        affectedStepIds: retinoidSteps.map((s) => s.id),
        substitutionHint: 'Substitute with Bakuchiol 1% or Azelaic Acid 10% for gentle cellular support.',
      });
    }
  }
  if (healthProfile.pediatricGentleMode) {
    const adultActiveSteps = steps.filter((s) =>
      s.actives.some((a) =>
        /retinol|retinoid|retinal|adapalene|tretinoin|bakuchiol|aha|bha|glycolic|salicylic|lactic|mandelic|benzoyl peroxide/i.test(
          a
        )
      )
    );
    if (adultActiveSteps.length > 0) {
      warnings.push({
        id: 'warn-pediatric-gentle',
        severity: 'critical',
        title: 'Child & Pediatric Gentle Mode Alert: Strong Active Detected',
        detail:
          'Exfoliating acids, retinoids, and harsh spot actives are flagged under Child & Pediatric Gentle Mode.',
        affectedStepIds: adultActiveSteps.map((s) => s.id),
        substitutionHint:
          'Use fragrance-free ceramide cream, colloidal oat cleanser, and non-nano zinc mineral SPF.',
      });
    }
  }

  for (const period of periods) {
    const periodSteps = steps.filter((s) => s.period === period);
    const hasRetinoid = periodSteps.filter((s) =>
      s.actives.some((a) => /retinol|retinoid|retinal|adapalene/i.test(a))
    );
    const hasExfoliant = periodSteps.filter((s) =>
      s.actives.some((a) => /aha|bha|glycolic|salicylic|lactic|mandelic|exfoliant/i.test(a))
    );

    if (hasRetinoid.length > 0 && hasExfoliant.length > 0) {
      warnings.push({
        id: `warn-ret-acid-${period}`,
        severity: 'critical',
        title: `Conflicting Actives in ${period === 'morning' ? 'Morning' : period === 'evening' ? 'Evening' : period} Routine`,
        detail: 'Combining a Retinoid with an AHA/BHA exfoliating acid in the same routine elevates barrier irritation risk.',
        affectedStepIds: [...hasRetinoid.map((s) => s.id), ...hasExfoliant.map((s) => s.id)],
        substitutionHint: 'Alternate nights (Mon/Thu Exfoliant, Tue/Fri Retinoid) or swap to PHAs.',
      });
    }

    const hasRenewalOrAzelaic = periodSteps.filter((s) =>
      s.actives.some((a) => /azelaic|bakuchiol/i.test(a))
    );
    if (hasRenewalOrAzelaic.length > 0 && hasExfoliant.length > 0) {
      warnings.push({
        id: `warn-azelaic-acid-${period}`,
        severity: 'warning',
        title: `Sensitizing Layering in ${period === 'morning' ? 'Morning' : period === 'evening' ? 'Evening' : period} Routine`,
        detail: 'Layering Glycolic/BHA exfoliants alongside Azelaic Acid or Bakuchiol in one session can provoke barrier stinging.',
        affectedStepIds: [...hasRenewalOrAzelaic.map((s) => s.id), ...hasExfoliant.map((s) => s.id)],
        substitutionHint: 'Use the AHA/BHA on non-renewal evenings or swap to a gentle weekly PHA mask.',
      });
    }

    const hasVitC = periodSteps.filter((s) =>
      s.actives.some((a) => /vitamin c|ascorbic/i.test(a))
    );
    const hasBenzoyl = periodSteps.filter((s) =>
      s.actives.some((a) => /benzoyl peroxide/i.test(a))
    );
    if (hasVitC.length > 0 && hasBenzoyl.length > 0) {
      warnings.push({
        id: `warn-vitc-bpo-${period}`,
        severity: 'warning',
        title: 'Oxidizing Active Pair Detected',
        detail: 'Benzoyl Peroxide can oxidize L-Ascorbic Acid (Vitamin C) when layered together, reducing efficacy.',
        affectedStepIds: [...hasVitC.map((s) => s.id), ...hasBenzoyl.map((s) => s.id)],
        substitutionHint: 'Keep Vitamin C in the morning and move Benzoyl Peroxide to evening or wash-off therapy.',
      });
    }

    if (hasExfoliant.length >= 2) {
      warnings.push({
        id: `warn-overexf-${period}`,
        severity: 'warning',
        title: 'Over-Exfoliation Risk',
        detail: `Multiple acid exfoliants (${hasExfoliant.length}) are scheduled in the same ${period} block.`,
        affectedStepIds: hasExfoliant.map((s) => s.id),
        substitutionHint: 'Retain one leave-on or weekly gentle acid and replace the second with Panthenol / Ceramides.',
      });
    }
  }

  const combinedBlocklist = Array.from(
    new Set([...healthProfile.knownIrritants, ...allergies].map((s) => s.trim()).filter(Boolean))
  );

  if (combinedBlocklist.length > 0) {
    for (const step of steps) {
      const hay = [...step.actives, step.productName].join(' ').toLowerCase();
      const matched = combinedBlocklist.find((term) => hay.includes(term.toLowerCase()));
      if (matched) {
        warnings.push({
          id: `warn-irritant-${step.id}`,
          severity: 'critical',
          title: `Known Irritant / Allergy Flagged: ${matched}`,
          detail: `"${step.productName}" matches "${matched}" from your Beauty Allergies & Health Irritants list.`,
          affectedStepIds: [step.id],
          substitutionHint: 'Remove or substitute with a fragrance-free, allergen-safe alternative.',
        });
      }
    }
  }

  return warnings;
}

export function detectSymptomTriggers(diaries: SymptomDiaryEntry[]): TriggerInsight[] {
  if (diaries.length === 0) return [];
  const insights: TriggerInsight[] = [];

  const severeEntries = diaries.filter(
    (d) => d.redness >= 4 || d.itching >= 4 || d.hairFall >= 4 || d.dryness >= 5
  );
  if (severeEntries.length > 0) {
    insights.push({
      id: 'trig-clinician',
      factor: 'Sustained High Symptom Intensity',
      correlation: `${severeEntries.length} recent log(s) show severe redness, itching, or shedding (>= 4/5).`,
      severity: 'clinical',
      recommendation: 'Pause active treatments and consider escalating to your Care Coach or Dermatologist.',
    });
  }

  const lowSleepHighFlare = diaries.filter((d) => d.sleepHours < 6.5 && (d.redness >= 3 || d.breakouts >= 3));
  if (lowSleepHighFlare.length >= 2) {
    insights.push({
      id: 'trig-sleep-stress',
      factor: 'Short Sleep & Cortisol Reactivity',
      correlation: `Flares co-occurred on ${lowSleepHighFlare.length} days with < 6.5h sleep.`,
      severity: 'warning',
      recommendation: 'Prioritize barrier-calming evening balm on nights following short sleep.',
    });
  }

  const productFlares = diaries.filter((d) => d.newProductUsed && (d.redness >= 3 || d.itching >= 3 || d.breakouts >= 3));
  if (productFlares.length > 0) {
    const prod = productFlares[0].newProductUsed;
    insights.push({
      id: 'trig-new-product',
      factor: `Recent Introduction: ${prod}`,
      correlation: `Irritation or breakouts spiked within 48h of introducing ${prod}.`,
      severity: 'warning',
      recommendation: 'Pause introduction for 7 days and perform a forearm patch test before resuming.',
    });
  }

  const stressSebumFlares = diaries.filter(
    (d) => d.stressLevel >= 4 && (d.breakouts >= 3 || d.oiliness >= 3)
  );
  if (stressSebumFlares.length >= 1) {
    insights.push({
      id: 'trig-stress-sebum',
      factor: 'High-Stress Sebum & Cortisol Shift',
      correlation: 'Breakouts or excess oiliness clustered during high-stress days (stress >= 4/5).',
      severity: 'info',
      recommendation: 'Use targeted 2% BHA spot care or lightweight niacinamide serum during elevated-stress weeks.',
    });
  }

  if (insights.length === 0) {
    insights.push({
      id: 'trig-stable',
      factor: 'Steady Barrier Tolerance',
      correlation: 'Logged symptoms remain mild across recent sleep, weather, and routine logs.',
      severity: 'info',
      recommendation: 'Maintain current cadence before introducing any new active step.',
    });
  }

  return insights;
}

export function predictRefillDates(inventory: InventoryProduct[], todayIso: string): RefillPrediction[] {
  const today = new Date(todayIso);
  return inventory.map((item) => {
    const daysRemaining = Math.max(0, item.estimatedDaysTotal - item.daysUsed);
    const runOut = new Date(today.getTime() + daysRemaining * 86400000);
    const estimatedRunOutDate = runOut.toISOString().slice(0, 10);
    const status: RefillPrediction['status'] =
      daysRemaining <= 7 ? 'Critical' : daysRemaining <= 16 ? 'Order Soon' : 'Healthy';
    return {
      productId: item.id,
      productName: item.name,
      daysRemaining,
      estimatedRunOutDate,
      status,
    };
  });
}

export function triageSafetyMessage(
  text: string,
  healthProfile: HealthSafetyProfile
): { level: 'routine' | 'coach_review' | 'clinician_escalation'; reason: string } {
  const lower = text.toLowerCase();
  const redFlags = [
    'blister',
    'swelling',
    'swollen',
    'hives',
    'trouble breathing',
    'oozing',
    'bleeding',
    'severe burn',
    'allergic shock',
    'eye pain',
  ];
  if (redFlags.some((flag) => lower.includes(flag))) {
    return {
      level: 'clinician_escalation',
      reason: 'Potential acute dermatological or allergic reaction detected. Recommend immediate discontinuation and clinician evaluation.',
    };
  }

  if (
    healthProfile.pediatricGentleMode &&
    /retinol|retinoid|tretinoin|glycolic|salicylic|aha|bha|peel/.test(lower)
  ) {
    return {
      level: 'clinician_escalation',
      reason: 'Child & Pediatric Gentle Mode flagged strong adult actives. Escalating for pediatric-safe guidance.',
    };
  }

  if (
    healthProfile.retinoidCaution &&
    /retinol|retinoid|tretinoin|isotretinoin|hydroquinone/.test(lower)
  ) {
    return {
      level: 'clinician_escalation',
      reason: 'Active precaution safety flag triggered for restricted topical active. Escalating for safe alternative protocol.',
    };
  }

  const coachFlags = ['stinging', 'peeling', 'rash', 'itching', 'irritated', 'hair loss', 'bald patch'];
  if (coachFlags.some((flag) => lower.includes(flag))) {
    return {
      level: 'coach_review',
      reason: 'Persistent sensitivity or shedding noted. Human coach review recommended to adjust active cadence.',
    };
  }

  return {
    level: 'routine',
    reason: 'Standard non-diagnostic skin, scalp, and routine inquiry.',
  };
}

export function calculateLoyaltyTier(points: number): {
  tier: 'Mineral' | 'Botanical' | 'Atelier';
  nextTierPoints: number;
  creditValueUsd: number;
} {
  const creditValueUsd = Math.floor(points / 100) * 5;
  if (points >= 1200) {
    return { tier: 'Atelier', nextTierPoints: 0, creditValueUsd };
  }
  if (points >= 500) {
    return { tier: 'Botanical', nextTierPoints: 1200 - points, creditValueUsd };
  }
  return { tier: 'Mineral', nextTierPoints: 500 - points, creditValueUsd };
}

export function checkProductSafetyForUser(
  actives: string[],
  inciList: string[],
  healthProfile: HealthSafetyProfile,
  allergies: string[] = []
): { safe: boolean; flags: string[] } {
  const flags: string[] = [];
  const combined = [...actives, ...inciList].map((s) => s.toLowerCase());

  if (
    healthProfile.pediatricGentleMode &&
    combined.some((item) =>
      /retinol|retinoid|retinal|adapalene|tretinoin|bakuchiol|glycolic|salicylic|lactic|aha|bha/.test(item)
    )
  ) {
    flags.push('Not recommended under Child & Pediatric Gentle Mode');
  }

  if (
    healthProfile.retinoidCaution &&
    combined.some((item) => /retinol|retinoid|retinal|adapalene|tretinoin/.test(item))
  ) {
    flags.push('Contains retinoid flagged under active safety precaution');
  }

  for (const irritant of healthProfile.knownIrritants) {
    const clean = irritant.trim().toLowerCase();
    if (!clean) continue;
    if (combined.some((item) => item.includes(clean))) {
      flags.push(`Matches personal irritant: ${irritant}`);
    }
  }

  for (const allergy of allergies) {
    const clean = allergy.trim().toLowerCase();
    if (!clean) continue;
    if (
      combined.some((item) => item.includes(clean)) &&
      !flags.some((f) => f.toLowerCase().includes(clean))
    ) {
      flags.push(`Matches Beauty Profile allergy: ${allergy}`);
    }
  }

  return { safe: flags.length === 0, flags };
}

export function extractHashtags(text: string): string[] {
  const matches = text.match(/#[a-zA-Z0-9_]+/g) || [];
  return Array.from(new Set(matches.map((tag) => tag.toLowerCase())));
}

export function formatCompactCount(count: number): string {
  if (count >= 1000000) {
    return `${(count / 1000000).toFixed(1).replace(/\.0$/, '')}M`;
  }
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1).replace(/\.0$/, '')}K`;
  }
  return String(count);
}

export function filterAndRankSocialFeed(
  posts: CommunityPost[],
  options: {
    mode: 'for_you' | 'following' | 'saved';
    spaceFilter: 'All' | CommunityPost['space'];
    followingHandles: string[];
    query: string;
    userSegment: ProfileSegment;
  }
): CommunityPost[] {
  const q = options.query.trim().toLowerCase();
  const segmentSpaces: Record<ProfileSegment, CommunityPost['space'][]> = {
    'Barrier-Stressed': ['Skin barrier', 'Sensitive skin', 'Kids & Family'],
    'Sensitive & Reactive': ['Sensitive skin', 'Skin barrier', 'Kids & Family'],
    'Pigmentation-Prone': ['Pigmentation', 'Skin barrier'],
    'Scalp & Hair Repair': ['Scalp care', 'Hair care'],
  };
  const preferredSpaces = segmentSpaces[options.userSegment] || [];

  const filtered = posts.filter((p) => {
    if (options.mode === 'following' && !options.followingHandles.includes(p.authorHandle)) {
      return false;
    }
    if (options.mode === 'saved' && !p.saved) {
      return false;
    }
    if (options.spaceFilter !== 'All' && p.space !== options.spaceFilter) {
      return false;
    }
    if (q) {
      const hay = [
        p.authorName,
        p.authorHandle,
        p.content,
        p.space,
        p.postType,
        p.taggedProduct || '',
        ...(p.hashtags || []),
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (options.mode !== 'for_you') return filtered;

  return [...filtered].sort((a, b) => {
    const scorePost = (post: CommunityPost) => {
      let score = 0;
      if (post.createdAt === 'Just now') score += 100;
      if (preferredSpaces.includes(post.space)) score += 20;
      if (options.followingHandles.includes(post.authorHandle)) score += 10;
      if (post.authorRole !== 'Member') score += 8;
      score += Math.min(25, Math.floor((post.reactions.helpful + post.reactions.love) / 10));
      return score;
    };
    return scorePost(b) - scorePost(a);
  });
}

export const VIBE_WORD_CATALOG = [
  'Calm Barrier',
  'Minimalist',
  'Slow Ritual',
  'Science-First',
  'Botanical',
  'Sensitive Soul',
  'Scalp Care',
  'Dewy Glow',
] as const;

export interface MatchedProfileResult extends SocialCreatorProfile {
  sharedVibes: string[];
  matchScore: number;
}

export function findProfilesBySearchAndVibe(
  creators: SocialCreatorProfile[],
  options: {
    currentUserHandle: string;
    query: string;
    selectedVibe: string | null;
    userVibes?: string[];
  }
): MatchedProfileResult[] {
  const q = options.query.trim().toLowerCase();
  const normalizedUserVibes = (options.userVibes || []).map((v) => v.toLowerCase());
  const selectedVibeLower = options.selectedVibe ? options.selectedVibe.toLowerCase() : null;

  return creators
    .filter((c) => c.handle !== options.currentUserHandle)
    .map((creator) => {
      const creatorVibes = creator.vibeWords || [];
      const sharedVibes = creatorVibes.filter((v) => normalizedUserVibes.includes(v.toLowerCase()));
      let score = sharedVibes.length * 15 + (creator.verified ? 8 : 0);

      if (q) {
        if (creator.name.toLowerCase().includes(q) || creator.handle.toLowerCase().includes(q)) {
          score += 40;
        } else if (creatorVibes.some((v) => v.toLowerCase().includes(q))) {
          score += 30;
        }
      }
      if (selectedVibeLower && creatorVibes.some((v) => v.toLowerCase() === selectedVibeLower)) {
        score += 25;
      }

      return {
        ...creator,
        sharedVibes,
        matchScore: score,
      };
    })
    .filter((creator) => {
      if (selectedVibeLower) {
        const hasVibe = (creator.vibeWords || []).some((v) => v.toLowerCase() === selectedVibeLower);
        if (!hasVibe) return false;
      }
      if (q) {
        const hay = [
          creator.name,
          creator.handle,
          creator.role,
          creator.bio,
          creator.skinType,
          creator.hairType,
          creator.location || '',
          creator.statusPrompt || '',
          ...(creator.vibeWords || []),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    })
    .sort((a, b) => b.matchScore - a.matchScore || b.followersCount - a.followersCount);
}

export function migrateSocialCreators(
  savedCreators: Partial<SocialCreatorProfile>[] | undefined,
  seedCreators: SocialCreatorProfile[]
): SocialCreatorProfile[] {
  if (!Array.isArray(savedCreators) || savedCreators.length === 0) {
    return seedCreators;
  }

  const seedByHandle = new Map(seedCreators.map((c) => [c.handle, c]));
  const seenHandles = new Set<string>();

  const upgraded: SocialCreatorProfile[] = savedCreators
    .filter((c): c is Partial<SocialCreatorProfile> & { handle: string } => Boolean(c && typeof c.handle === 'string'))
    .map((creator) => {
      seenHandles.add(creator.handle);
      const seed = seedByHandle.get(creator.handle);
      const fallbackVibes = seed?.vibeWords && seed.vibeWords.length > 0 ? seed.vibeWords : ['Calm Barrier'];
      const hasSavedVibes = Array.isArray(creator.vibeWords) && creator.vibeWords.length > 0;
      return {
        handle: creator.handle,
        name: creator.name || seed?.name || creator.handle,
        role: creator.role || seed?.role || 'Member',
        avatarUrl: creator.avatarUrl || seed?.avatarUrl || '',
        bio: creator.bio || seed?.bio || '',
        skinType: creator.skinType || seed?.skinType || 'Dry',
        hairType: creator.hairType || seed?.hairType || 'Wavy & Fine',
        vibeWords: hasSavedVibes ? creator.vibeWords! : fallbackVibes,
        location: creator.location ?? seed?.location,
        statusPrompt: creator.statusPrompt ?? seed?.statusPrompt,
        followersCount: typeof creator.followersCount === 'number' ? creator.followersCount : seed?.followersCount ?? 0,
        followingCount: typeof creator.followingCount === 'number' ? creator.followingCount : seed?.followingCount ?? 0,
        postsCount: typeof creator.postsCount === 'number' ? creator.postsCount : seed?.postsCount ?? 0,
        verified: typeof creator.verified === 'boolean' ? creator.verified : seed?.verified ?? false,
      };
    });

  for (const seed of seedCreators) {
    if (!seenHandles.has(seed.handle)) {
      upgraded.push(seed);
    }
  }

  return upgraded;
}

export function hydratePlatformState<
  T extends {
    user: { vibeWords?: string[] };
    creators: SocialCreatorProfile[];
  },
>(raw: unknown, baseState: T): T {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return baseState;
  }

  const incoming = raw as Partial<T> & Record<string, unknown>;
  const baseObj = baseState as unknown as Record<string, unknown>;
  const merged: Record<string, unknown> = { ...baseObj };

  for (const key of Object.keys(baseObj)) {
    const baseVal = baseObj[key];
    const inVal = incoming[key];
    if (inVal === undefined || inVal === null) continue;

    if (Array.isArray(baseVal)) {
      if (Array.isArray(inVal)) {
        merged[key] = inVal;
      }
    } else if (typeof baseVal === 'object' && baseVal !== null) {
      if (typeof inVal === 'object' && !Array.isArray(inVal)) {
        merged[key] = { ...(baseVal as Record<string, unknown>), ...(inVal as Record<string, unknown>) };
      }
    } else if (typeof inVal === typeof baseVal) {
      merged[key] = inVal;
    }
  }

  const incomingUser =
    incoming.user && typeof incoming.user === 'object' ? (incoming.user as T['user']) : undefined;
  const userVibes =
    Array.isArray(incomingUser?.vibeWords) && incomingUser.vibeWords.length > 0
      ? incomingUser.vibeWords
      : baseState.user.vibeWords;

  merged.user = {
    ...baseState.user,
    ...(incomingUser || {}),
    vibeWords: userVibes,
  };

  merged.creators = migrateSocialCreators(
    Array.isArray(incoming.creators) ? (incoming.creators as Partial<SocialCreatorProfile>[]) : undefined,
    baseState.creators
  );

  const mergedRecord = merged as Record<string, Record<string, unknown>>;
  if (mergedRecord.healthSafety) {
    if (typeof mergedRecord.healthSafety.retinoidCaution !== 'boolean') {
      mergedRecord.healthSafety = {
        ...mergedRecord.healthSafety,
        retinoidCaution: Boolean(mergedRecord.healthSafety.pregnantOrNursing),
      };
    }
    if (typeof mergedRecord.healthSafety.pediatricGentleMode !== 'boolean') {
      mergedRecord.healthSafety = {
        ...mergedRecord.healthSafety,
        pediatricGentleMode: false,
      };
    }
    if (typeof mergedRecord.healthSafety.pregnancyStatus !== 'string') {
      mergedRecord.healthSafety = {
        ...mergedRecord.healthSafety,
        pregnancyStatus: mergedRecord.healthSafety.retinoidCaution ? 'Pregnant' : 'Not applicable',
      };
    }
  }
  if (mergedRecord.accountSettings && baseObj.accountSettings) {
    const baseAcct = baseObj.accountSettings as Record<string, unknown>;
    const baseNotifs = (baseAcct.notifications || {}) as Record<string, unknown>;
    const inNotifs = (mergedRecord.accountSettings.notifications || {}) as Record<string, unknown>;
    mergedRecord.accountSettings = {
      ...baseAcct,
      ...mergedRecord.accountSettings,
      notifications: { ...baseNotifs, ...inNotifs },
    };
  }
  if (mergedRecord.homeEnv && baseObj.homeEnv) {
    const baseHome = baseObj.homeEnv as Record<string, unknown>;
    mergedRecord.homeEnv = {
      ...baseHome,
      ...mergedRecord.homeEnv,
      chores: Array.isArray(mergedRecord.homeEnv.chores)
        ? mergedRecord.homeEnv.chores
        : baseHome.chores,
    };
  }
  if (mergedRecord.featureFlags && baseObj.featureFlags) {
    mergedRecord.featureFlags = {
      ...(baseObj.featureFlags as Record<string, unknown>),
      ...mergedRecord.featureFlags,
    };
  }
  if (mergedRecord.authSession && baseObj.authSession) {
    mergedRecord.authSession = {
      ...(baseObj.authSession as Record<string, unknown>),
      ...mergedRecord.authSession,
    };
  }
  if (mergedRecord.privacyConsent && baseObj.privacyConsent) {
    mergedRecord.privacyConsent = {
      ...(baseObj.privacyConsent as Record<string, unknown>),
      ...mergedRecord.privacyConsent,
    };
  }
  if (mergedRecord.wearable) {
    const baseWearable = (baseObj.wearable || {}) as Record<string, unknown>;
    if (typeof mergedRecord.wearable.hrvMs !== 'number') {
      mergedRecord.wearable.hrvMs = baseWearable.hrvMs ?? 54;
    }
    if (typeof mergedRecord.wearable.recoveryStatus !== 'string') {
      mergedRecord.wearable.recoveryStatus = baseWearable.recoveryStatus ?? 'Balanced';
    }
  }

  return merged as T;
}

export const MAX_MEDIA_FILE_BYTES = 25 * 1024 * 1024;
export const MAX_MEDIA_ATTACHMENTS = 4;

export const ALLOWED_IMAGE_MIME_EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

export const ALLOWED_VIDEO_MIME_EXTENSIONS: Record<string, string> = {
  'video/mp4': 'mp4',
  'video/webm': 'webm',
  'video/quicktime': 'mov',
  'video/x-m4v': 'm4v',
};

export function getSafeUploadExtension(mimeType: string, fileName: string): { kind: 'image' | 'video'; ext: string } | null {
  const normalizedMime = mimeType.toLowerCase().split(';')[0].trim();
  if (ALLOWED_IMAGE_MIME_EXTENSIONS[normalizedMime]) {
    return { kind: 'image', ext: ALLOWED_IMAGE_MIME_EXTENSIONS[normalizedMime] };
  }
  if (ALLOWED_VIDEO_MIME_EXTENSIONS[normalizedMime]) {
    return { kind: 'video', ext: ALLOWED_VIDEO_MIME_EXTENSIONS[normalizedMime] };
  }

  const extMatch = fileName.toLowerCase().match(/\.([a-z0-9]+)$/);
  const ext = extMatch?.[1];
  if (ext && ['jpg', 'jpeg', 'png', 'webp', 'gif'].includes(ext)) {
    return { kind: 'image', ext: ext === 'jpeg' ? 'jpg' : ext };
  }
  if (ext && ['mp4', 'webm', 'mov', 'm4v'].includes(ext)) {
    return { kind: 'video', ext };
  }
  return null;
}

export function validatePostMediaFile(
  file: { name: string; type: string; size: number },
  existingCount: number,
  expectedKind?: 'image' | 'video'
): { valid: true; kind: 'image' | 'video'; ext: string } | { valid: false; error: string } {
  if (existingCount >= MAX_MEDIA_ATTACHMENTS) {
    return {
      valid: false,
      error: `You can attach up to ${MAX_MEDIA_ATTACHMENTS} photos or videos per post.`,
    };
  }

  if (file.size <= 0) {
    return { valid: false, error: `"${file.name}" appears to be empty.` };
  }

  if (file.size > MAX_MEDIA_FILE_BYTES) {
    return {
      valid: false,
      error: `"${file.name}" exceeds the 25 MB upload limit (${formatFileSize(file.size)}).`,
    };
  }

  const resolved = getSafeUploadExtension(file.type, file.name);
  if (!resolved) {
    return {
      valid: false,
      error: `"${file.name}" is not a supported photo (JPG, PNG, WebP, GIF) or video (MP4, WebM, MOV) format.`,
    };
  }

  if (expectedKind && resolved.kind !== expectedKind) {
    return {
      valid: false,
      error:
        expectedKind === 'image'
          ? `"${file.name}" is a video file. Use Upload Video to attach it.`
          : `"${file.name}" is an image file. Use Upload Photo to attach it.`,
    };
  }

  return { valid: true, kind: resolved.kind, ext: resolved.ext };
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function applyPregnancySafetyPolicy(
  healthProfile: HealthSafetyProfile,
  status: PregnancyStatus
): HealthSafetyProfile {
  const requiresRetinoidCaution = status === 'Pregnant' || status === 'Nursing';
  return {
    ...healthProfile,
    pregnancyStatus: status,
    retinoidCaution: requiresRetinoidCaution ? true : healthProfile.retinoidCaution,
  };
}

export function formatWaterVolume(liters: number, units: 'metric' | 'imperial'): string {
  if (units === 'imperial') {
    const flOz = Math.round(liters * 33.814);
    return `${flOz} fl oz`;
  }
  return `${liters.toFixed(1)} L`;
}

export function formatProductSizeLabel(sizeLabel: string, units: 'metric' | 'imperial'): string {
  const match = sizeLabel.match(/([\d.]+)\s*ml\s*\/\s*([\d.]+)\s*fl oz/i);
  if (!match) return sizeLabel;
  return units === 'imperial' ? `${match[2]} fl oz (${match[1]} ml)` : `${match[1]} ml (${match[2]} fl oz)`;
}

export function formatUsernameHandle(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/^@+/, '')
    .replace(/[^a-z0-9_]/g, '');
  return cleaned ? `@${cleaned}` : '@member';
}

export function validatePhoneOtpCode(
  phone: string,
  enteredOtp: string,
  expectedOtp: string
): { valid: true; normalizedPhone: string } | { valid: false; error: string } {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 7) {
    return { valid: false, error: 'Enter a valid phone number with at least 7 digits.' };
  }
  const cleanCode = enteredOtp.replace(/\s+/g, '');
  if (!/^\d{6}$/.test(cleanCode)) {
    return { valid: false, error: 'Enter the 6-digit verification code sent to your phone.' };
  }
  if (cleanCode !== expectedOtp) {
    return { valid: false, error: 'Verification code does not match. Check the code and try again.' };
  }
  return { valid: true, normalizedPhone: phone.trim() };
}

