import { useState } from 'react';
import { ArrowRight, CheckCircle2, Circle, Compass, Plus, ShieldAlert, Sparkles, Stethoscope } from 'lucide-react';
import type { LifeDomainKey, LifeJourney, SubscriptionPlanTier } from '../types';
import type { ActiveTab } from './AppShell';

interface JourneysHubViewProps {
  journeys: LifeJourney[];
  subscriptionPlan: SubscriptionPlanTier;
  onSelectPlan: (plan: SubscriptionPlanTier) => void;
  onActivateJourney: (journeyId: string) => void;
  onToggleStep: (journeyId: string, stepId: string) => void;
  onTriggerExpertReview: (journeyId: string) => void;
  onCreateCustomJourney: (payload: {
    title: string;
    domain: LifeDomainKey;
    goalSummary: string;
    symptomOrTrigger: string;
  }) => void;
  onNavigate: (tab: ActiveTab) => void;
}

const DOMAIN_LABELS: Record<LifeDomainKey, string> = {
  health: 'Health & Chronic Care',
  beauty: 'Skin, Hair & Aesthetics',
  nutrition: 'Nutrition & Fitness',
  home: 'Home & Environment',
  pets: 'Pet Care & Vet',
  plants: 'Plants & Garden',
  finance: 'Personal Finance & Tax',
  career: 'Career & Learning',
  b2b: 'SME & Ops Advisory',
};

const DOMAIN_TARGET_TAB: Record<LifeDomainKey, ActiveTab> = {
  health: 'intake',
  beauty: 'routine',
  nutrition: 'nutrition',
  home: 'living',
  pets: 'living',
  plants: 'living',
  finance: 'growth',
  career: 'growth',
  b2b: 'growth',
};

const PLAN_TIERS: { tier: SubscriptionPlanTier; price: string; summary: string }[] = [
  { tier: 'Free', price: '$0/mo', summary: 'Core tracking · 2 active journeys' },
  { tier: 'Plus', price: '$14/mo', summary: 'Unlimited journeys · AI summaries' },
  { tier: 'Pro', price: '$29/mo', summary: 'Priority expert reviews · CGM/Lab sync' },
  { tier: 'Family', price: '$39/mo', summary: 'Up to 6 household profiles · Pet & Kid guards' },
  { tier: 'Business', price: '$79/mo', summary: 'All 10 SME vertical ops & fleet modules' },
  { tier: 'Enterprise', price: 'Custom', summary: 'SSO, Audit Logs & SLA partner clinics' },
];

export function JourneysHubView({
  journeys,
  subscriptionPlan,
  onSelectPlan,
  onActivateJourney,
  onToggleStep,
  onTriggerExpertReview,
  onCreateCustomJourney,
  onNavigate,
}: JourneysHubViewProps) {
  const [subTab, setSubTab] = useState<'active' | 'library' | 'intake' | 'plans'>('active');
  const [domainFilter, setDomainFilter] = useState<'All' | LifeDomainKey>('All');
  const [newTitle, setNewTitle] = useState('');
  const [newDomain, setNewDomain] = useState<LifeDomainKey>('health');
  const [newGoal, setNewGoal] = useState('');
  const [newSymptom, setNewSymptom] = useState('');
  const [intakeBanner, setIntakeBanner] = useState<string | null>(null);

  const activeJourneys = journeys.filter((j) => j.status === 'Active');
  const libraryJourneys = journeys.filter(
    (j) => domainFilter === 'All' || j.domain === domainFilter
  );

  const handleSubmitIntake = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newGoal.trim()) return;
    onCreateCustomJourney({
      title: newTitle.trim(),
      domain: newDomain,
      goalSummary: newGoal.trim(),
      symptomOrTrigger: newSymptom.trim() || 'Initial baseline captured via universal intake',
    });
    setIntakeBanner(`Activated "${newTitle.trim()}" with root-cause synthesis & personalized protocol steps.`);
    setNewTitle('');
    setNewGoal('');
    setNewSymptom('');
    setSubTab('active');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-medium tracking-tight">
            Universal Journey Engine
          </h1>
          <p className="text-sm text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mt-1">
            5-stage guided care across Health, Beauty, Nutrition, Home, Pets, Plants, Finance &amp; Business — Intake, Root Cause, Protocol, Expert Review, and Outcome Tracking.
          </p>
        </div>

        <div className="flex flex-wrap gap-1 p-1 rounded-lg bg-[#EDF3FA] dark:bg-[#13263E] navy:bg-[#E7EFF8] border border-[#C6D8E8] dark:border-[#244266] navy:border-[#B7C9E0]">
          {(
            [
              ['active', `Active (${activeJourneys.length})`],
              ['library', `Journey Library (${journeys.length})`],
              ['intake', 'New Domain Intake'],
              ['plans', `Plan · ${subscriptionPlan}`],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSubTab(id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                subTab === id
                  ? 'bg-white dark:bg-[#1C3452] navy:bg-[#0F356B] text-[#0B2239] dark:text-white navy:text-white shadow-xs'
                  : 'bg-transparent text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {intakeBanner && (
        <div className="p-3.5 rounded-xl bg-[#ECFDF5] dark:bg-[#0F2F23] navy:bg-[#EDF3FA] border border-[#0F6B46]/30 navy:border-[#0F356B]/40 text-xs text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B] flex items-center justify-between gap-3">
          <span className="font-medium">{intakeBanner}</span>
          <button
            type="button"
            onClick={() => setIntakeBanner(null)}
            className="underline shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* ACTIVE JOURNEYS PIPELINE */}
      {subTab === 'active' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {activeJourneys.map((j) => {
            const doneSteps = j.protocolSteps.filter((s) => s.completed).length;
            const targetTab = DOMAIN_TARGET_TAB[j.domain];
            return (
              <article key={j.id} className="solaia-card rounded-2xl p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]">
                      {DOMAIN_LABELS[j.domain]} · Confidence {j.confidencePct}% · Risk {j.riskLevel}
                    </p>
                    <h2 className="text-xl font-medium mt-0.5">{j.title}</h2>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono-num text-xl font-semibold text-[#0B2239] dark:text-white navy:text-[#091D3E]">
                      {j.currentScore}/{j.targetScore}
                    </p>
                    <p className="text-[11px] text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                      Baseline {j.baselineScore}
                    </p>
                  </div>
                </div>

                <p className="text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] leading-relaxed">
                  {j.goalSummary}
                </p>

                <div className="p-3 rounded-lg bg-[#F4F8FB] dark:bg-[#13263E] navy:bg-[#F3F6FA] border border-[#D5E2EE] dark:border-[#244266] navy:border-[#B7C9E0] text-xs space-y-1">
                  <p className="font-semibold text-[#0B2239] dark:text-white navy:text-[#091D3E]">
                    Root-Cause Profile
                  </p>
                  <p className="text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                    {j.rootCauseSummary}
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold">
                      Protocol Steps ({doneSteps}/{j.protocolSteps.length})
                    </span>
                    <span className="text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                      Lead: {j.assignedSpecialist}
                    </span>
                  </div>
                  <div className="divide-y divide-[#EDF3FA] dark:divide-[#1C3452] navy:divide-[#D5E1F0]">
                    {j.protocolSteps.map((step) => (
                      <button
                        key={step.id}
                        type="button"
                        onClick={() => onToggleStep(j.id, step.id)}
                        className="w-full py-2 flex items-center justify-between gap-3 text-left group"
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          {step.completed ? (
                            <CheckCircle2 className="w-4 h-4 text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B] shrink-0" />
                          ) : (
                            <Circle className="w-4 h-4 text-[#7FA0C7] group-hover:text-[#0F6B46] shrink-0" />
                          )}
                          <span
                            className={`text-xs truncate ${
                              step.completed
                                ? 'line-through text-[#52708F] dark:text-[#86A3C2]'
                                : 'font-medium'
                            }`}
                          >
                            {step.label}
                          </span>
                        </span>
                        <span className="font-mono-num text-[11px] text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F] shrink-0">
                          {step.cadence}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#D5E1F0] flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onTriggerExpertReview(j.id)}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 ${
                      j.expertReviewTriggered
                        ? 'border-[#0F6B46] bg-[#ECFDF5] dark:bg-[#0F2F23] text-[#0F6B46] dark:text-[#7CC6A5] navy:border-[#0F356B] navy:bg-[#E7EFF8] navy:text-[#0F356B]'
                        : 'border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] hover:bg-[#EDF3FA] dark:hover:bg-[#13263E]'
                    }`}
                  >
                    <Stethoscope className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {j.expertReviewTriggered ? 'Expert Review Requested' : 'Request Expert Review'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate(targetTab)}
                    className="px-3.5 py-1.5 rounded-lg bg-[#0F6B46] hover:bg-[#0A4F34] navy:bg-[#0F356B] navy:hover:bg-[#09234A] text-white text-xs font-medium inline-flex items-center gap-1.5"
                  >
                    <span>Open Domain Workspace</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* JOURNEY LIBRARY & CATALOG */}
      {subTab === 'library' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {(['All', 'health', 'beauty', 'nutrition', 'pets', 'plants', 'finance'] as const).map((dom) => (
              <button
                key={dom}
                type="button"
                onClick={() => setDomainFilter(dom)}
                className={`px-3 py-1.5 rounded-lg border text-xs font-medium ${
                  domainFilter === dom
                    ? 'bg-[#0F6B46] border-[#0F6B46] navy:bg-[#0F356B] navy:border-[#0F356B] text-white'
                    : 'border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]'
                }`}
              >
                {dom === 'All' ? 'All Domains' : DOMAIN_LABELS[dom]}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {libraryJourneys.map((j) => (
              <article key={j.id} className="solaia-card rounded-2xl p-5 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]">
                      {DOMAIN_LABELS[j.domain]}
                    </span>
                    <span className="font-mono-num text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                      {j.status}
                    </span>
                  </div>
                  <h2 className="text-base font-semibold">{j.title}</h2>
                  <p className="text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                    {j.goalSummary}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#D5E1F0] flex items-center justify-between">
                  <span className="text-xs text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                    {j.protocolSteps.length} steps
                  </span>
                  {j.status === 'Active' ? (
                    <button
                      type="button"
                      onClick={() => setSubTab('active')}
                      className="text-xs font-medium text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B] hover:underline"
                    >
                      View Active
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        onActivateJourney(j.id);
                        setSubTab('active');
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#0F6B46] hover:bg-[#0A4F34] navy:bg-[#0F356B] navy:hover:bg-[#09234A] text-white text-xs font-medium inline-flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Activate Journey</span>
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* UNIVERSAL DOMAIN INTAKE GENERATOR */}
      {subTab === 'intake' && (
        <form onSubmit={handleSubmitIntake} className="solaia-card rounded-2xl p-6 max-w-2xl space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]" aria-hidden="true" />
            <h2 className="text-xl font-medium">Stage 1: Universal Domain Intake &amp; Root-Cause Generator</h2>
          </div>
          <p className="text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
            Describe any personal, family, pet, plant, financial, or SME goal to generate a structured root-cause profile and 3-step protocol.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
            <div>
              <label htmlFor="jrn-domain" className="block font-medium mb-1">Life or Business Domain</label>
              <select
                id="jrn-domain"
                value={newDomain}
                onChange={(e) => setNewDomain(e.target.value as LifeDomainKey)}
                className="w-full px-3 py-2 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white text-sm"
              >
                {(Object.keys(DOMAIN_LABELS) as LifeDomainKey[]).map((k) => (
                  <option key={k} value={k}>{DOMAIN_LABELS[k]}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="jrn-title" className="block font-medium mb-1">Journey Title</label>
              <input
                id="jrn-title"
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g., Restorative Sleep & Cortisol Balance"
                className="w-full px-3 py-2 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white text-sm"
              />
            </div>
          </div>

          <div className="text-xs">
            <label htmlFor="jrn-goal" className="block font-medium mb-1">Primary Target Outcome</label>
            <input
              id="jrn-goal"
              type="text"
              value={newGoal}
              onChange={(e) => setNewGoal(e.target.value)}
              placeholder="e.g., Fall asleep within 20 minutes and reach 7.5h average sleep"
              className="w-full px-3 py-2 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white text-sm"
            />
          </div>

          <div className="text-xs">
            <label htmlFor="jrn-symptom" className="block font-medium mb-1">Current Challenge, Trigger or Metric Baseline</label>
            <textarea
              id="jrn-symptom"
              rows={3}
              value={newSymptom}
              onChange={(e) => setNewSymptom(e.target.value)}
              placeholder="Share symptoms, schedule bottlenecks, or target numbers..."
              className="w-full px-3 py-2 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white text-sm"
            />
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-[#0F6B46] hover:bg-[#0A4F34] navy:bg-[#0F356B] navy:hover:bg-[#09234A] text-white text-sm font-medium inline-flex items-center gap-2"
          >
            <Compass className="w-4 h-4" aria-hidden="true" />
            <span>Synthesize Root-Cause &amp; Activate Journey</span>
          </button>
        </form>
      )}

      {/* SUBSCRIPTION TIERS */}
      {subTab === 'plans' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {PLAN_TIERS.map((plan) => {
              const active = subscriptionPlan === plan.tier;
              return (
                <div
                  key={plan.tier}
                  className={`solaia-card rounded-2xl p-5 flex flex-col justify-between space-y-4 ${
                    active ? 'ring-2 ring-[#0F6B46] dark:ring-[#7CC6A5] navy:ring-[#0F356B]' : ''
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-medium">{plan.tier}</h3>
                      <span className="font-mono-num text-base font-semibold text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]">
                        {plan.price}
                      </span>
                    </div>
                    <p className="text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                      {plan.summary}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectPlan(plan.tier)}
                    className={`w-full py-2 rounded-lg text-xs font-medium ${
                      active
                        ? 'bg-[#EDF3FA] dark:bg-[#13263E] navy:bg-[#E7EFF8] text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]'
                        : 'bg-[#0F6B46] hover:bg-[#0A4F34] navy:bg-[#0F356B] navy:hover:bg-[#09234A] text-white'
                    }`}
                  >
                    {active ? 'Current Workspace Plan' : `Switch to ${plan.tier}`}
                  </button>
                </div>
              );
            })}
          </div>
          <div className="flex items-center gap-2 text-xs text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
            <ShieldAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Plans govern household seats, B2B verticals, and included async clinical reviews.</span>
          </div>
        </div>
      )}
    </div>
  );
}
