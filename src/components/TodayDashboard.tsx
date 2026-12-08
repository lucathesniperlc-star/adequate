import { ArrowRight, CheckCircle2, Circle, AlertTriangle, Droplets, Moon, RefreshCw, ShieldAlert } from 'lucide-react';
import type {
  ExpertBooking,
  HomeEnvironmentMetrics,
  IngredientWarning,
  LanguageCode,
  LifeJourney,
  MealLogEntry,
  ProfileAssessment,
  ProgressEntry,
  RefillPrediction,
  RoutineStep,
  SymptomDiaryEntry,
  TriggerInsight,
  UserProfile,
  WearableSnapshot,
} from '../types';
import type { ActiveTab } from './AppShell';
import { formatWaterVolume } from '../utils/careEngine';
import { calculateWellbeingComposite } from '../utils/blueprintEngine';

interface TodayDashboardProps {
  user: UserProfile;
  language: LanguageCode;
  assessment: ProfileAssessment;
  routineSteps: RoutineStep[];
  diaries: SymptomDiaryEntry[];
  progressEntries: ProgressEntry[];
  warnings: IngredientWarning[];
  triggers: TriggerInsight[];
  refills: RefillPrediction[];
  wearable: WearableSnapshot;
  loyaltyPoints: number;
  units?: 'metric' | 'imperial';
  waterIntakeLiters?: number;
  journeys?: LifeJourney[];
  homeEnv?: HomeEnvironmentMetrics;
  meals?: MealLogEntry[];
  bookings?: ExpertBooking[];
  onToggleStep: (stepId: string) => void;
  onNavigate: (tab: ActiveTab) => void;
  onQuickAddRefill: (productName: string) => void;
}

export function TodayDashboard({
  user,
  language,
  assessment,
  routineSteps,
  diaries,
  progressEntries,
  warnings,
  triggers,
  refills,
  wearable,
  loyaltyPoints,
  units = 'metric',
  waterIntakeLiters = 2.1,
  journeys = [],
  homeEnv,
  meals = [],
  bookings = [],
  onToggleStep,
  onNavigate,
  onQuickAddRefill,
}: TodayDashboardProps) {
  const dailySteps = routineSteps.filter((s) => s.period === 'morning' || s.period === 'evening');
  const completedCount = dailySteps.filter((s) => s.completedToday).length;
  const adherencePct = dailySteps.length > 0 ? Math.round((completedCount / dailySteps.length) * 100) : 0;
  const urgentRefills = refills.filter((r) => r.status !== 'Healthy');
  const clinicalTrigger = triggers.find((t) => t.severity === 'clinical');
  const composite = homeEnv
    ? calculateWellbeingComposite(assessment.readinessScore, journeys, homeEnv, meals)
    : null;
  const activeJourneys = journeys.filter((j) => j.status === 'Active');
  const upcomingBookings = bookings.filter((b) => b.status === 'Confirmed');

  // Chronological diary points for SVG symptom trend chart
  const chartPoints = [...diaries].slice(0, 6).reverse();
  const chartW = 420;
  const chartH = 120;
  const padX = 24;
  const padY = 16;
  const plotW = chartW - padX * 2;
  const plotH = chartH - padY * 2;

  const toPolyline = (getter: (d: SymptomDiaryEntry) => number, maxVal = 5) =>
    chartPoints
      .map((d, idx) => {
        const x = chartPoints.length > 1 ? padX + (idx / (chartPoints.length - 1)) * plotW : chartW / 2;
        const y = padY + plotH - (Math.min(maxVal, getter(d)) / maxVal) * plotH;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');

  const latestProg = progressEntries[0];
  const oldestProg = progressEntries[progressEntries.length - 1];
  const hydrationGain =
    latestProg && oldestProg ? latestProg.metrics.hydration - oldestProg.metrics.hydration : 0;

  const journeyNodes: { step: string; title: string; detail: string; tab: ActiveTab }[] = [
    {
      step: '01',
      title: language === 'hi' ? 'इनटेक व डायरी' : 'Intake & Diary',
      detail: `${diaries.length} logs · ${wearable.provider}`,
      tab: 'intake',
    },
    {
      step: '02',
      title: language === 'hi' ? 'प्रोफ़ाइल इंजन' : 'Profile Engine',
      detail: `${assessment.segment}`,
      tab: 'intake',
    },
    {
      step: '03',
      title: language === 'hi' ? 'रूटीन प्रोटोकॉल' : 'Routine Protocol',
      detail: `${completedCount}/${dailySteps.length} steps today`,
      tab: 'routine',
    },
    {
      step: '04',
      title: language === 'hi' ? 'प्रगति टाइमलाइन' : 'Progress',
      detail: `${hydrationGain >= 0 ? '+' : ''}${hydrationGain} pts hydration`,
      tab: 'progress',
    },
    {
      step: '05',
      title: language === 'hi' ? 'प्रोडक्ट व रिफिल' : 'Products & Refills',
      detail: urgentRefills.length > 0 ? `${urgentRefills.length} due soon` : 'Stock healthy',
      tab: 'products',
    },
    {
      step: '06',
      title: language === 'hi' ? 'कोच व समुदाय' : 'Coach & Community',
      detail: 'Dr. Elena · Nov 28',
      tab: 'ai',
    },
  ];

  const ringRadius = 18;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc - (adherencePct / 100) * ringCirc;

  return (
    <div className="space-y-6">
      {/* Luxury Botanical Atelier Hero Summary */}
      <section className="solaia-hero-atelier rounded-2xl p-6 sm:p-8 text-white">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#DBEAFE] navy:text-[#DBEAFE]">
              <span>
                {language === 'hi' ? 'सक्रिय प्रोफ़ाइल:' : 'Active Profile:'} {assessment.segment}
              </span>
              {user.careAudience && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{user.careAudience}</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span>{user.skinType} Skin &amp; {user.hairType}</span>
              <span aria-hidden="true">·</span>
              <span>{user.climate}</span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-white text-balance">
              {language === 'hi'
                ? `शुभ संध्या, ${user.name.split(' ')[0]}`
                : `Good evening, ${user.name.split(' ')[0]}`}
            </h1>
            <p className="text-sm sm:text-base text-[#E6F0FA] navy:text-[#E2ECF8] leading-relaxed">
              {assessment.summary}
            </p>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('intake')}
              className="px-4 py-2.5 rounded-lg border border-white/25 bg-white/10 hover:bg-white/18 text-white text-sm font-medium transition-colors whitespace-nowrap"
            >
              {language === 'hi' ? 'आज की डायरी दर्ज करें' : "Log Today's Diary"}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('ai')}
              className="px-4 py-2.5 rounded-lg bg-white hover:bg-[#EDF3FA] navy:hover:bg-[#EDF3FA] text-[#0F6B46] navy:text-[#091D3E] text-sm font-semibold transition-colors whitespace-nowrap flex items-center gap-2 shadow-xs"
            >
              <span>{language === 'hi' ? 'केयर गाइड से पूछें' : 'Ask Care Guide'}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* 4-column Connected Metrics Strip */}
        <div className="mt-7 pt-6 border-t border-white/15 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <p className="text-xs text-[#BFDBFE] navy:text-[#BFDBFE]">
              {composite ? 'Composite Wellbeing' : language === 'hi' ? 'रूटीन रेडीनेस' : 'Routine Readiness'}
            </p>
            <p className="mt-1 text-2xl font-mono-num font-medium text-white">
              {composite ? composite.compositeScore : assessment.readinessScore}/100
            </p>
            <p className="text-xs text-[#CBDDF5] navy:text-[#CBDDF5] mt-0.5">
              {composite ? `${composite.activeJourneysCount} active journeys · ${composite.protocolCompletionPct}% steps` : 'Updated from intake & diary'}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#BFDBFE] navy:text-[#BFDBFE]">
              {language === 'hi' ? 'आज की नियमितता' : "Today's Adherence"}
            </p>
            <p className="mt-1 text-2xl font-mono-num font-medium text-white">
              {completedCount}/{dailySteps.length} <span className="text-sm text-[#CBDDF5] navy:text-[#CBDDF5]">({adherencePct}%)</span>
            </p>
            <p className="text-xs text-[#CBDDF5] navy:text-[#CBDDF5] mt-0.5">AM &amp; PM core steps</p>
          </div>
          <div>
            <p className="text-xs text-[#BFDBFE] navy:text-[#BFDBFE]">Wearable &amp; Recovery ({wearable.provider})</p>
            <p className="mt-1 text-2xl font-mono-num font-medium text-white">{wearable.sleepHours}h sleep</p>
            <p className="text-xs text-[#CBDDF5] navy:text-[#CBDDF5] mt-0.5">
              HRV {wearable.hrvMs} ms · {wearable.recoveryStatus}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#BFDBFE] navy:text-[#BFDBFE]">Care Rewards</p>
            <p className="mt-1 text-2xl font-mono-num font-medium text-white">{loyaltyPoints} pts</p>
            <p className="text-xs text-[#CBDDF5] navy:text-[#CBDDF5] mt-0.5">
              ${Math.floor(loyaltyPoints / 100) * 5} credit · Hydration {formatWaterVolume(waterIntakeLiters, units)}
            </p>
          </div>
        </div>

        {/* Quick Multi-Domain Actions Bar */}
        <div className="mt-5 flex flex-wrap gap-2">
          {(
            [
              ['journeys', 'Open My Journeys'],
              ['nutrition', 'Log Meal & Glucose'],
              ['living', 'Pet & Plant Check'],
              ['growth', 'Budget & B2B'],
              ['experts', `Experts (${upcomingBookings.length} booked)`],
            ] as const
          ).map(([tab, label]) => (
            <button
              key={tab}
              type="button"
              onClick={() => onNavigate(tab)}
              className="px-3 py-1.5 rounded-lg border border-white/20 bg-white/10 hover:bg-white/20 text-xs font-medium text-white transition-colors"
            >
              {label}
            </button>
          ))}
        </div>

        {/* Connected 6-Pillar Care Journey Strip */}
        <div className="mt-6 pt-5 border-t border-white/15 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {journeyNodes.map((node) => (
            <button
              key={node.step}
              type="button"
              onClick={() => onNavigate(node.tab)}
              className="p-3 rounded-xl border border-white/15 bg-black/15 hover:bg-white/12 hover:border-white/35 text-left transition-colors group"
            >
              <div className="flex items-center justify-between text-[11px] font-mono-num text-[#93C5FD] navy:text-[#93C5FD]">
                <span>{node.step}</span>
                <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity text-white" />
              </div>
              <p className="text-xs font-semibold text-white mt-1 truncate">{node.title}</p>
              <p className="text-[11px] text-[#CBDDF5] navy:text-[#CBDDF5] truncate mt-0.5">{node.detail}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Active Multi-Domain Journeys Snapshot */}
      {activeJourneys.length > 0 && (
        <section className="solaia-card rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold">Active Journeys Across Life Domains</h2>
            <button
              type="button"
              onClick={() => onNavigate('journeys')}
              className="text-xs font-medium text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B] hover:underline"
            >
              Manage All ({activeJourneys.length})
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {activeJourneys.slice(0, 3).map((j) => (
              <div
                key={j.id}
                className="p-3.5 rounded-xl bg-[#F4F8FB] dark:bg-[#13263E] navy:bg-[#F3F6FA] border border-[#D5E2EE] dark:border-[#244266] navy:border-[#B7C9E0] space-y-1 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold uppercase text-[10px] text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]">
                    {j.domain}
                  </span>
                  <span className="font-mono-num font-semibold">{j.currentScore}/{j.targetScore}</span>
                </div>
                <p className="font-medium text-sm truncate">{j.title}</p>
                <p className="text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] truncate">{j.nextAction}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Safety / Compatibility / Escalation Alerts if active */}
      {(warnings.length > 0 || clinicalTrigger) && (
        <section className="bg-white dark:bg-[#0D1B2E] navy:bg-white border border-[#D97706]/40 dark:border-[#D97706]/50 navy:border-[#D97706] rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-[#B45309] dark:text-[#FBBF24]">
              <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <h2 className="font-sans text-sm font-semibold">Active Protocol &amp; Safety Attention</h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('routine')}
              className="text-xs font-medium text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B] hover:underline whitespace-nowrap"
            >
              Review in Routine Builder
            </button>
          </div>
          <div className="divide-y divide-[#EDF3FA] dark:divide-[#1C3452] navy:divide-[#D5E1F0]">
            {warnings.map((w) => (
              <div key={w.id} className="py-2.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <p className="text-sm font-medium text-[#0B2239] dark:text-white navy:text-[#091D3E]">{w.title}</p>
                  <p className="text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">{w.detail}</p>
                </div>
                <span className="text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5] whitespace-nowrap">
                  {w.severity === 'critical' ? 'Action Required' : 'Caution'}
                </span>
              </div>
            ))}
            {clinicalTrigger && (
              <div className="py-2.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <p className="text-sm font-medium text-[#0B2239] dark:text-white navy:text-[#091D3E]">{clinicalTrigger.factor}</p>
                  <p className="text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">{clinicalTrigger.recommendation}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('ai')}
                  className="text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5] hover:underline whitespace-nowrap text-left"
                >
                  Open Coach Triage
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 7 cols: Today's Routine Checklist + Symptom Trend Chart */}
        <div className="lg:col-span-7 space-y-6">
          <section className="solaia-card rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <svg className="w-11 h-11 -rotate-90 shrink-0" viewBox="0 0 44 44" aria-hidden="true">
                  <circle
                    cx="22"
                    cy="22"
                    r={ringRadius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3.5"
                    className="text-[#EDF3FA] dark:text-[#1C3452] navy:text-[#D5E1F0]"
                  />
                  <circle
                    cx="22"
                    cy="22"
                    r={ringRadius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3.5"
                    strokeDasharray={ringCirc}
                    strokeDashoffset={ringOffset}
                    strokeLinecap="round"
                    className="text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B] transition-all duration-300"
                  />
                </svg>
                <div>
                  <h2 className="text-xl font-medium tracking-tight">
                    {language === 'hi' ? 'आज की रूटीन चेकलिस्ट' : "Today's Routine Checklist"}
                  </h2>
                  <p className="text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mt-0.5">
                    Check off completed steps to update your adherence and refill timers.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('routine')}
                className="text-xs font-medium text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B] hover:underline whitespace-nowrap"
              >
                Edit Protocol
              </button>
            </div>

            <div className="divide-y divide-[#EDF3FA] dark:divide-[#1C3452] navy:divide-[#D5E1F0]">
              {routineSteps.map((step) => (
                <div key={step.id} className="py-3.5 first:pt-0 last:pb-0 flex items-start justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => onToggleStep(step.id)}
                    aria-label={`Mark ${step.title} (${step.productName}) as ${step.completedToday ? 'incomplete' : 'complete'}`}
                    className="flex items-start gap-3 text-left flex-1 group"
                  >
                    {step.completedToday ? (
                      <CheckCircle2 className="w-5 h-5 text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B] shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="w-5 h-5 text-[#7FA0C7] navy:text-[#7FA0C7] group-hover:text-[#0F6B46] navy:group-hover:text-[#0F356B] shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-medium ${
                          step.completedToday ? 'line-through text-[#52708F] dark:text-[#86A3C2] navy:text-[#476487]' : 'text-[#0B2239] dark:text-white navy:text-[#091D3E]'
                        }`}
                      >
                        {step.title} · <span className="font-normal">{step.productName}</span>
                      </p>
                      <p className="text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mt-0.5">
                        {step.frequency} · Week {step.introductionWeek} intro · {step.notes}
                      </p>
                    </div>
                  </button>
                  <span className="text-xs font-mono-num text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F] uppercase shrink-0">
                    {step.period}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Symptom & Sleep Correlation Chart */}
          {chartPoints.length >= 2 && (
            <section className="solaia-card rounded-2xl p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <h2 className="text-lg font-medium">Symptom &amp; Sleep Correlation</h2>
                  <p className="text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                    Redness and dryness ease as evening sleep and ceramide consistency rise.
                  </p>
                </div>
                <div className="flex items-center gap-4 text-xs">
                  <span className="text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B] font-medium">Dryness (0–5)</span>
                  <span className="text-[#1D4ED8] dark:text-[#60A5FA] navy:text-[#2563EB] font-medium">Redness (0–5)</span>
                </div>
              </div>

              <svg
                viewBox={`0 0 ${chartW} ${chartH}`}
                className="w-full h-36 overflow-visible"
                role="img"
                aria-label="Line chart of logged dryness and redness scores over recent diary dates"
              >
                {[1, 2, 3, 4, 5].map((tick) => {
                  const y = padY + plotH - (tick / 5) * plotH;
                  return (
                    <line
                      key={tick}
                      x1={padX}
                      x2={chartW - padX}
                      y1={y}
                      y2={y}
                      stroke="currentColor"
                      strokeDasharray="2 3"
                      className="text-[#EDF3FA] dark:text-[#1C3452] navy:text-[#D5E1F0]"
                    />
                  );
                })}
                <polyline
                  fill="none"
                  stroke="var(--solaia-chart-primary)"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={toPolyline((d) => d.dryness)}
                />
                <polyline
                  fill="none"
                  stroke="var(--solaia-chart-secondary)"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={toPolyline((d) => d.redness)}
                />
                {chartPoints.map((d, idx) => {
                  const x = padX + (idx / (chartPoints.length - 1)) * plotW;
                  const yDry = padY + plotH - (d.dryness / 5) * plotH;
                  const yRed = padY + plotH - (d.redness / 5) * plotH;
                  return (
                    <g key={d.id}>
                      <circle cx={x} cy={yDry} r="3.5" fill="var(--solaia-chart-primary)" />
                      <circle cx={x} cy={yRed} r="3.5" fill="var(--solaia-chart-secondary)" />
                      <text
                        x={x}
                        y={chartH - 2}
                        textAnchor="middle"
                        className="fill-[#52708F] dark:fill-[#9FB8D3] navy:fill-[#1E3A5F] text-[9px] font-mono-num"
                      >
                        {d.date.slice(5)}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </section>
          )}
        </div>

        {/* Right 5 cols: Connected Triggers, Concern Scores & Refill Forecast */}
        <div className="lg:col-span-5 space-y-6">
          <section className="solaia-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-medium">Profile Concern Scores</h2>
              <button
                type="button"
                onClick={() => onNavigate('intake')}
                className="text-xs font-medium text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B] hover:underline"
              >
                Update Intake
              </button>
            </div>
            <div className="space-y-3">
              {(
                [
                  ['Hydration', assessment.scores.hydration, 'Higher is stronger'],
                  ['Redness Load', assessment.scores.redness, 'Lower is calmer'],
                  ['Barrier Texture', assessment.scores.texture, 'Higher is smoother'],
                  ['Scalp Health', assessment.scores.scalpHealth, 'Higher is balanced'],
                  ['Hair Strength', assessment.scores.hairStrength, 'Higher is resilient'],
                ] as const
              ).map(([label, val, hint]) => (
                <div key={label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium">{label}</span>
                    <span className="font-mono-num text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                      {val}/100 · {hint}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[#EDF3FA] dark:bg-[#1C3452] navy:bg-[#E7EFF8] overflow-hidden">
                    <div
                      className="h-full bg-[#0F6B46] dark:bg-[#7CC6A5] navy:bg-[#0F356B] rounded-full transition-all duration-300"
                      style={{ width: `${val}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="solaia-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-medium">Detected Symptom Triggers</h2>
              <Droplets className="w-4 h-4 text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#0F356B]" aria-hidden="true" />
            </div>
            <div className="space-y-3">
              {triggers.slice(0, 3).map((t) => (
                <div key={t.id} className="pb-3 last:pb-0 border-b last:border-b-0 border-[#EDF3FA] dark:border-[#1C3452] navy:border-[#D5E1F0]">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium">{t.factor}</p>
                    <span
                      className={`text-xs font-medium ${
                        t.severity === 'clinical'
                          ? 'text-[#B91C1C] dark:text-[#FCA5A5]'
                          : t.severity === 'warning'
                            ? 'text-[#B45309] dark:text-[#FBBF24]'
                            : 'text-[#15803D] dark:text-[#86EFAC] navy:text-[#0F356B]'
                      }`}
                    >
                      {t.severity === 'clinical' ? 'Clinician Review' : t.severity === 'warning' ? 'Watch' : 'Stable'}
                    </span>
                  </div>
                  <p className="text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mt-1">{t.correlation}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="solaia-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-medium">Refill Planner</h2>
              <button
                type="button"
                onClick={() => onNavigate('products')}
                className="text-xs font-medium text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B] hover:underline"
              >
                View Storefront
              </button>
            </div>
            {urgentRefills.length === 0 ? (
              <p className="text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">All shelf items have over 16 days remaining.</p>
            ) : (
              <div className="space-y-3">
                {urgentRefills.map((r) => (
                  <div key={r.productId} className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{r.productName}</p>
                      <p className="text-xs font-mono-num text-[#B45309] dark:text-[#FBBF24]">
                        {r.daysRemaining}d left · Runs out {r.estimatedRunOutDate}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onQuickAddRefill(r.productName)}
                      className="px-3 py-1.5 rounded-md border border-[#0F6B46] text-[#0F6B46] dark:border-[#7CC6A5] dark:text-[#7CC6A5] navy:border-[#0F356B] navy:text-[#0F356B] text-xs font-medium hover:bg-[#0F6B46]/8 navy:hover:bg-[#E7EFF8] whitespace-nowrap shrink-0 flex items-center gap-1"
                    >
                      <RefreshCw className="w-3 h-3" aria-hidden="true" />
                      <span>Refill</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="solaia-card rounded-2xl p-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Moon className="w-4 h-4 text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#0F356B] shrink-0" aria-hidden="true" />
              <div>
                <p className="text-sm font-medium">Protocol v1.2 · Coach Verified</p>
                <p className="text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">Next check-in with Dr. Elena on Nov 28</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('progress')}
              className="text-xs font-medium text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B] hover:underline whitespace-nowrap"
            >
              Compare Photos
            </button>
          </section>

          <div className="flex items-start gap-2 px-1 text-xs text-[#52708F] dark:text-[#86A3C2] navy:text-[#1E3A5F]">
            <ShieldAlert className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
            <span>Solaia guidance is educational and cosmetic, not a substitute for clinical medical diagnosis.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
