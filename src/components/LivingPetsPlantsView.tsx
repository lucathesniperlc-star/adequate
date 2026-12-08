import { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Droplets,
  Home,
  PawPrint,
  Plus,
  ShieldAlert,
  Sprout,
  Stethoscope,
} from 'lucide-react';
import type { HomeEnvironmentMetrics, PetProfile, PlantProfile } from '../types';
import { evaluatePetSymptomUrgency } from '../utils/blueprintEngine';

interface LivingPetsPlantsViewProps {
  homeEnv: HomeEnvironmentMetrics;
  pets: PetProfile[];
  plants: PlantProfile[];
  onToggleChore: (choreId: string) => void;
  onAddChore: (task: string, assignee: string) => void;
  onUpdateHomeEnv: (next: HomeEnvironmentMetrics) => void;
  onUpdatePet: (petId: string, updater: (p: PetProfile) => PetProfile) => void;
  onWaterPlant: (plantId: string) => void;
  onOpenExpertsForSpecialty: () => void;
}

export function LivingPetsPlantsView({
  homeEnv,
  pets,
  plants,
  onToggleChore,
  onAddChore,
  onUpdateHomeEnv,
  onUpdatePet,
  onWaterPlant,
  onOpenExpertsForSpecialty,
}: LivingPetsPlantsViewProps) {
  const [section, setSection] = useState<'home' | 'pets' | 'plants'>('home');
  const [choreDraft, setChoreDraft] = useState('');
  const [choreAssignee, setChoreAssignee] = useState('Maya');
  const [symptomDrafts, setSymptomDrafts] = useState<Record<string, string>>({});

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-medium tracking-tight">
            Home, Environment, Pets &amp; Plants
          </h1>
          <p className="text-sm text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mt-1">
            Indoor AQI, humidity &amp; water TDS telemetry, shared household chores, multi-pet Health Passports with AI symptom triage, and botanical moisture tracking.
          </p>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap shrink-0 gap-1 p-1 rounded-lg bg-[#EDF3FA] dark:bg-[#13263E] navy:bg-[#E7EFF8] border border-[#C6D8E8] dark:border-[#244266] navy:border-[#B7C9E0]">
          {(
            [
              ['home', 'Home & Air'],
              ['pets', `Pets (${pets.length})`],
              ['plants', `Plants (${plants.length})`],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSection(id)}
              aria-pressed={section === id}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap ${
                section === id
                  ? 'bg-white dark:bg-[#1C3452] navy:bg-[#0F356B] text-[#0B2239] dark:text-white navy:text-white shadow-xs'
                  : 'bg-transparent text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* SECTION 1: HOME & ENVIRONMENT */}
      {section === 'home' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 solaia-card rounded-2xl p-5">
            <div>
              <p className="text-xs text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">Indoor AQI</p>
              <p className="text-2xl font-mono-num font-medium mt-1 text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]">
                {homeEnv.indoorAqi}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">Humidity</p>
              <p className="text-2xl font-mono-num font-medium mt-1">{homeEnv.humidityPct}%</p>
            </div>
            <div>
              <p className="text-xs text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">PM2.5</p>
              <p className="text-2xl font-mono-num font-medium mt-1">{homeEnv.pm25UgM3} ug/m3</p>
            </div>
            <div>
              <p className="text-xs text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">Tap Water TDS</p>
              <p className="text-2xl font-mono-num font-medium mt-1">{homeEnv.waterTdsPpm} ppm</p>
            </div>
            <div>
              <p className="text-xs text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">Sleep Room Temp</p>
              <p className="text-2xl font-mono-num font-medium mt-1">{homeEnv.sleepTempC} C</p>
            </div>
            <div>
              <p className="text-xs text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">Ergonomics Score</p>
              <p className="text-2xl font-mono-num font-medium mt-1">{homeEnv.ergonomicsScore}/100</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <section className="lg:col-span-7 solaia-card rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Home className="w-4 h-4 text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]" aria-hidden="true" />
                <h2 className="text-lg font-medium">Shared Household Chores &amp; Filter Cadence</h2>
              </div>
              <div className="divide-y divide-[#EDF3FA] dark:divide-[#1C3452] navy:divide-[#D5E1F0]">
                {homeEnv.chores.map((chore) => (
                  <button
                    key={chore.id}
                    type="button"
                    onClick={() => onToggleChore(chore.id)}
                    className="w-full py-2.5 flex items-center justify-between gap-3 text-left"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      {chore.done ? (
                        <CheckCircle2 className="w-4 h-4 text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B] shrink-0" />
                      ) : (
                        <Circle className="w-4 h-4 text-[#7FA0C7] shrink-0" />
                      )}
                      <span className={`text-sm truncate ${chore.done ? 'line-through text-[#52708F]' : ''}`}>
                        {chore.task}
                      </span>
                    </span>
                    <span className="text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] shrink-0">
                      {chore.assignee} · {chore.due}
                    </span>
                  </button>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!choreDraft.trim()) return;
                  onAddChore(choreDraft.trim(), choreAssignee);
                  setChoreDraft('');
                }}
                className="flex flex-wrap gap-2 pt-2 border-t border-[#D5E2EE] dark:border-[#1C3452]"
              >
                <input
                  type="text"
                  value={choreDraft}
                  onChange={(e) => setChoreDraft(e.target.value)}
                  placeholder="Add home care or filter task..."
                  aria-label="Add household chore"
                  className="flex-1 min-w-[180px] px-3 py-1.5 text-xs rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white"
                />
                <input
                  type="text"
                  value={choreAssignee}
                  onChange={(e) => setChoreAssignee(e.target.value)}
                  aria-label="Assignee"
                  className="w-24 px-2.5 py-1.5 text-xs rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-lg bg-[#0F6B46] hover:bg-[#0A4F34] navy:bg-[#0F356B] text-white text-xs font-medium inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Add</span>
                </button>
              </form>
            </section>

            <section className="lg:col-span-5 solaia-card rounded-2xl p-6 space-y-4 text-xs">
              <h2 className="text-lg font-medium">Safety &amp; Allergen Home Guards</h2>
              <label className="flex items-center justify-between gap-3 p-3 rounded-lg bg-[#F4F8FB] dark:bg-[#13263E] navy:bg-[#F3F6FA] border border-[#D5E2EE] dark:border-[#244266] navy:border-[#B7C9E0] cursor-pointer">
                <div>
                  <p className="font-semibold">Allergen-Safe Cleaning Protocol</p>
                  <p className="text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">Fragrance-free HEPA &amp; non-VOC surface washes</p>
                </div>
                <input
                  type="checkbox"
                  checked={homeEnv.cleaningAllergenSafe}
                  onChange={(e) => onUpdateHomeEnv({ ...homeEnv, cleaningAllergenSafe: e.target.checked })}
                  className="w-4 h-4 accent-[#0F6B46] navy:accent-[#0F356B]"
                />
              </label>
              <label className="flex items-center justify-between gap-3 p-3 rounded-lg bg-[#F4F8FB] dark:bg-[#13263E] navy:bg-[#F3F6FA] border border-[#D5E2EE] dark:border-[#244266] navy:border-[#B7C9E0] cursor-pointer">
                <div>
                  <p className="font-semibold">Baby / Toddler Safety Mode</p>
                  <p className="text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">Flags harsh essential oils &amp; maintains 45-55% humidity</p>
                </div>
                <input
                  type="checkbox"
                  checked={homeEnv.babyToddlerMode}
                  onChange={(e) => onUpdateHomeEnv({ ...homeEnv, babyToddlerMode: e.target.checked })}
                  className="w-4 h-4 accent-[#0F6B46] navy:accent-[#0F356B]"
                />
              </label>
            </section>
          </div>
        </div>
      )}

      {/* SECTION 2: PET HEALTH */}
      {section === 'pets' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {pets.map((pet) => {
            const draft = symptomDrafts[pet.id] ?? '';
            const triage = evaluatePetSymptomUrgency(pet.symptomNote, pet.species);
            return (
              <article key={pet.id} className="solaia-card rounded-2xl p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <PawPrint className="w-5 h-5 text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]" aria-hidden="true" />
                    <div>
                      <h2 className="text-xl font-medium">
                        {pet.name} · <span className="text-sm font-normal text-[#3D5E80] dark:text-[#9FB8D3]">{pet.species} ({pet.breed})</span>
                      </h2>
                      <p className="text-xs font-mono-num text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                        {pet.ageYears} yrs · {pet.weightKg} kg · Microchip {pet.microchipId}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-xs font-semibold ${
                      pet.urgencyLevel === 'Urgent Vet'
                        ? 'text-[#B91C1C]'
                        : pet.urgencyLevel === 'Monitor 24h'
                          ? 'text-[#B45309]'
                          : 'text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]'
                    }`}
                  >
                    {pet.urgencyLevel}
                  </span>
                </div>

                {/* Health Passport & Daily Care */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs p-3.5 rounded-xl bg-[#F4F8FB] dark:bg-[#13263E] navy:bg-[#F3F6FA] border border-[#D5E2EE] dark:border-[#244266] navy:border-[#B7C9E0]">
                  <div>
                    <p className="font-semibold">Next Vaccine</p>
                    <p className="text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">{pet.nextVaccine}</p>
                  </div>
                  <div>
                    <p className="font-semibold">Parasite Shield Due</p>
                    <p className="text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">{pet.parasiteDue}</p>
                  </div>
                  <div>
                    <p className="font-semibold">Allergies</p>
                    <p className="text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">{pet.allergies.join(', ') || 'None'}</p>
                  </div>
                  <div>
                    <p className="font-semibold">Insurance Passport</p>
                    <p className="text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">{pet.insuranceProvider}</p>
                  </div>
                </div>

                {/* Daily Care Controls */}
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdatePet(pet.id, (p) => ({ ...p, dailyWalksDone: p.dailyWalksDone + 1 }))
                    }
                    className="px-3 py-1.5 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] hover:bg-[#EDF3FA] dark:hover:bg-[#13263E] font-medium font-mono-num"
                  >
                    Walks Today: {pet.dailyWalksDone} (+1 Walk)
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdatePet(pet.id, (p) => ({ ...p, fedToday: !p.fedToday }))}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-medium ${
                      pet.fedToday
                        ? 'bg-[#ECFDF5] border-[#0F6B46]/40 text-[#0F6B46] dark:bg-[#0F2F23] dark:text-[#7CC6A5] navy:bg-[#E7EFF8] navy:text-[#0F356B]'
                        : 'border-[#C6D8E8] dark:border-[#244266]'
                    }`}
                  >
                    {pet.fedToday ? 'Fed & Hydrated Today' : 'Mark Fed'}
                  </button>
                </div>

                {/* AI Pet Symptom Triage */}
                <div className="pt-3 border-t border-[#D5E2EE] dark:border-[#1C3452] space-y-2.5 text-xs">
                  <p className="font-semibold flex items-center gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5 text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]" aria-hidden="true" />
                    AI Pet Symptom Triage
                  </p>
                  <p className="text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                    Latest note: &ldquo;{pet.symptomNote}&rdquo; — <span className="font-medium">{triage.guidance}</span>
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={draft}
                      onChange={(e) => setSymptomDrafts((prev) => ({ ...prev, [pet.id]: e.target.value }))}
                      placeholder="Log new symptom (e.g., scratching ear or ate grape)..."
                      aria-label={`Log symptom for ${pet.name}`}
                      className="flex-1 px-3 py-1.5 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!draft.trim()) return;
                        const result = evaluatePetSymptomUrgency(draft.trim(), pet.species);
                        onUpdatePet(pet.id, (p) => ({
                          ...p,
                          symptomNote: draft.trim(),
                          urgencyLevel: result.urgencyLevel,
                        }));
                        setSymptomDrafts((prev) => ({ ...prev, [pet.id]: '' }));
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#0F6B46] hover:bg-[#0A4F34] navy:bg-[#0F356B] text-white font-medium whitespace-nowrap"
                    >
                      Run Triage
                    </button>
                  </div>
                  {pet.urgencyLevel !== 'Routine' && (
                    <button
                      type="button"
                      onClick={onOpenExpertsForSpecialty}
                      className="inline-flex items-center gap-1.5 text-[#B91C1C] dark:text-[#FCA5A5] font-semibold hover:underline"
                    >
                      <Stethoscope className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Book Emergency / Telehealth Vet Consultation</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* SECTION 3: PLANTS & GARDEN */}
      {section === 'plants' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {plants.map((plant) => (
            <article key={plant.id} className="solaia-card rounded-2xl p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Sprout className="w-4 h-4 text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]" aria-hidden="true" />
                    <div>
                      <h2 className="text-base font-semibold">{plant.nickname}</h2>
                      <p className="text-xs italic text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                        {plant.species}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-xs font-semibold ${
                      plant.healthStatus === 'Thriving'
                        ? 'text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]'
                        : plant.healthStatus === 'Needs Water'
                          ? 'text-[#B45309]'
                          : 'text-[#B91C1C]'
                    }`}
                  >
                    {plant.healthStatus}
                  </span>
                </div>

                <div className="text-xs space-y-1 text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                  <p>Location: {plant.location} · {plant.potSize}</p>
                  <p>Soil: {plant.soilMix}</p>
                  <p className="font-mono-num">
                    Light: {plant.lightLux} lux · Water every {plant.wateringIntervalDays}d (Last {plant.lastWateredDate})
                  </p>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-mono-num">
                    <span>Soil Moisture</span>
                    <span>{plant.soilMoisturePct}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[#EDF3FA] dark:bg-[#1C3452] overflow-hidden">
                    <div
                      className="h-full bg-[#0F6B46] dark:bg-[#7CC6A5] navy:bg-[#0F356B] rounded-full transition-all"
                      style={{ width: `${plant.soilMoisturePct}%` }}
                    />
                  </div>
                </div>

                {plant.treatmentNote && (
                  <p className="text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] pt-1">
                    Care Plan: {plant.treatmentNote}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => onWaterPlant(plant.id)}
                className="w-full py-2 rounded-lg bg-[#0F6B46] hover:bg-[#0A4F34] navy:bg-[#0F356B] navy:hover:bg-[#09234A] text-white text-xs font-medium inline-flex items-center justify-center gap-1.5"
              >
                <Droplets className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Log Watering Today</span>
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
