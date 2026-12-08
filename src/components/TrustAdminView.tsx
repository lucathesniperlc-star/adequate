import { useState } from 'react';
import {
  AlertOctagon,
  BarChart3,
  Check,
  FileCheck2,
  ShieldCheck,
  Sliders,
  X,
} from 'lucide-react';
import type {
  AdverseEventReport,
  AuditLogEntry,
  FeatureFlags,
  ModerationQueueItem,
  WorkspaceTenantType,
} from '../types';

interface TrustAdminViewProps {
  moderationQueue: ModerationQueueItem[];
  adverseEvents: AdverseEventReport[];
  activeBatchRecall: { batchCode: string; productName: string; reason: string; notifiedCount: number };
  featureFlags?: FeatureFlags;
  auditLogs?: AuditLogEntry[];
  workspaceType?: WorkspaceTenantType;
  onToggleFeatureFlag?: (flag: keyof FeatureFlags) => void;
  onModerationAction: (id: string, status: 'Approved' | 'Removed') => void;
  onReportAdverseEvent: (report: Omit<AdverseEventReport, 'id' | 'reportedAt' | 'status'>) => void;
  onTriggerBatchNotice: () => void;
}

const FLAG_META: { key: keyof FeatureFlags; label: string; desc: string }[] = [
  { key: 'healthBeauty', label: 'Health, Skin & Beauty Intake', desc: 'Intake engine, symptom diary, routine builder & progress comparison' },
  { key: 'nutritionFitness', label: 'Food, Nutrition & Fitness', desc: 'Diet preferences, allergen screening, post-meal glucose & workouts' },
  { key: 'homePetsPlants', label: 'Home, Pets & Plants', desc: 'Indoor AQI/TDS telemetry, pet health passports & botanical moisture tracking' },
  { key: 'financeCareerB2b', label: 'Finance, Career & 10 B2B Modules', desc: 'SIP/budget calculator, career pipeline & SME operational workspaces' },
  { key: 'expertMarketplace', label: 'Expert Booking Marketplace', desc: 'Dermatologist, Dietitian, Vet, Horticulturist & Advisor booking' },
  { key: 'communityFeed', label: 'Social Stream & Circles', desc: 'Home feed, stories, follower requests, concern circles & direct threads' },
  { key: 'aiAssistant', label: 'AI Copilot & Triage', desc: 'Domain-aware AI chat & automated red-flag escalation' },
  { key: 'commerceStore', label: 'Marketplace & Auto-Refills', desc: 'Products catalog, subscription plans, gift cards & order tracking' },
];

export function TrustAdminView({
  moderationQueue,
  adverseEvents,
  activeBatchRecall,
  featureFlags,
  auditLogs = [],
  workspaceType = 'Family Household',
  onToggleFeatureFlag,
  onModerationAction,
  onReportAdverseEvent,
  onTriggerBatchNotice,
}: TrustAdminViewProps) {
  const [adminTab, setAdminTab] = useState<'moderation' | 'flags' | 'analytics' | 'audit'>('moderation');
  const [aeProduct, setAeProduct] = useState('Niacinamide + Ectoin Calm Serum');
  const [aeBatch, setAeBatch] = useState('AB-2609-C');
  const [aeSymptoms, setAeSymptoms] = useState('');
  const [aeSeverity, setAeSeverity] = useState<AdverseEventReport['severity']>('Mild');
  const [recallSent, setRecallSent] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-medium tracking-tight">
            Trust, Feature Flags &amp; Platform Governance
          </h1>
          <p className="text-sm text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mt-1">
            Moderation &amp; batch recalls, live module feature flags ({workspaceType}), SaaS revenue telemetry, and immutable audit logs.
          </p>
        </div>

        <div className="flex flex-wrap gap-1 p-1 rounded-lg bg-[#EDF3FA] dark:bg-[#13263E] navy:bg-[#E7EFF8] border border-[#C6D8E8] dark:border-[#244266] navy:border-[#B7C9E0]">
          {(
            [
              ['moderation', 'Moderation & Recalls'],
              ['flags', 'Tenants & Feature Flags'],
              ['analytics', 'Revenue & Analytics'],
              ['audit', `Audit Logs (${auditLogs.length})`],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setAdminTab(id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                adminTab === id
                  ? 'bg-white dark:bg-[#1C3452] navy:bg-[#0F356B] text-[#0B2239] dark:text-white navy:text-white shadow-xs'
                  : 'bg-transparent text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Business & Protocol KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 bg-white dark:bg-[#0D1B2E] navy:bg-white border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] rounded-xl p-5">
        <div>
          <p className="text-xs text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">Monthly Recurring Revenue</p>
          <p className="text-2xl font-mono-num font-medium mt-1">$184,200</p>
          <p className="text-[11px] text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B] font-medium">ARR $2.21M (+18% QoQ)</p>
        </div>
        <div>
          <p className="text-xs text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">30-Day Active Retention</p>
          <p className="text-2xl font-mono-num font-medium mt-1">81.4%</p>
          <p className="text-[11px] text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">LTV $348 · CAC $41 (8.5x)</p>
        </div>
        <div>
          <p className="text-xs text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">Auto-Refill Conversion</p>
          <p className="text-2xl font-mono-num font-medium mt-1">64.8%</p>
          <p className="text-[11px] text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">Across Care, Pets &amp; Supplements</p>
        </div>
        <div>
          <p className="text-xs text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">Multi-Vertical Journeys / User</p>
          <p className="text-2xl font-mono-num font-medium mt-1">3.4</p>
          <p className="text-[11px] text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">99.98% API availability</p>
        </div>
      </div>

      {/* TAB 1: MODERATION & RECALLS */}
      {adminTab === 'moderation' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Content Moderation & Claim Review Queue */}
          <section className="lg:col-span-7 bg-white dark:bg-[#0D1B2E] navy:bg-white border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]" />
              <h2 className="text-xl font-medium">Moderation &amp; Claim Review Queue</h2>
            </div>

            <div className="divide-y divide-[#EDF3FA] dark:divide-[#1C3452] navy:divide-[#D5E1F0]">
              {moderationQueue.map((item) => (
                <div key={item.id} className="py-4 first:pt-0 last:pb-0 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold">
                      {item.source} · {item.author}
                    </span>
                    <span
                      className={`font-medium ${
                        item.status === 'Removed'
                          ? 'text-[#B91C1C]'
                          : item.status === 'Approved'
                            ? 'text-[#15803D] navy:text-[#0F356B]'
                            : 'text-[#B45309]'
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                  <p className="text-sm text-[#1E3B58] dark:text-[#9FB8D3] navy:text-[#091D3E]">&ldquo;{item.excerpt}&rdquo;</p>
                  <p className="text-xs text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">Flagged Reason: {item.reason}</p>

                  {item.status === 'Pending' && (
                    <div className="flex gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => onModerationAction(item.id, 'Removed')}
                        className="px-3 py-1 rounded bg-[#B91C1C] text-white text-xs font-medium flex items-center gap-1"
                      >
                        <X className="w-3 h-3" />
                        <span>Remove / Block Claim</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onModerationAction(item.id, 'Approved')}
                        className="px-3 py-1 rounded border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] navy:text-[#091D3E] navy:hover:bg-[#E7EFF8] text-xs font-medium flex items-center gap-1"
                      >
                        <Check className="w-3 h-3" />
                        <span>Approve with Disclaimer</span>
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Adverse Event Reporting & Batch Recall */}
          <div className="lg:col-span-5 space-y-6">
            <section className="bg-white dark:bg-[#0D1B2E] navy:bg-white border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] rounded-xl p-6 space-y-4">
              <div className="flex items-center gap-2 text-[#B91C1C] dark:text-[#FCA5A5]">
                <AlertOctagon className="w-4 h-4" />
                <h2 className="text-lg font-medium">Adverse-Event &amp; Recall Center</h2>
              </div>

              <div className="p-3.5 rounded-lg bg-[#F4F8FB] dark:bg-[#13263E] navy:bg-[#F3F6FA] border border-[#D5E2EE] dark:border-[#244266] navy:border-[#B7C9E0] text-xs space-y-1.5">
                <p className="font-semibold">
                  Batch Recall Notice: {activeBatchRecall.batchCode} · {activeBatchRecall.productName}
                </p>
                <p className="text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">{activeBatchRecall.reason}</p>
                <div className="flex items-center justify-between pt-1">
                  <span className="font-mono-num">{activeBatchRecall.notifiedCount} buyers notified</span>
                  <button
                    type="button"
                    onClick={() => {
                      onTriggerBatchNotice();
                      setRecallSent(true);
                    }}
                    className="text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B] font-medium hover:underline"
                  >
                    {recallSent ? 'Batch Alert Dispatched' : 'Send Follow-Up Replacement'}
                  </button>
                </div>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!aeSymptoms.trim()) return;
                  onReportAdverseEvent({
                    userHandle: '@mayalin',
                    productName: aeProduct,
                    batchCode: aeBatch,
                    symptoms: aeSymptoms.trim(),
                    severity: aeSeverity,
                  });
                  setAeSymptoms('');
                }}
                className="space-y-2.5 pt-2 border-t border-[#EDF3FA] dark:border-[#1C3452] navy:border-[#D5E1F0]"
              >
                <p className="text-xs font-medium">Log Adverse Reaction / Batch Check</p>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={aeProduct}
                    onChange={(e) => setAeProduct(e.target.value)}
                    aria-label="Product name"
                    className="px-2.5 py-1.5 text-xs rounded border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
                  />
                  <input
                    type="text"
                    value={aeBatch}
                    onChange={(e) => setAeBatch(e.target.value)}
                    aria-label="Batch code"
                    className="px-2.5 py-1.5 text-xs rounded border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E] font-mono-num"
                  />
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={aeSymptoms}
                    onChange={(e) => setAeSymptoms(e.target.value)}
                    placeholder="Describe irritation, rash, or reaction..."
                    className="flex-1 px-2.5 py-1.5 text-xs rounded border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
                  />
                  <select
                    aria-label="Severity"
                    value={aeSeverity}
                    onChange={(e) => setAeSeverity(e.target.value as AdverseEventReport['severity'])}
                    className="px-2 py-1.5 text-xs rounded border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
                  >
                    <option value="Mild">Mild</option>
                    <option value="Moderate">Moderate</option>
                    <option value="Severe">Severe</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="w-full py-2 rounded-lg bg-[#0F6B46] navy:bg-[#0F356B] navy:hover:bg-[#09234A] text-white text-xs font-medium"
                >
                  Submit Adverse-Event Report
                </button>
              </form>

              <div className="space-y-2 pt-2">
                {adverseEvents.map((ae) => (
                  <div key={ae.id} className="text-xs border-t border-[#EDF3FA] dark:border-[#1C3452] navy:border-[#D5E1F0] pt-2">
                    <div className="flex justify-between font-medium">
                      <span>
                        {ae.productName} ({ae.batchCode})
                      </span>
                      <span>{ae.status}</span>
                    </div>
                    <p className="text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                      {ae.severity} · {ae.symptoms}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* TAB 2: FEATURE FLAGS & MULTI-TENANT CONFIGURATION */}
      {adminTab === 'flags' && featureFlags && onToggleFeatureFlag && (
        <section className="bg-white dark:bg-[#0D1B2E] navy:bg-white border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]" />
            <h2 className="text-xl font-medium">Live Module Feature Flags ({workspaceType})</h2>
          </div>
          <p className="text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
            Toggle verticals on or off immediately across the workspace navigation sidebar for tiered tenant rollouts.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {FLAG_META.map((item) => {
              const enabled = featureFlags[item.key];
              return (
                <label
                  key={item.key}
                  className="p-4 rounded-xl border border-[#D5E2EE] dark:border-[#244266] navy:border-[#B7C9E0] bg-[#F4F8FB] dark:bg-[#13263E] navy:bg-[#F3F6FA] flex items-center justify-between gap-4 cursor-pointer"
                >
                  <div>
                    <p className="text-sm font-semibold">{item.label}</p>
                    <p className="text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mt-0.5">{item.desc}</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={enabled}
                    onChange={() => onToggleFeatureFlag(item.key)}
                    className="w-4 h-4 accent-[#0F6B46] navy:accent-[#0F356B] shrink-0"
                  />
                </label>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 3: SAAS REVENUE & SEGMENT COHORT ANALYTICS */}
      {adminTab === 'analytics' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="bg-white dark:bg-[#0D1B2E] navy:bg-white border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] rounded-xl p-6 space-y-4 text-xs">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]" />
              <h2 className="text-lg font-medium">Revenue Mix by Vertical &amp; Subscription Tier</h2>
            </div>
            <div className="space-y-3">
              {(
                [
                  ['Plus & Pro Individual Subscriptions', '$72,400/mo', 40],
                  ['Family Household Seat Plans', '$41,800/mo', 23],
                  ['Auto-Refill Consumables (Skin, Pet, Supplements)', '$44,200/mo', 24],
                  ['B2B & Clinic Partner Workspaces', '$25,800/mo', 13],
                ] as const
              ).map(([label, mrr, pct]) => (
                <div key={label} className="space-y-1">
                  <div className="flex justify-between font-medium">
                    <span>{label}</span>
                    <span className="font-mono-num">{mrr} ({pct}%)</span>
                  </div>
                  <div className="h-2 rounded-full bg-[#EDF3FA] dark:bg-[#1C3452] overflow-hidden">
                    <div
                      className="h-full bg-[#0F6B46] dark:bg-[#7CC6A5] navy:bg-[#0F356B] rounded-full"
                      style={{ width: `${pct * 2}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-white dark:bg-[#0D1B2E] navy:bg-white border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] rounded-xl p-6 space-y-3 text-xs">
            <h2 className="text-lg font-medium">CRM Cohort &amp; Regulatory Readiness</h2>
            <p className="text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
              Active tenant distribution: Personal (46%) · Family Household (34%) · SME Business (14%) · Clinic &amp; Partner (6%).
            </p>
            <p className="text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
              Product Information Files (PIF), EU/DPDP Consent Ledgers, Vet Telehealth Disclaimers, and Role Audit Trails verified for Q4 2026.
            </p>
          </section>
        </div>
      )}

      {/* TAB 4: IMMUTABLE AUDIT LOGS */}
      {adminTab === 'audit' && (
        <section className="bg-white dark:bg-[#0D1B2E] navy:bg-white border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <FileCheck2 className="w-4 h-4 text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]" />
            <h2 className="text-xl font-medium">Immutable Governance &amp; Access Audit Log</h2>
          </div>
          <div className="divide-y divide-[#EDF3FA] dark:divide-[#1C3452] navy:divide-[#D5E1F0] text-xs">
            {auditLogs.map((log) => (
              <div key={log.id} className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <p className="font-semibold text-sm">{log.action}</p>
                  <p className="text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                    {log.actor} ({log.role}) · {log.resource}
                  </p>
                </div>
                <span className="font-mono-num text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F] shrink-0">
                  {log.timestamp}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
