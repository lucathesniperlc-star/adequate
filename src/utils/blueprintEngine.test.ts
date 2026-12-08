import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyPlantWatering,
  calculateFinanceSummary,
  calculateWellbeingComposite,
  evaluatePetSymptomUrgency,
  filterAndFlagMeals,
  filterExpertsDirectory,
} from './blueprintEngine';
import type {
  ExpertListing,
  FinanceBudgetItem,
  HomeEnvironmentMetrics,
  LifeJourney,
  MealLogEntry,
  PetProfile,
  PlantProfile,
} from '../types';

test('calculateWellbeingComposite blends readiness, journey protocol completion, home, and nutrition', () => {
  const journeys: LifeJourney[] = [
    {
      id: 'j1',
      title: 'Skin Barrier',
      domain: 'beauty',
      goalSummary: 'Calm cheeks',
      status: 'Active',
      riskLevel: 'Low',
      confidencePct: 90,
      rootCauseSummary: 'Dry indoor heating',
      baselineScore: 52,
      currentScore: 78,
      targetScore: 88,
      nextAction: 'Apply ceramides',
      assignedSpecialist: 'Dr. Elena Rostova',
      expertReviewTriggered: false,
      protocolSteps: [
        { id: 's1', label: 'AM Cream', cadence: 'Daily', completed: true },
        { id: 's2', label: 'PM Seal', cadence: 'Daily', completed: false },
      ],
    },
  ];
  const homeEnv: HomeEnvironmentMetrics = {
    indoorAqi: 28,
    humidityPct: 48,
    pm25UgM3: 6.2,
    waterTdsPpm: 110,
    sleepTempC: 19,
    ergonomicsScore: 86,
    cleaningAllergenSafe: true,
    babyToddlerMode: false,
    chores: [],
  };
  const meals: MealLogEntry[] = [
    {
      id: 'm1',
      time: '08:30',
      name: 'Greek Yogurt & Chia',
      calories: 380,
      proteinG: 26,
      carbsG: 34,
      fatG: 14,
      fiberG: 9,
      allergens: ['Dairy'],
      tags: ['Vegetarian', 'Gluten-Free'],
      postMealGlucoseMgDl: 104,
    },
  ];

  const result = calculateWellbeingComposite(82, journeys, homeEnv, meals);
  assert.equal(result.activeJourneysCount, 1);
  assert.equal(result.protocolCompletionPct, 50);
  assert.ok(result.compositeScore >= 70 && result.compositeScore <= 95);
  assert.ok(result.homeScore >= 85);
});

test('filterAndFlagMeals filters by dietary tags and catches user allergen conflicts', () => {
  const meals: MealLogEntry[] = [
    {
      id: 'm-veg',
      time: '12:30',
      name: 'Quinoa Bowl with Almonds',
      calories: 520,
      proteinG: 22,
      carbsG: 56,
      fatG: 20,
      fiberG: 11,
      allergens: ['Tree Nuts (Almonds)'],
      tags: ['Vegan', 'Vegetarian', 'Gluten-Free', 'Dairy-Free'],
      postMealGlucoseMgDl: 112,
    },
    {
      id: 'm-jain',
      time: '19:15',
      name: 'Jain Moong Dal Khichdi',
      calories: 440,
      proteinG: 18,
      carbsG: 62,
      fatG: 10,
      fiberG: 10,
      allergens: [],
      tags: ['Vegetarian', 'Jain', 'Gluten-Free', 'Nut-Free'],
      postMealGlucoseMgDl: 108,
    },
  ];

  const res = filterAndFlagMeals(meals, ['Jain'], ['Almonds', 'Shellfish']);
  assert.equal(res.matchingMeals.length, 1);
  assert.equal(res.matchingMeals[0].id, 'm-jain');
  assert.deepEqual(res.flaggedAllergensByMealId['m-veg'], ['Tree Nuts (Almonds)']);
  assert.equal(res.flaggedAllergensByMealId['m-jain'], undefined);
  assert.equal(res.dailyTotals.calories, 440);
  assert.equal(res.dailyTotals.avgPostMealGlucoseMgDl, 108);
});

test('evaluatePetSymptomUrgency escalates red-flag toxins vs 24h monitor vs routine', () => {
  const urgent = evaluatePetSymptomUrgency('Ate dark chocolate and is breathing fast', 'Dog');
  assert.equal(urgent.urgencyLevel, 'Urgent Vet');

  const monitor = evaluatePetSymptomUrgency('Mild limp on right paw after park run', 'Dog');
  assert.equal(monitor.urgencyLevel, 'Monitor 24h');

  const routine = evaluatePetSymptomUrgency('Annual wellness weigh-in complete', 'Cat');
  assert.equal(routine.urgencyLevel, 'Routine');
});

test('applyPlantWatering boosts soil moisture and restores Needs Water to Thriving while preserving pest flags', () => {
  const dryPlant: PlantProfile = {
    id: 'pl-1',
    nickname: 'Monstera Deliciosa',
    species: 'Monstera deliciosa',
    location: 'Living Room East Window',
    potSize: '24 cm terracotta',
    soilMix: 'Aroid chunky bark',
    lightLux: 1450,
    soilMoisturePct: 22,
    wateringIntervalDays: 7,
    lastWateredDate: '2026-11-15',
    healthStatus: 'Needs Water',
  };
  const watered = applyPlantWatering(dryPlant, '2026-11-23');
  assert.equal(watered.lastWateredDate, '2026-11-23');
  assert.ok(watered.soilMoisturePct >= 62);
  assert.equal(watered.healthStatus, 'Thriving');

  const pestPlant: PlantProfile = { ...dryPlant, healthStatus: 'Pest / Leaf Spot' };
  const wateredPest = applyPlantWatering(pestPlant, '2026-11-23');
  assert.equal(wateredPest.healthStatus, 'Pest / Leaf Spot');
});

test('calculateFinanceSummary computes cashflow, savings rate, and runway accurately', () => {
  const items: FinanceBudgetItem[] = [
    { id: 'f1', category: 'Salary & Consulting', type: 'Income', monthlyAmount: 8000 },
    { id: 'f2', category: 'Housing & Groceries', type: 'Essential', monthlyAmount: 3200 },
    { id: 'f3', category: 'Dining & Travel', type: 'Discretionary', monthlyAmount: 800 },
    { id: 'f4', category: 'Index SIP & Emergency', type: 'Savings / SIP', monthlyAmount: 2400 },
  ];
  const summary = calculateFinanceSummary(items);
  assert.equal(summary.totalIncome, 8000);
  assert.equal(summary.totalExpenses, 4000);
  assert.equal(summary.totalSavings, 2400);
  assert.equal(summary.netCashflow, 1600);
  assert.equal(summary.savingsRatePct, 50);
  assert.equal(summary.runwayMonthsEst, 4.5);
});

test('filterExpertsDirectory filters by specialty, language, and search query', () => {
  const experts: ExpertListing[] = [
    {
      id: 'exp-1',
      name: 'Dr. Elena Rostova',
      title: 'Board-Certified Dermatologist',
      specialty: 'Dermatologist',
      languages: ['English', 'Russian'],
      location: 'Seattle, WA',
      rating: 4.9,
      reviewsCount: 240,
      rateUsd: 85,
      nextAvailable: 'Thu 10:00 AM',
      modalities: ['Video', 'Async'],
      verifiedCredential: 'AAD Board Certified',
    },
    {
      id: 'exp-2',
      name: 'Dr. Aarav Kulkarni',
      title: 'Integrative Small-Animal Veterinarian',
      specialty: 'Veterinarian',
      languages: ['English', 'Hindi'],
      location: 'Bengaluru / Remote',
      rating: 4.9,
      reviewsCount: 118,
      rateUsd: 45,
      nextAvailable: 'Today 4:30 PM',
      modalities: ['Video', 'Chat'],
      verifiedCredential: 'VCI Licensed DVM',
    },
  ];

  const bySpec = filterExpertsDirectory(experts, { query: '', specialty: 'Veterinarian', language: 'All' });
  assert.equal(bySpec.length, 1);
  assert.equal(bySpec[0].id, 'exp-2');

  const byLangAndQuery = filterExpertsDirectory(experts, { query: 'dvm', specialty: 'All', language: 'Hindi' });
  assert.equal(byLangAndQuery.length, 1);
  assert.equal(byLangAndQuery[0].name, 'Dr. Aarav Kulkarni');
});
