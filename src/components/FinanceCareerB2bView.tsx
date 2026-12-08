import { useState } from 'react';
import { Briefcase, Building2, CheckCircle2, Circle, Plus, Wallet } from 'lucide-react';
import type { B2bVerticalKey, B2bWorkspaceModule, CareerApplication, FinanceBudgetItem } from '../types';
import { calculateFinanceSummary } from '../utils/blueprintEngine';

interface FinanceCareerB2bViewProps {
  budgetItems: FinanceBudgetItem[];
  careerApps: CareerApplication[];
  b2bModules: B2bWorkspaceModule[];
  onAddBudgetItem: (item: Omit<FinanceBudgetItem, 'id'>) => void;
  onAdvanceCareerStage: (appId: string, stage: CareerApplication['stage']) => void;
  onAddCareerApp: (app: Omit<CareerApplication, 'id'>) => void;
  onToggleB2bChecklist: (moduleKey: B2bVerticalKey, itemId: string) => void;
}

export function FinanceCareerB2bView({
  budgetItems,
  careerApps,
  b2bModules,
  onAddBudgetItem,
  onAdvanceCareerStage,
  onAddCareerApp,
  onToggleB2bChecklist,
}: FinanceCareerB2bViewProps) {
  const [tab, setTab] = useState<'finance' | 'career' | 'b2b'>('finance');
  const [selectedB2b, setSelectedB2b] = useState<B2bVerticalKey>('SME Financial Health');

  // Finance form
  const [finCat, setFinCat] = useState('');
  const [finType, setFinType] = useState<FinanceBudgetItem['type']>('Savings / SIP');
  const [finAmt, setFinAmt] = useState(500);

  // Career form
  const [carCompany, setCarCompany] = useState('');
  const [carRole, setCarRole] = useState('');
  const [carNext, setCarNext] = useState('Submit tailored portfolio');

  const summary = calculateFinanceSummary(budgetItems);
  const currentB2b = b2bModules.find((m) => m.key === selectedB2b) || b2bModules[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-medium tracking-tight">
            Finance, Career &amp; B2B Workspaces
          </h1>
          <p className="text-sm text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mt-1">
            Cashflow &amp; SIP savings planner, career pipeline &amp; skill prep, plus all 10 SME &amp; niche vertical operations modules.
          </p>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap shrink-0 gap-1 p-1 rounded-lg bg-[#EDF3FA] dark:bg-[#13263E] navy:bg-[#E7EFF8] border border-[#C6D8E8] dark:border-[#244266] navy:border-[#B7C9E0]">
          {(
            [
              ['finance', 'Personal Finance'],
              ['career', 'Career & Learning'],
              ['b2b', 'B2B Verticals (10)'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              aria-pressed={tab === id}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap ${
                tab === id
                  ? 'bg-white dark:bg-[#1C3452] navy:bg-[#0F356B] text-[#0B2239] dark:text-white navy:text-white shadow-xs'
                  : 'bg-transparent text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* FINANCE TAB */}
      {tab === 'finance' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 solaia-card rounded-2xl p-5">
            <div>
              <p className="text-xs text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">Monthly Income</p>
              <p className="text-2xl font-mono-num font-medium mt-1">${summary.totalIncome.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-xs text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">Total Expenses</p>
              <p className="text-2xl font-mono-num font-medium mt-1">${summary.totalExpenses.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-xs text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">Automated Savings / SIP</p>
              <p className="text-2xl font-mono-num font-medium mt-1 text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]">
                ${summary.totalSavings.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">Savings Rate</p>
              <p className="text-2xl font-mono-num font-medium mt-1">{summary.savingsRatePct}%</p>
            </div>
            <div>
              <p className="text-xs text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">6-Mo Reserve Runway</p>
              <p className="text-2xl font-mono-num font-medium mt-1">{summary.runwayMonthsEst} mos</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <section className="lg:col-span-7 solaia-card rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Wallet className="w-4 h-4 text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]" aria-hidden="true" />
                <h2 className="text-lg font-medium">Cashflow &amp; SIP Ledger</h2>
              </div>
              <div className="divide-y divide-[#EDF3FA] dark:divide-[#1C3452] navy:divide-[#D5E1F0]">
                {budgetItems.map((item) => (
                  <div key={item.id} className="py-2.5 flex items-center justify-between text-xs gap-3">
                    <div>
                      <p className="font-medium text-sm">{item.category}</p>
                      <p className="text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">{item.type}</p>
                    </div>
                    <span className="font-mono-num text-sm font-semibold">
                      ${item.monthlyAmount.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!finCat.trim()) return;
                onAddBudgetItem({
                  category: finCat.trim(),
                  type: finType,
                  monthlyAmount: Number(finAmt) || 0,
                });
                setFinCat('');
              }}
              className="lg:col-span-5 solaia-card rounded-2xl p-6 space-y-3.5 text-xs"
            >
              <h3 className="text-base font-medium">Add Income, Expense or SIP Line</h3>
              <input
                type="text"
                value={finCat}
                onChange={(e) => setFinCat(e.target.value)}
                placeholder="Category (e.g., 529 Education Fund)"
                aria-label="Budget category"
                className="w-full px-3 py-2 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white text-sm"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <select
                  aria-label="Line type"
                  value={finType}
                  onChange={(e) => setFinType(e.target.value as FinanceBudgetItem['type'])}
                  className="px-3 py-2 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white"
                >
                  <option value="Income">Income</option>
                  <option value="Essential">Essential</option>
                  <option value="Discretionary">Discretionary</option>
                  <option value="Savings / SIP">Savings / SIP</option>
                </select>
                <input
                  type="number"
                  value={finAmt}
                  onChange={(e) => setFinAmt(Number(e.target.value))}
                  aria-label="Monthly USD amount"
                  className="px-3 py-2 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white font-mono-num"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2 rounded-lg bg-[#0F6B46] hover:bg-[#0A4F34] navy:bg-[#0F356B] text-white font-medium inline-flex items-center justify-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add Cashflow Item</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* CAREER TAB */}
      {tab === 'career' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-7 solaia-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]" aria-hidden="true" />
              <h2 className="text-lg font-medium">Job-Search Pipeline &amp; Upskilling Roadmap</h2>
            </div>

            <div className="divide-y divide-[#EDF3FA] dark:divide-[#1C3452] navy:divide-[#D5E1F0]">
              {careerApps.map((app) => (
                <div key={app.id} className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold">
                      {app.company} · <span className="font-normal">{app.roleTitle}</span>
                    </p>
                    <p className="text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                      Next: {app.nextStep} · <span className="font-mono-num">{app.matchPct}% skill match</span>
                    </p>
                  </div>
                  <select
                    aria-label={`Stage for ${app.company}`}
                    value={app.stage}
                    onChange={(e) => onAdvanceCareerStage(app.id, e.target.value as CareerApplication['stage'])}
                    className="px-2.5 py-1.5 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white text-xs font-medium shrink-0"
                  >
                    <option value="Saved">Saved</option>
                    <option value="Applied">Applied</option>
                    <option value="Interview">Interview</option>
                    <option value="Offer">Offer</option>
                  </select>
                </div>
              ))}
            </div>
          </section>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!carCompany.trim() || !carRole.trim()) return;
              onAddCareerApp({
                company: carCompany.trim(),
                roleTitle: carRole.trim(),
                stage: 'Applied',
                nextStep: carNext.trim() || 'Follow up in 5 days',
                matchPct: 88,
              });
              setCarCompany('');
              setCarRole('');
            }}
            className="lg:col-span-5 solaia-card rounded-2xl p-6 space-y-3 text-xs"
          >
            <h3 className="text-base font-medium">Add Target Role</h3>
            <input
              type="text"
              value={carCompany}
              onChange={(e) => setCarCompany(e.target.value)}
              placeholder="Organization name"
              className="w-full px-3 py-2 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white text-sm"
            />
            <input
              type="text"
              value={carRole}
              onChange={(e) => setCarRole(e.target.value)}
              placeholder="Target role title"
              className="w-full px-3 py-2 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white text-sm"
            />
            <input
              type="text"
              value={carNext}
              onChange={(e) => setCarNext(e.target.value)}
              placeholder="Next milestone"
              className="w-full px-3 py-2 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white text-sm"
            />
            <button
              type="submit"
              className="w-full py-2 rounded-lg bg-[#0F6B46] hover:bg-[#0A4F34] navy:bg-[#0F356B] text-white font-medium"
            >
              Add Application
            </button>
          </form>
        </div>
      )}

      {/* B2B VERTICALS TAB */}
      {tab === 'b2b' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 solaia-card rounded-2xl p-4 space-y-1.5">
            <p className="px-2 text-xs font-semibold text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-2">
              10 Blueprint B2B &amp; Operations Verticals
            </p>
            {b2bModules.map((mod) => (
              <button
                key={mod.key}
                type="button"
                aria-pressed={selectedB2b === mod.key}
                onClick={() => setSelectedB2b(mod.key)}
                className={`w-full px-3 py-2 rounded-lg text-left text-xs font-medium flex items-center justify-between ${
                  selectedB2b === mod.key
                    ? 'bg-[#0F6B46] navy:bg-[#0F356B] text-white'
                    : 'hover:bg-[#EDF3FA] dark:hover:bg-[#13263E] navy:hover:bg-[#E7EFF8]'
                }`}
              >
                <span className="truncate">{mod.key}</span>
                <span className="font-mono-num text-[11px] opacity-90 shrink-0">{mod.primaryMetricValue}</span>
              </button>
            ))}
          </div>

          {currentB2b && (
            <section className="lg:col-span-8 solaia-card rounded-2xl p-6 space-y-5">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]" aria-hidden="true" />
                <h2 className="text-xl font-medium">{currentB2b.key}</h2>
              </div>

              <div className="grid grid-cols-2 gap-4 p-4 rounded-xl bg-[#F4F8FB] dark:bg-[#13263E] navy:bg-[#F3F6FA] border border-[#D5E2EE] dark:border-[#244266] navy:border-[#B7C9E0]">
                <div>
                  <p className="text-xs text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">{currentB2b.primaryMetricLabel}</p>
                  <p className="text-2xl font-mono-num font-semibold mt-0.5">{currentB2b.primaryMetricValue}</p>
                </div>
                <div>
                  <p className="text-xs text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">{currentB2b.secondaryMetricLabel}</p>
                  <p className="text-2xl font-mono-num font-semibold mt-0.5">{currentB2b.secondaryMetricValue}</p>
                </div>
              </div>

              <p className="text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                Insight: {currentB2b.actionHint}
              </p>

              <div className="space-y-2">
                <p className="text-xs font-semibold">Operational Action Checklist</p>
                <div className="divide-y divide-[#EDF3FA] dark:divide-[#1C3452]">
                  {currentB2b.checklist.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onToggleB2bChecklist(currentB2b.key, item.id)}
                      className="w-full py-2.5 flex items-center gap-2.5 text-left text-sm"
                    >
                      {item.done ? (
                        <CheckCircle2 className="w-4 h-4 text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B] shrink-0" />
                      ) : (
                        <Circle className="w-4 h-4 text-[#7FA0C7] shrink-0" />
                      )}
                      <span className={item.done ? 'line-through text-[#52708F]' : ''}>{item.item}</span>
                    </button>
                  ))}
                </div>
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
