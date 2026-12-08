import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classifySkinProfile,
  detectIngredientConflicts,
  detectSymptomTriggers,
  predictRefillDates,
  triageSafetyMessage,
  calculateLoyaltyTier,
  checkProductSafetyForUser,
  extractHashtags,
  formatCompactCount,
  filterAndRankSocialFeed,
  findProfilesBySearchAndVibe,
  migrateSocialCreators,
  hydratePlatformState,
  validatePostMediaFile,
  getSafeUploadExtension,
  formatFileSize,
  MAX_MEDIA_FILE_BYTES,
  applyPregnancySafetyPolicy,
  formatWaterVolume,
  formatProductSizeLabel,
  formatUsernameHandle,
  validatePhoneOtpCode,
} from './careEngine';
import type {
  CommunityPost,
  HealthSafetyProfile,
  InventoryProduct,
  RoutineStep,
  SocialCreatorProfile,
  SymptomDiaryEntry,
} from '../types';

const baseHealth: HealthSafetyProfile = {
  retinoidCaution: false,
  medicalConditions: [],
  medications: [],
  knownIrritants: ['Fragrance'],
  clinicianReferralPreferred: true,
  emergencyContactConsent: true,
};

test('classifySkinProfile identifies Barrier-Stressed and calculates bounded scores', () => {
  const result = classifySkinProfile({
    skinType: 'Dry',
    hairType: 'Wavy & Fine',
    primaryConcerns: ['Dehydration', 'Tightness', 'Barrier redness'],
    sensitivityLevel: 'Moderate',
    barrierSymptoms: true,
    pigmentationConcern: false,
    scalpHairConcern: false,
    sleepHoursAvg: 7.5,
    stressLevel: 3,
    climate: 'Dry & Cool',
    budgetTier: 'Clean & Soft',
    currentStepsCount: 3,
    waterIntakeLiters: 2.2,
  });

  assert.equal(result.segment, 'Barrier-Stressed');
  assert.ok(result.readinessScore >= 35 && result.readinessScore <= 98);
  assert.ok(result.scores.hydration < 60);
  assert.equal(result.recommendedFocus.length, 3);
});

test('detectIngredientConflicts flags Retinoid + AHA in same routine and active precaution retinoid', () => {
  const steps: RoutineStep[] = [
    {
      id: 's1',
      period: 'evening',
      order: 1,
      title: 'Exfoliate',
      productName: 'Glycolic 8% Tonic',
      actives: ['Glycolic Acid (AHA)'],
      frequency: 'Daily',
      introductionWeek: 1,
      completedToday: false,
      notes: '',
    },
    {
      id: 's2',
      period: 'evening',
      order: 2,
      title: 'Treat',
      productName: 'Encapsulated Retinol 0.3%',
      actives: ['Retinol 0.3%'],
      frequency: 'Daily',
      introductionWeek: 2,
      completedToday: false,
      notes: '',
    },
  ];

  const warnings = detectIngredientConflicts(steps, { ...baseHealth, retinoidCaution: true });
  assert.ok(warnings.some((w) => w.id === 'warn-retinoid-caution'));
  assert.ok(warnings.some((w) => w.id === 'warn-ret-acid-evening'));

  const bakuchiolWarnings = detectIngredientConflicts(
    [
      steps[0],
      { ...steps[1], id: 's3', actives: ['Bakuchiol 1%', 'Azelaic Acid 8%'] },
    ],
    baseHealth
  );
  assert.ok(bakuchiolWarnings.some((w) => w.id === 'warn-azelaic-acid-evening'));
});

test('detectSymptomTriggers identifies low-sleep flares and severe clinical escalation', () => {
  const diaries: SymptomDiaryEntry[] = [
    {
      id: 'd1',
      date: '2026-11-20',
      dryness: 3,
      redness: 4,
      itching: 2,
      breakouts: 3,
      flaking: 1,
      oiliness: 2,
      scalpItch: 1,
      hairFall: 1,
      sleepHours: 5.5,
      stressLevel: 4,
      humidityPct: 40,
      newProductUsed: 'Glycolic 8% Tonic',
      notes: 'Flushed cheeks',
    },
    {
      id: 'd2',
      date: '2026-11-21',
      dryness: 3,
      redness: 3,
      itching: 1,
      breakouts: 3,
      flaking: 1,
      oiliness: 2,
      scalpItch: 1,
      hairFall: 1,
      sleepHours: 6.0,
      stressLevel: 4,
      notes: 'Tired',
    },
  ];

  const triggers = detectSymptomTriggers(diaries);
  assert.ok(triggers.some((t) => t.severity === 'clinical'));
  assert.ok(triggers.some((t) => t.id === 'trig-sleep-stress'));
  assert.ok(triggers.some((t) => t.id === 'trig-new-product'));
  assert.ok(triggers.some((t) => t.id === 'trig-stress-sebum'));
});

test('predictRefillDates flags critical and order-soon items accurately', () => {
  const inventory: InventoryProduct[] = [
    {
      id: 'inv1',
      name: 'Barrier Cream',
      brand: 'Solaia',
      category: 'Moisturizer',
      keyActives: ['Ceramides'],
      expiryDate: '2027-06-01',
      openedDate: '2026-09-01',
      usageFrequencyPerWeek: 14,
      estimatedDaysTotal: 60,
      daysUsed: 55,
      tolerance: 'Well Tolerated',
      patchTested: true,
      notes: '',
    },
  ];
  const predictions = predictRefillDates(inventory, '2026-11-23');
  assert.equal(predictions[0].daysRemaining, 5);
  assert.equal(predictions[0].status, 'Critical');
  assert.equal(predictions[0].estimatedRunOutDate, '2026-11-28');
});

test('triageSafetyMessage escalates acute swelling/blistering and precaution retinoid queries', () => {
  const acute = triageSafetyMessage('My cheeks are blistering and swollen after using a mask', baseHealth);
  assert.equal(acute.level, 'clinician_escalation');

  const caution = triageSafetyMessage('Can I layer retinol 0.3% tonight?', { ...baseHealth, retinoidCaution: true });
  assert.equal(caution.level, 'clinician_escalation');

  const routine = triageSafetyMessage('Should I apply hyaluronic acid on damp skin?', baseHealth);
  assert.equal(routine.level, 'routine');
});

test('calculateLoyaltyTier computes tier thresholds and credit value', () => {
  assert.equal(calculateLoyaltyTier(250).tier, 'Mineral');
  assert.equal(calculateLoyaltyTier(650).tier, 'Botanical');
  assert.equal(calculateLoyaltyTier(650).creditValueUsd, 30);
  assert.equal(calculateLoyaltyTier(1400).tier, 'Atelier');
});

test('checkProductSafetyForUser catches personal irritants and active precaution retinoid flags', () => {
  const safeRes = checkProductSafetyForUser(['Niacinamide 4%'], ['Aqua', 'Niacinamide', 'Glycerin'], baseHealth);
  assert.equal(safeRes.safe, true);
  assert.equal(safeRes.flags.length, 0);

  const flaggedRes = checkProductSafetyForUser(
    ['Retinol 0.3%'],
    ['Aqua', 'Parfum Fragrance'],
    { ...baseHealth, retinoidCaution: true }
  );
  assert.equal(flaggedRes.safe, false);
  assert.equal(flaggedRes.flags.length, 2);
});

test('social helpers extract hashtags, format counts, and filter/rank feed accurately', () => {
  assert.deepEqual(extractHashtags('Try #BarrierRepair with #CeramideLayering and #barrierrepair!'), [
    '#barrierrepair',
    '#ceramidelayering',
  ]);
  assert.equal(formatCompactCount(950), '950');
  assert.equal(formatCompactCount(1460), '1.5K');
  assert.equal(formatCompactCount(14200), '14.2K');

  const samplePosts: CommunityPost[] = [
    {
      id: 'p1',
      authorName: 'Dr. Elena',
      authorHandle: '@drelena_derm',
      authorRole: 'Dermatologist',
      anonymous: false,
      space: 'Skin barrier',
      postType: 'Tip',
      createdAt: '2h ago',
      content: 'Seal moisture #barrierrepair',
      hashtags: ['#barrierrepair'],
      reactions: { like: 10, love: 5, helpful: 40, relatable: 2 },
      saved: true,
      comments: [],
      reported: false,
    },
    {
      id: 'p2',
      authorName: 'Ananya',
      authorHandle: '@ananya_hair',
      authorRole: 'Member',
      anonymous: false,
      space: 'Scalp care',
      postType: 'Skin journey',
      createdAt: '4h ago',
      content: 'Scalp peptide progress #scalpcare',
      hashtags: ['#scalpcare'],
      reactions: { like: 4, love: 2, helpful: 8, relatable: 5 },
      saved: false,
      comments: [],
      reported: false,
    },
  ];

  const followingOnly = filterAndRankSocialFeed(samplePosts, {
    mode: 'following',
    spaceFilter: 'All',
    followingHandles: ['@ananya_hair'],
    query: '',
    userSegment: 'Barrier-Stressed',
  });
  assert.equal(followingOnly.length, 1);
  assert.equal(followingOnly[0].id, 'p2');

  const savedOnly = filterAndRankSocialFeed(samplePosts, {
    mode: 'saved',
    spaceFilter: 'All',
    followingHandles: [],
    query: '',
    userSegment: 'Barrier-Stressed',
  });
  assert.equal(savedOnly.length, 1);
  assert.equal(savedOnly[0].id, 'p1');

  const queryFiltered = filterAndRankSocialFeed(samplePosts, {
    mode: 'for_you',
    spaceFilter: 'All',
    followingHandles: [],
    query: '#scalpcare',
    userSegment: 'Barrier-Stressed',
  });
  assert.equal(queryFiltered.length, 1);
  assert.equal(queryFiltered[0].id, 'p2');
});

test('findProfilesBySearchAndVibe matches users by vibe word, handle/name query, and ranks shared vibes', () => {
  const sampleCreators: SocialCreatorProfile[] = [
    {
      handle: '@mayalin',
      name: 'Maya Lin',
      role: 'Member',
      avatarUrl: '',
      bio: 'Barrier rebuilding',
      skinType: 'Dry',
      hairType: 'Wavy & Fine',
      vibeWords: ['Calm Barrier', 'Minimalist'],
      followersCount: 184,
      followingCount: 3,
      postsCount: 9,
      verified: false,
    },
    {
      handle: '@rohan_m',
      name: 'Rohan Mehta',
      role: 'Member',
      avatarUrl: '',
      bio: 'Gentle azelaic pacing',
      skinType: 'Combination',
      hairType: 'Straight & Oily',
      vibeWords: ['Minimalist', 'Science-First'],
      followersCount: 310,
      followingCount: 42,
      postsCount: 14,
      verified: false,
    },
    {
      handle: '@ananya_hair',
      name: 'Ananya Verma',
      role: 'Member',
      avatarUrl: '',
      bio: 'Scalp recovery & sleep',
      skinType: 'Normal',
      hairType: 'Wavy & Fine',
      vibeWords: ['Scalp Care', 'Slow Ritual'],
      followersCount: 820,
      followingCount: 215,
      postsCount: 31,
      verified: false,
    },
  ];

  const byVibe = findProfilesBySearchAndVibe(sampleCreators, {
    currentUserHandle: '@mayalin',
    query: '',
    selectedVibe: 'Minimalist',
    userVibes: ['Calm Barrier', 'Minimalist'],
  });
  assert.equal(byVibe.length, 1);
  assert.equal(byVibe[0].handle, '@rohan_m');
  assert.deepEqual(byVibe[0].sharedVibes, ['Minimalist']);

  const byQuery = findProfilesBySearchAndVibe(sampleCreators, {
    currentUserHandle: '@mayalin',
    query: 'scalp',
    selectedVibe: null,
    userVibes: ['Calm Barrier'],
  });
  assert.equal(byQuery.length, 1);
  assert.equal(byQuery[0].handle, '@ananya_hair');
});

test('hydratePlatformState upgrades legacy saved creators lacking vibeWords and appends new seed members', () => {
  const baseCreators: SocialCreatorProfile[] = [
    {
      handle: '@mayalin',
      name: 'Maya Lin',
      role: 'Member',
      avatarUrl: '',
      bio: 'Barrier',
      skinType: 'Dry',
      hairType: 'Wavy & Fine',
      vibeWords: ['Calm Barrier', 'Minimalist'],
      followersCount: 184,
      followingCount: 3,
      postsCount: 9,
      verified: false,
    },
    {
      handle: '@drelena_derm',
      name: 'Dr. Elena Rostova',
      role: 'Dermatologist',
      avatarUrl: '',
      bio: 'Derm',
      skinType: 'Combination',
      hairType: 'Wavy & Fine',
      vibeWords: ['Science-First', 'Calm Barrier'],
      followersCount: 14200,
      followingCount: 94,
      postsCount: 168,
      verified: true,
    },
    {
      handle: '@rohan_m',
      name: 'Rohan Mehta',
      role: 'Member',
      avatarUrl: '',
      bio: 'Gentle pacing',
      skinType: 'Combination',
      hairType: 'Straight & Oily',
      vibeWords: ['Science-First', 'Minimalist'],
      followersCount: 312,
      followingCount: 48,
      postsCount: 17,
      verified: false,
    },
  ];

  const legacyCreators = [
    {
      handle: '@drelena_derm',
      name: 'Dr. Elena Rostova',
      role: 'Dermatologist' as const,
      avatarUrl: '',
      bio: 'Derm',
      skinType: 'Combination',
      hairType: 'Wavy & Fine',
      followersCount: 14205,
      followingCount: 94,
      postsCount: 168,
      verified: true,
    },
  ];

  const migrated = migrateSocialCreators(legacyCreators, baseCreators);
  assert.equal(migrated.length, 3);
  const elena = migrated.find((c) => c.handle === '@drelena_derm');
  assert.equal(elena?.followersCount, 14205);
  assert.deepEqual(elena?.vibeWords, ['Science-First', 'Calm Barrier']);
  assert.ok(migrated.some((c) => c.handle === '@rohan_m'));

  const baseState = {
    user: { name: 'Maya Lin', username: '@mayalin', vibeWords: ['Calm Barrier', 'Minimalist'] },
    creators: baseCreators,
    healthSafety: { retinoidCaution: false },
    privacyConsent: { profileVisibility: 'Followers' },
    wearable: { provider: 'Oura Ring', hrvMs: 54, recoveryStatus: 'Balanced' },
    intake: { skinType: 'Dry' },
    activeBatchRecall: { batchCode: 'AB-1' },
  };
  const hydrated = hydratePlatformState(
    {
      user: { name: 'Maya Lin', username: '@mayalin' },
      creators: legacyCreators,
    },
    baseState
  );
  assert.deepEqual(hydrated.user.vibeWords, ['Calm Barrier', 'Minimalist']);
  assert.ok(hydrated.creators.every((c) => Array.isArray(c.vibeWords) && c.vibeWords.length > 0));
});

test('validatePostMediaFile validates photo and video formats, size caps, and attachment limits', () => {
  const validPhoto = validatePostMediaFile({ name: 'cheek-checkin.png', type: 'image/png', size: 120_000 }, 0, 'image');
  assert.equal(validPhoto.valid, true);
  if (validPhoto.valid) {
    assert.equal(validPhoto.kind, 'image');
    assert.equal(validPhoto.ext, 'png');
  }

  const validVideo = validatePostMediaFile({ name: 'routine-demo.mp4', type: 'video/mp4', size: 4_200_000 }, 1, 'video');
  assert.equal(validVideo.valid, true);
  if (validVideo.valid) {
    assert.equal(validVideo.kind, 'video');
    assert.equal(validVideo.ext, 'mp4');
  }

  const wrongType = validatePostMediaFile({ name: 'notes.txt', type: 'text/plain', size: 1024 }, 0);
  assert.equal(wrongType.valid, false);

  const tooLarge = validatePostMediaFile(
    { name: 'huge.mp4', type: 'video/mp4', size: MAX_MEDIA_FILE_BYTES + 1 },
    0,
    'video'
  );
  assert.equal(tooLarge.valid, false);

  const tooMany = validatePostMediaFile({ name: 'fifth.jpg', type: 'image/jpeg', size: 2048 }, 4, 'image');
  assert.equal(tooMany.valid, false);

  const mismatch = validatePostMediaFile({ name: 'clip.webm', type: 'video/webm', size: 5000 }, 0, 'image');
  assert.equal(mismatch.valid, false);

  assert.deepEqual(getSafeUploadExtension('video/quicktime', 'video.mov'), { kind: 'video', ext: 'mov' });
  assert.equal(formatFileSize(512), '512 B');
  assert.equal(formatFileSize(1536), '2 KB');
  assert.equal(formatFileSize(3 * 1024 * 1024), '3.0 MB');
});

test('pediatricGentleMode flags adult acids and retinoids for child & family safety', () => {
  const pediatricHealth: HealthSafetyProfile = {
    ...baseHealth,
    pediatricGentleMode: true,
  };
  const steps: RoutineStep[] = [
    {
      id: 's-kid-1',
      period: 'evening',
      order: 1,
      title: 'Gentle Seal',
      productName: 'Ceramide Cream',
      actives: ['Ceramides', 'Panthenol'],
      frequency: 'Daily',
      introductionWeek: 1,
      completedToday: false,
      notes: '',
    },
    {
      id: 's-kid-2',
      period: 'weekly',
      order: 2,
      title: 'Acid Exfoliant',
      productName: 'Glycolic 8% Tonic',
      actives: ['Glycolic Acid (AHA)'],
      frequency: 'Weekly',
      introductionWeek: 1,
      completedToday: false,
      notes: '',
    },
  ];

  const warnings = detectIngredientConflicts(steps, pediatricHealth);
  assert.ok(warnings.some((w) => w.id === 'warn-pediatric-gentle'));

  const kidUnsafe = checkProductSafetyForUser(['Salicylic Acid 2%'], ['Aqua', 'Salicylic Acid'], pediatricHealth);
  assert.equal(kidUnsafe.safe, false);
  assert.ok(kidUnsafe.flags.some((f) => f.includes('Child & Pediatric Gentle Mode')));

  const kidSafe = checkProductSafetyForUser(['Ceramide NP', 'Panthenol 3%'], ['Aqua', 'Squalane'], pediatricHealth);
  assert.equal(kidSafe.safe, true);

  const triage = triageSafetyMessage('Can we use glycolic acid on my 7-year-old?', pediatricHealth);
  assert.equal(triage.level, 'clinician_escalation');
});

test('beauty allergies and pregnancy status enforce safety precautions', () => {
  const allergyCheck = checkProductSafetyForUser(
    ['Niacinamide 4%'],
    ['Aqua', 'Centella Asiatica'],
    baseHealth,
    ['Centella']
  );
  assert.equal(allergyCheck.safe, false);
  assert.ok(allergyCheck.flags.some((f) => f.includes('Beauty Profile allergy: Centella')));

  const steps: RoutineStep[] = [
    {
      id: 's-allergy',
      period: 'morning',
      order: 1,
      title: 'Calm Serum',
      productName: 'Centella Calm Serum',
      actives: ['Niacinamide 4%'],
      frequency: 'Daily',
      introductionWeek: 1,
      completedToday: false,
      notes: '',
    },
  ];
  const stepWarnings = detectIngredientConflicts(steps, baseHealth, ['Centella']);
  assert.ok(stepWarnings.some((w) => w.id === 'warn-irritant-s-allergy'));

  const updated = applyPregnancySafetyPolicy({ ...baseHealth, retinoidCaution: false }, 'Pregnant');
  assert.equal(updated.pregnancyStatus, 'Pregnant');
  assert.equal(updated.retinoidCaution, true);
});

test('account units, username handles, and phone OTP validation work accurately', () => {
  assert.equal(formatWaterVolume(2.1, 'metric'), '2.1 L');
  assert.equal(formatWaterVolume(2.0, 'imperial'), '68 fl oz');
  assert.equal(formatProductSizeLabel('200 ml / 6.7 fl oz', 'imperial'), '6.7 fl oz (200 ml)');
  assert.equal(formatUsernameHandle('  Maya Lin! '), '@mayalin');

  const badPhone = validatePhoneOtpCode('123', '482910', '482910');
  assert.equal(badPhone.valid, false);
  const badCode = validatePhoneOtpCode('+1 415 555 0194', '111111', '482910');
  assert.equal(badCode.valid, false);
  const goodOtp = validatePhoneOtpCode('+1 415 555 0194', '482910', '482910');
  assert.equal(goodOtp.valid, true);
});


