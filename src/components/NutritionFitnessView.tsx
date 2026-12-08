import { useState } from 'react';
import { Activity, AlertTriangle, Apple, Dumbbell, Plus, Utensils } from 'lucide-react';
import type { DietPreferenceTag, MealLogEntry, WorkoutLogEntry } from '../types';
import { filterAndFlagMeals } from '../utils/blueprintEngine';

interface NutritionFitnessViewProps {
  meals: MealLogEntry[];
  workouts: WorkoutLogEntry[];
  activeDiets: DietPreferenceTag[];
  userAllergies: string[];
  onToggleDiet: (diet: DietPreferenceTag) => void;
  onAddMeal: (meal: Omit<MealLogEntry, 'id'>) => void;
  onAddWorkout: (workout: Omit<WorkoutLogEntry, 'id'>) => void;
}

const ALL_DIETS: DietPreferenceTag[] = [
  'Vegetarian',
  'Vegan',
  'Jain',
  'Halal',
  'Kosher',
  'Gluten-Free',
  'Dairy-Free',
  'Nut-Free',
];

export function NutritionFitnessView({
  meals,
  workouts,
  activeDiets,
  userAllergies,
  onToggleDiet,
  onAddMeal,
  onAddWorkout,
}: NutritionFitnessViewProps) {
  const [mealName, setMealName] = useState('');
  const [calories, setCalories] = useState(420);
  const [proteinG, setProteinG] = useState(24);
  const [carbsG, setCarbsG] = useState(42);
  const [fatG, setFatG] = useState(14);
  const [fiberG, setFiberG] = useState(9);
  const [allergenText, setAllergenText] = useState('');
  const [glucoseVal, setGlucoseVal] = useState(106);
  const [mealTags, setMealTags] = useState<DietPreferenceTag[]>(['Vegetarian', 'Nut-Free']);

  const [wkTitle, setWkTitle] = useState('');
  const [wkModality, setWkModality] = useState<WorkoutLogEntry['modality']>('Strength');
  const [wkMinutes, setWkMinutes] = useState(35);
  const [wkSteps, setWkSteps] = useState(3200);
  const [wkIntensity, setWkIntensity] = useState<WorkoutLogEntry['intensity']>('Moderate');

  const mealSummary = filterAndFlagMeals(meals, activeDiets, userAllergies);
  const totalWorkoutMins = workouts.reduce((s, w) => s + w.durationMin, 0);
  const totalSteps = workouts.reduce((s, w) => s + w.stepsAdded, 0);

  const handleLogMeal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mealName.trim()) return;
    const allergens = allergenText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    onAddMeal({
      time: new Date().toTimeString().slice(0, 5),
      name: mealName.trim(),
      calories: Number(calories) || 0,
      proteinG: Number(proteinG) || 0,
      carbsG: Number(carbsG) || 0,
      fatG: Number(fatG) || 0,
      fiberG: Number(fiberG) || 0,
      allergens,
      tags: mealTags,
      postMealGlucoseMgDl: glucoseVal > 0 ? Number(glucoseVal) : undefined,
    });
    setMealName('');
    setAllergenText('');
  };

  const handleLogWorkout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wkTitle.trim()) return;
    onAddWorkout({
      date: new Date().toISOString().slice(0, 10),
      title: wkTitle.trim(),
      modality: wkModality,
      durationMin: Number(wkMinutes) || 20,
      stepsAdded: Number(wkSteps) || 0,
      intensity: wkIntensity,
    });
    setWkTitle('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-medium tracking-tight">
          Food, Nutrition, Allergens &amp; Fitness
        </h1>
        <p className="text-sm text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mt-1">
          Diet-aware meal tracking (Vegetarian, Vegan, Jain, Halal, Kosher, Gluten/Dairy/Nut-Free), allergen screening, post-meal glucose, and workout telemetry.
        </p>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 solaia-card rounded-2xl p-5">
        <div>
          <p className="text-xs text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">Matched Calories</p>
          <p className="text-2xl font-mono-num font-medium mt-1">{mealSummary.dailyTotals.calories} kcal</p>
        </div>
        <div>
          <p className="text-xs text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">Protein / Fiber</p>
          <p className="text-2xl font-mono-num font-medium mt-1">
            {mealSummary.dailyTotals.proteinG}g / {mealSummary.dailyTotals.fiberG}g
          </p>
        </div>
        <div>
          <p className="text-xs text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">Avg Post-Meal Glucose</p>
          <p className="text-2xl font-mono-num font-medium mt-1">
            {mealSummary.dailyTotals.avgPostMealGlucoseMgDl ? `${mealSummary.dailyTotals.avgPostMealGlucoseMgDl} mg/dL` : '--'}
          </p>
        </div>
        <div>
          <p className="text-xs text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">Active Movement</p>
          <p className="text-2xl font-mono-num font-medium mt-1">{totalWorkoutMins} min</p>
        </div>
        <div>
          <p className="text-xs text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">Steps Logged</p>
          <p className="text-2xl font-mono-num font-medium mt-1">{totalSteps.toLocaleString()}</p>
        </div>
      </div>

      {/* Diet Preferences Filter */}
      <section className="solaia-card rounded-2xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Apple className="w-4 h-4 text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]" aria-hidden="true" />
            <h2 className="text-base font-semibold">Dietary &amp; Religious Preference Filters</h2>
          </div>
          <span className="text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
            Screening profile allergies: {userAllergies.length > 0 ? userAllergies.join(', ') : 'None'}
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {ALL_DIETS.map((diet) => {
            const selected = activeDiets.includes(diet);
            return (
              <button
                key={diet}
                type="button"
                onClick={() => onToggleDiet(diet)}
                aria-pressed={selected}
                className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                  selected
                    ? 'bg-[#0F6B46] border-[#0F6B46] navy:bg-[#0F356B] navy:border-[#0F356B] text-white'
                    : 'border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]'
                }`}
              >
                {diet}
              </button>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Meals Feed + Logger */}
        <div className="lg:col-span-7 space-y-6">
          <section className="solaia-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Utensils className="w-4 h-4 text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]" aria-hidden="true" />
                <h2 className="text-lg font-medium">
                  Today&apos;s Meals ({mealSummary.matchingMeals.length} matching filters)
                </h2>
              </div>
              <span className="text-xs font-mono-num text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                {meals.length} total logged
              </span>
            </div>

            <div className="divide-y divide-[#EDF3FA] dark:divide-[#1C3452] navy:divide-[#D5E1F0]">
              {mealSummary.matchingMeals.length === 0 ? (
                <p className="text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] py-3">
                  No meals match all selected diet filters yet — clear a filter or log a matching meal below.
                </p>
              ) : (
                mealSummary.matchingMeals.map((meal) => {
                  const flagged = mealSummary.flaggedAllergensByMealId[meal.id];
                  return (
                    <div key={meal.id} className="py-3.5 first:pt-0 last:pb-0 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold">
                          <span className="font-mono-num text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mr-2">
                            {meal.time}
                          </span>
                          {meal.name}
                        </p>
                        <span className="font-mono-num text-xs font-semibold shrink-0">
                          {meal.calories} kcal
                        </span>
                      </div>
                      <p className="text-xs font-mono-num text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                        P {meal.proteinG}g · C {meal.carbsG}g · F {meal.fatG}g · Fiber {meal.fiberG}g
                        {meal.postMealGlucoseMgDl ? ` · Glucose ${meal.postMealGlucoseMgDl} mg/dL` : ''}
                      </p>
                      <p className="text-[11px] text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                        {meal.tags.join(' · ')}
                      </p>
                      {flagged && (
                        <p className="text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5] flex items-center gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          Allergen Conflict Detected: {flagged.join(', ')}
                        </p>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </section>

          <form onSubmit={handleLogMeal} className="solaia-card rounded-2xl p-6 space-y-3.5 text-xs">
            <h3 className="text-base font-medium">Log Meal, Allergens &amp; Post-Meal Glucose</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                value={mealName}
                onChange={(e) => setMealName(e.target.value)}
                placeholder="Meal name (e.g., Lentil Buddha Bowl)"
                aria-label="Meal name"
                className="sm:col-span-2 px-3 py-2 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white text-sm"
              />
              <input
                type="text"
                value={allergenText}
                onChange={(e) => setAllergenText(e.target.value)}
                placeholder="Allergens (e.g., Soy, Almonds)"
                aria-label="Meal allergens"
                className="px-3 py-2 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white text-sm"
              />
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {[
                ['Calories', calories, setCalories],
                ['Protein (g)', proteinG, setProteinG],
                ['Carbs (g)', carbsG, setCarbsG],
                ['Fat (g)', fatG, setFatG],
                ['Fiber (g)', fiberG, setFiberG],
                ['Glucose', glucoseVal, setGlucoseVal],
              ].map(([lbl, val, setter]) => (
                <div key={lbl as string}>
                  <label className="block text-[11px] text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1">
                    {lbl as string}
                  </label>
                  <input
                    type="number"
                    value={val as number}
                    onChange={(e) => (setter as (n: number) => void)(Number(e.target.value))}
                    className="w-full px-2 py-1.5 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white font-mono-num"
                  />
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {ALL_DIETS.map((tag) => {
                const active = mealTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() =>
                      setMealTags((prev) =>
                        prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
                      )
                    }
                    className={`px-2 py-1 rounded border text-[11px] font-medium ${
                      active
                        ? 'bg-[#0F6B46] border-[#0F6B46] navy:bg-[#0F356B] navy:border-[#0F356B] text-white'
                        : 'border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9]'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>

            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#0F6B46] hover:bg-[#0A4F34] navy:bg-[#0F356B] navy:hover:bg-[#09234A] text-white text-xs font-medium inline-flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Add Meal Entry</span>
            </button>
          </form>
        </div>

        {/* Workouts & Activity Logger */}
        <div className="lg:col-span-5 space-y-6">
          <section className="solaia-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Dumbbell className="w-4 h-4 text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]" aria-hidden="true" />
              <h2 className="text-lg font-medium">Workouts, Steps &amp; Recovery</h2>
            </div>

            <div className="divide-y divide-[#EDF3FA] dark:divide-[#1C3452] navy:divide-[#D5E1F0]">
              {workouts.map((wk) => (
                <div key={wk.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium">{wk.title}</p>
                    <p className="text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                      {wk.date} · {wk.modality} · {wk.intensity} Intensity
                    </p>
                  </div>
                  <div className="text-right font-mono-num text-xs shrink-0">
                    <p className="font-semibold">{wk.durationMin} min</p>
                    <p className="text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">+{wk.stepsAdded} steps</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <form onSubmit={handleLogWorkout} className="solaia-card rounded-2xl p-6 space-y-3 text-xs">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]" aria-hidden="true" />
              <h3 className="text-base font-medium">Log Workout or Movement Session</h3>
            </div>
            <input
              type="text"
              value={wkTitle}
              onChange={(e) => setWkTitle(e.target.value)}
              placeholder="Session title (e.g., Post-Dinner 20m Walk)"
              aria-label="Workout session title"
              className="w-full px-3 py-2 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white text-sm"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <select
                aria-label="Workout modality"
                value={wkModality}
                onChange={(e) => setWkModality(e.target.value as WorkoutLogEntry['modality'])}
                className="px-3 py-2 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white"
              >
                {(['Walking', 'Strength', 'Cardio', 'Yoga', 'Mobility', 'Rehab'] as const).map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
              <select
                aria-label="Workout intensity"
                value={wkIntensity}
                onChange={(e) => setWkIntensity(e.target.value as WorkoutLogEntry['intensity'])}
                className="px-3 py-2 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white"
              >
                <option value="Low">Low Intensity</option>
                <option value="Moderate">Moderate Intensity</option>
                <option value="High">High Intensity</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] mb-1">Duration (min)</label>
                <input
                  type="number"
                  value={wkMinutes}
                  onChange={(e) => setWkMinutes(Number(e.target.value))}
                  className="w-full px-3 py-1.5 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white font-mono-num"
                />
              </div>
              <div>
                <label className="block text-[11px] mb-1">Steps Added</label>
                <input
                  type="number"
                  value={wkSteps}
                  onChange={(e) => setWkSteps(Number(e.target.value))}
                  className="w-full px-3 py-1.5 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white font-mono-num"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-2 rounded-lg bg-[#0F6B46] hover:bg-[#0A4F34] navy:bg-[#0F356B] navy:hover:bg-[#09234A] text-white font-medium"
            >
              Log Movement Session
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
