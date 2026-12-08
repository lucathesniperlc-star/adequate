import type {
  DietPreferenceTag,
  ExpertListing,
  FinanceBudgetItem,
  HomeEnvironmentMetrics,
  LifeJourney,
  MealLogEntry,
  PetProfile,
  PlantProfile,
} from '../types';

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(val)));
}

export interface WellbeingCompositeResult {
  compositeScore: number;
  activeJourneysCount: number;
  protocolCompletionPct: number;
  homeScore: number;
  nutritionBalanceScore: number;
  summary: string;
}

export function calculateWellbeingComposite(
  readinessScore: number,
  journeys: LifeJourney[],
  homeEnv: HomeEnvironmentMetrics,
  meals: MealLogEntry[]
): WellbeingCompositeResult {
  const activeJourneys = journeys.filter((j) => j.status === 'Active');
  const allSteps = activeJourneys.flatMap((j) => j.protocolSteps);
  const completedSteps = allSteps.filter((s) => s.completed).length;
  const protocolCompletionPct = allSteps.length > 0 ? Math.round((completedSteps / allSteps.length) * 100) : 70;

  const avgJourneyScore =
    activeJourneys.length > 0
      ? activeJourneys.reduce((sum, j) => sum + j.currentScore, 0) / activeJourneys.length
      : readinessScore;

  const aqiPenalty = homeEnv.indoorAqi > 100 ? 20 : homeEnv.indoorAqi > 50 ? 8 : 0;
  const homeScore = clamp(
    (homeEnv.ergonomicsScore + (100 - aqiPenalty) + (homeEnv.cleaningAllergenSafe ? 92 : 65)) / 3,
    30,
    99
  );

  const totalProtein = meals.reduce((sum, m) => sum + m.proteinG, 0);
  const totalFiber = meals.reduce((sum, m) => sum + m.fiberG, 0);
  const nutritionBalanceScore =
    meals.length === 0
      ? 68
      : clamp(55 + Math.min(25, totalProtein / 3) + Math.min(20, totalFiber * 0.8), 35, 98);

  const compositeScore = clamp(
    readinessScore * 0.35 + avgJourneyScore * 0.3 + homeScore * 0.15 + nutritionBalanceScore * 0.2,
    25,
    99
  );

  const summary =
    compositeScore >= 80
      ? 'High momentum across active care journeys, daily nutrition, and indoor environment.'
      : compositeScore >= 65
        ? 'Steady multi-domain balance. Completing one remaining protocol step boosts readiness.'
        : 'Elevated strain detected across logs — prioritize sleep recovery and gentle steps today.';

  return {
    compositeScore,
    activeJourneysCount: activeJourneys.length,
    protocolCompletionPct,
    homeScore,
    nutritionBalanceScore,
    summary,
  };
}

export interface MealFilterResult {
  matchingMeals: MealLogEntry[];
  flaggedAllergensByMealId: Record<string, string[]>;
  dailyTotals: {
    calories: number;
    proteinG: number;
    carbsG: number;
    fatG: number;
    fiberG: number;
    avgPostMealGlucoseMgDl: number | null;
  };
}

export function filterAndFlagMeals(
  meals: MealLogEntry[],
  activeDiets: DietPreferenceTag[],
  userAllergies: string[]
): MealFilterResult {
  const normalizedAllergies = userAllergies.map((a) => a.trim().toLowerCase()).filter(Boolean);
  const matchingMeals =
    activeDiets.length === 0
      ? meals
      : meals.filter((meal) => activeDiets.every((diet) => meal.tags.includes(diet)));

  const flaggedAllergensByMealId: Record<string, string[]> = {};
  for (const meal of meals) {
    const conflicts = meal.allergens.filter((allergen) => {
      const lower = allergen.trim().toLowerCase();
      return normalizedAllergies.some((ua) => lower.includes(ua) || ua.includes(lower));
    });
    if (conflicts.length > 0) {
      flaggedAllergensByMealId[meal.id] = conflicts;
    }
  }

  const dailyTotals = matchingMeals.reduce(
    (acc, meal) => ({
      calories: acc.calories + meal.calories,
      proteinG: acc.proteinG + meal.proteinG,
      carbsG: acc.carbsG + meal.carbsG,
      fatG: acc.fatG + meal.fatG,
      fiberG: acc.fiberG + meal.fiberG,
      avgPostMealGlucoseMgDl: null as number | null,
    }),
    { calories: 0, proteinG: 0, carbsG: 0, fatG: 0, fiberG: 0, avgPostMealGlucoseMgDl: null as number | null }
  );

  const glucoseReadings = matchingMeals
    .map((m) => m.postMealGlucoseMgDl)
    .filter((v): v is number => typeof v === 'number' && v > 0);
  if (glucoseReadings.length > 0) {
    dailyTotals.avgPostMealGlucoseMgDl = Math.round(
      glucoseReadings.reduce((s, v) => s + v, 0) / glucoseReadings.length
    );
  }

  return {
    matchingMeals,
    flaggedAllergensByMealId,
    dailyTotals,
  };
}

export function evaluatePetSymptomUrgency(
  symptomText: string,
  species: PetProfile['species']
): { urgencyLevel: PetProfile['urgencyLevel']; guidance: string } {
  const lower = symptomText.trim().toLowerCase();
  if (!lower) {
    return {
      urgencyLevel: 'Routine',
      guidance: `Keep ${species.toLowerCase()} hydration, walks, and scheduled preventive doses on track.`,
    };
  }

  const urgentRedFlags = [
    'breathing',
    'seizure',
    'collapse',
    'bleeding',
    'toxin',
    'chocolate',
    'grape',
    'lily',
    'xylitol',
    'swollen abdomen',
    'unresponsive',
    'repeated vomiting',
  ];
  if (urgentRedFlags.some((flag) => lower.includes(flag))) {
    return {
      urgencyLevel: 'Urgent Vet',
      guidance: `Acute red flag detected for your ${species}. Contact an emergency veterinary clinic immediately rather than waiting.`,
    };
  }

  const monitorFlags = [
    'limp',
    'diarrhea',
    'vomit',
    'scratch',
    'ear',
    'letharg',
    'loss of appetite',
    'hot spot',
    'cough',
    'eye discharge',
  ];
  if (monitorFlags.some((flag) => lower.includes(flag))) {
    return {
      urgencyLevel: 'Monitor 24h',
      guidance: `Moderate symptom logged. Offer fresh water, rest, and book a telehealth vet check if unchanged after 24 hours.`,
    };
  }

  return {
    urgencyLevel: 'Routine',
    guidance: 'Mild or preventative note logged. Continue regular feeding, exercise, and upcoming checkups.',
  };
}

export function applyPlantWatering(plant: PlantProfile, todayIso: string): PlantProfile {
  const nextMoisture = clamp(Math.max(plant.soilMoisturePct + 32, 62), 0, 88);
  const nextHealth: PlantProfile['healthStatus'] =
    plant.healthStatus === 'Pest / Leaf Spot' ? 'Pest / Leaf Spot' : 'Thriving';
  return {
    ...plant,
    soilMoisturePct: nextMoisture,
    lastWateredDate: todayIso,
    healthStatus: nextHealth,
  };
}

export interface FinanceSummaryResult {
  totalIncome: number;
  totalExpenses: number;
  totalSavings: number;
  essentialExpenses: number;
  discretionaryExpenses: number;
  netCashflow: number;
  savingsRatePct: number;
  runwayMonthsEst: number;
}

export function calculateFinanceSummary(budgetItems: FinanceBudgetItem[]): FinanceSummaryResult {
  let totalIncome = 0;
  let essentialExpenses = 0;
  let discretionaryExpenses = 0;
  let totalSavings = 0;

  for (const item of budgetItems) {
    const amt = Math.max(0, item.monthlyAmount);
    if (item.type === 'Income') totalIncome += amt;
    else if (item.type === 'Essential') essentialExpenses += amt;
    else if (item.type === 'Discretionary') discretionaryExpenses += amt;
    else if (item.type === 'Savings / SIP') totalSavings += amt;
  }

  const totalExpenses = essentialExpenses + discretionaryExpenses;
  const netCashflow = totalIncome - totalExpenses - totalSavings;
  const savingsRatePct =
    totalIncome > 0 ? Math.round(((totalSavings + Math.max(0, netCashflow)) / totalIncome) * 100) : 0;
  const emergencyTargetBurn = Math.max(1, essentialExpenses);
  const runwayMonthsEst = Number(((totalSavings * 6) / emergencyTargetBurn).toFixed(1));

  return {
    totalIncome,
    totalExpenses,
    totalSavings,
    essentialExpenses,
    discretionaryExpenses,
    netCashflow,
    savingsRatePct,
    runwayMonthsEst,
  };
}

export function filterExpertsDirectory(
  experts: ExpertListing[],
  options: {
    query: string;
    specialty: 'All' | ExpertListing['specialty'];
    language: 'All' | string;
  }
): ExpertListing[] {
  const q = options.query.trim().toLowerCase();
  return experts.filter((expert) => {
    if (options.specialty !== 'All' && expert.specialty !== options.specialty) {
      return false;
    }
    if (
      options.language !== 'All' &&
      !expert.languages.some((l) => l.toLowerCase() === options.language.toLowerCase())
    ) {
      return false;
    }
    if (q) {
      const hay = [
        expert.name,
        expert.title,
        expert.specialty,
        expert.location,
        expert.verifiedCredential,
        ...expert.languages,
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}
