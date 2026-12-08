import { useState } from 'react';
import { AlertTriangle, ArrowLeftRight, CheckCircle2, Circle, History, Plus, RefreshCw, Share2 } from 'lucide-react';
import type {
  IngredientWarning,
  InventoryProduct,
  ProductItem,
  ProtocolVersion,
  RefillPrediction,
  RoutinePeriod,
  RoutineStep,
} from '../types';

interface RoutineProtocolViewProps {
  steps: RoutineStep[];
  warnings: IngredientWarning[];
  versions: ProtocolVersion[];
  auditTrail: { id: string; timestamp: string; actor: string; change: string }[];
  refills: RefillPrediction[];
  products: ProductItem[];
  inventory: InventoryProduct[];
  onToggleStep: (stepId: string) => void;
  onAddStep: (step: Omit<RoutineStep, 'id'>) => void;
  onRemoveStep: (stepId: string) => void;
  onSubstituteStep: (stepId: string, newProduct: ProductItem) => void;
  onAddRefillToCart: (productId: string) => void;
  onShareRoutineToFeed: (period: RoutinePeriod) => void;
}

export function RoutineProtocolView({
  steps,
  warnings,
  versions,
  auditTrail,
  refills,
  products,
  onToggleStep,
  onAddStep,
  onRemoveStep,
  onSubstituteStep,
  onAddRefillToCart,
  onShareRoutineToFeed,
}: RoutineProtocolViewProps) {
  const [period, setPeriod] = useState<RoutinePeriod>('morning');
  const [subTargetStepId, setSubTargetStepId] = useState<string | null>(null);

  // Add step form
  const [newTitle, setNewTitle] = useState('');
  const [newProduct, setNewProduct] = useState('');
  const [newActives, setNewActives] = useState('');
  const [newFreq, setNewFreq] = useState('2x Weekly PM');

  const periodSteps = steps.filter((s) => s.period === period);

  const handleAddStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newProduct.trim()) return;
    onAddStep({
      period,
      order: periodSteps.length + 1,
      title: newTitle.trim(),
      productName: newProduct.trim(),
      actives: newActives
        .split(',')
        .map((a) => a.trim())
        .filter(Boolean),
      frequency: newFreq,
      introductionWeek: 1,
      completedToday: false,
      notes: 'Added via Routine Builder.',
    });
    setNewTitle('');
    setNewProduct('');
    setNewActives('');
  };

  const quickAddConflictTest = () => {
    onAddStep({
      period: 'evening',
      order: steps.filter((s) => s.period === 'evening').length + 1,
      title: 'Acid Exfoliant',
      productName: 'Glycolic 8% Resurfacing Tonic',
      actives: ['Glycolic Acid (AHA)'],
      frequency: 'Daily PM',
      introductionWeek: 1,
      completedToday: false,
      notes: 'Added to check compatibility with evening retinoid/bakuchiol.',
    });
    setPeriod('evening');
  };

  const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-medium tracking-tight">Routine Builder &amp; Protocol</h1>
          <p className="text-sm text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mt-1">
            Morning, evening, weekly, and hair protocols with live active compatibility checks and gradual introduction pacing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onShareRoutineToFeed(period)}
            className="px-3.5 py-2 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] navy:bg-white navy:text-[#091D3E] text-xs font-medium hover:bg-[#EDF3FA] dark:hover:bg-[#172E4A] navy:hover:bg-[#E7EFF8] flex items-center gap-1.5 whitespace-nowrap"
          >
            <Share2 className="w-3.5 h-3.5 text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]" aria-hidden="true" />
            <span>Share {period} Routine to Feed</span>
          </button>

          <div className="flex items-center gap-1 p-1 bg-[#EDF3FA] dark:bg-[#13263E] navy:bg-[#E7EFF8] rounded-lg">
            {(
              [
                ['morning', 'Morning'],
                ['evening', 'Evening'],
                ['weekly', 'Weekly'],
                ['hair', 'Hair & Scalp'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setPeriod(id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  period === id
                    ? 'bg-white dark:bg-[#1C3452] navy:bg-white text-[#0B2239] dark:text-white navy:text-[#091D3E] shadow-xs'
                    : 'text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Live Ingredient Compatibility Guard */}
      {warnings.length > 0 && (
        <div className="bg-white dark:bg-[#0D1B2E] navy:bg-white border border-[#B91C1C]/40 rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-[#B91C1C] dark:text-[#FCA5A5]">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <h2 className="font-sans text-sm font-semibold">Ingredient Compatibility Warning</h2>
          </div>
          {warnings.map((w) => (
            <div key={w.id} className="text-xs space-y-1 pb-2 last:pb-0 border-b last:border-b-0 border-[#EDF3FA] dark:border-[#1C3452] navy:border-[#D5E1F0]">
              <p className="font-semibold text-[#0B2239] dark:text-white navy:text-[#091D3E]">{w.title}</p>
              <p className="text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">{w.detail}</p>
              <p className="text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B] font-medium">Suggested Fix: {w.substitutionHint}</p>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Routine Steps + Add Step */}
        <div className="lg:col-span-7 space-y-6">
          <section className="bg-white dark:bg-[#0D1B2E] navy:bg-white border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-xl font-medium capitalize">{period} Steps ({periodSteps.length})</h2>
              <button
                type="button"
                onClick={quickAddConflictTest}
                className="text-xs font-medium text-[#3D5E80] hover:text-[#0B2239] dark:text-[#9FB8D3] dark:hover:text-white navy:text-[#0F356B] navy:hover:text-[#09234A] underline"
              >
                Test AHA + Evening Conflict
              </button>
            </div>

            <div className="divide-y divide-[#EDF3FA] dark:divide-[#1C3452] navy:divide-[#D5E1F0]">
              {periodSteps.map((step, idx) => (
                <div key={step.id} className="py-4 first:pt-0 last:pb-0 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onToggleStep(step.id)}
                      className="flex items-start gap-3 text-left flex-1"
                    >
                      {step.completedToday ? (
                        <CheckCircle2 className="w-5 h-5 text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B] shrink-0 mt-0.5" />
                      ) : (
                        <Circle className="w-5 h-5 text-[#7FA0C7] navy:text-[#6B87AB] shrink-0 mt-0.5" />
                      )}
                      <div>
                        <p className="text-sm font-medium">
                          <span className="font-mono-num text-xs text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mr-1.5">0{idx + 1}.</span>
                          {step.title} — {step.productName}
                        </p>
                        <p className="text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mt-0.5">
                          Actives: {step.actives.join(', ') || 'Hydrating base'} · {step.frequency} · Introduce Week {step.introductionWeek}
                        </p>
                        {step.notes && (
                          <p className="text-xs text-[#52708F] dark:text-[#86A3C2] navy:text-[#1E3A5F] mt-1">{step.notes}</p>
                        )}
                      </div>
                    </button>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setSubTargetStepId(subTargetStepId === step.id ? null : step.id)}
                        className="px-2.5 py-1 rounded border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] text-xs font-medium hover:bg-[#EDF3FA] dark:hover:bg-[#172E4A] navy:hover:bg-[#E7EFF8] flex items-center gap-1"
                      >
                        <ArrowLeftRight className="w-3 h-3" />
                        <span>Swap</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveStep(step.id)}
                        className="text-xs text-[#B91C1C] hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  </div>

                  {subTargetStepId === step.id && (
                    <div className="ml-8 p-3 rounded-lg bg-[#F4F8FB] dark:bg-[#13263E] navy:bg-[#F3F6FA] border border-[#D5E2EE] dark:border-[#244266] navy:border-[#B7C9E0] space-y-2">
                      <p className="text-xs font-medium">Substitute for sensitivity, budget, or stock:</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {products.slice(0, 4).map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                              onSubstituteStep(step.id, p);
                              setSubTargetStepId(null);
                            }}
                            className="p-2 rounded border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0D1B2E] navy:bg-white text-left text-xs hover:border-[#0F6B46] navy:hover:border-[#0F356B]"
                          >
                            <p className="font-medium truncate">{p.name}</p>
                            <p className="text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                              {p.tier} · ${p.price}
                            </p>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <form onSubmit={handleAddStep} className="pt-4 border-t border-[#EDF3FA] dark:border-[#1C3452] navy:border-[#D5E1F0] space-y-3">
              <p className="text-xs font-semibold text-[#1E3B58] dark:text-[#9FB8D3] navy:text-[#091D3E]">Add Custom Routine Step</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Step role (e.g. Antioxidant)"
                  className="px-3 py-2 text-xs rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
                />
                <input
                  type="text"
                  value={newProduct}
                  onChange={(e) => setNewProduct(e.target.value)}
                  placeholder="Product name"
                  className="px-3 py-2 text-xs rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
                />
                <input
                  type="text"
                  value={newActives}
                  onChange={(e) => setNewActives(e.target.value)}
                  placeholder="Actives (e.g. Retinol 0.3%, Ceramide)"
                  className="px-3 py-2 text-xs rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
                />
                <input
                  type="text"
                  value={newFreq}
                  onChange={(e) => setNewFreq(e.target.value)}
                  placeholder="Frequency"
                  className="px-3 py-2 text-xs rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#0F6B46] navy:bg-[#0F356B] navy:hover:bg-[#09234A] text-white text-xs font-medium inline-flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add to {period}</span>
              </button>
            </form>
          </section>

          {/* Weekly Calendar & Gradual Introduction Schedule */}
          <section className="bg-white dark:bg-[#0D1B2E] navy:bg-white border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] rounded-xl p-6 space-y-4">
            <h2 className="text-lg font-medium">Weekly Introduction &amp; Cadence Calendar</h2>
            <div className="grid grid-cols-7 gap-2 text-center text-xs">
              {weekDays.map((day) => (
                <div key={day} className="p-2.5 rounded-lg border border-[#EDF3FA] dark:border-[#1C3452] navy:border-[#D5E1F0] navy:bg-[#F3F6FA] space-y-1.5">
                  <p className="font-semibold">{day}</p>
                  <p className="text-[11px] text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">AM Core</p>
                  <p className="text-[11px] text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B] font-medium">
                    {day === 'Tue' || day === 'Fri'
                      ? 'Bakuchiol'
                      : day === 'Sun'
                        ? 'PHA Mask'
                        : day === 'Mon' || day === 'Wed' || day === 'Sat'
                          ? 'Scalp Elixir'
                          : 'Barrier Balm'}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right 5 cols: Diet/Lifestyle, Refill Planner, Protocol Versions & Audit Trail */}
        <div className="lg:col-span-5 space-y-6">
          <section className="bg-white dark:bg-[#0D1B2E] navy:bg-white border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] rounded-xl p-6 space-y-3">
            <h2 className="text-lg font-medium">Diet, Hydration &amp; Lifestyle Plan</h2>
            <ul className="space-y-2 text-xs text-[#1E3B58] dark:text-[#B4CFE8] navy:text-[#1E3A5F]">
              <li><strong className="text-[#0B2239] dark:text-white navy:text-[#091D3E]">Hydration &amp; Lipids:</strong> 2.2L water daily + omega-3 rich foods (walnuts, flax, wild salmon) to support ceramide synthesis.</li>
              <li><strong className="text-[#0B2239] dark:text-white navy:text-[#091D3E]">Sleep &amp; Cortisol:</strong> Target 7.5h sleep; run bedroom humidifier at 45–50% RH during dry winter nights.</li>
              <li><strong className="text-[#0B2239] dark:text-white navy:text-[#091D3E]">UV Discipline:</strong> Mineral SPF 45 every morning, even indoors near south/west windows.</li>
            </ul>
          </section>

          <section className="bg-white dark:bg-[#0D1B2E] navy:bg-white border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] rounded-xl p-6 space-y-4">
            <h2 className="text-lg font-medium">Refill Forecast</h2>
            <div className="space-y-3">
              {refills.map((r) => (
                <div key={r.productId} className="flex items-center justify-between gap-3 text-xs pb-2.5 last:pb-0 border-b last:border-b-0 border-[#EDF3FA] dark:border-[#1C3452] navy:border-[#D5E1F0]">
                  <div>
                    <p className="font-medium text-sm">{r.productName}</p>
                    <p className="font-mono-num text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                      {r.daysRemaining} days remaining · Est. empty {r.estimatedRunOutDate}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onAddRefillToCart(r.productId)}
                    className="px-2.5 py-1.5 rounded border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] hover:border-[#0F6B46] navy:hover:border-[#0F356B] navy:text-[#091D3E] text-xs font-medium flex items-center gap-1 whitespace-nowrap"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Reorder</span>
                  </button>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-white dark:bg-[#0D1B2E] navy:bg-white border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#0F356B]" />
              <h2 className="text-lg font-medium">Protocol Versions &amp; Audit Trail</h2>
            </div>
            <div className="space-y-3">
              {versions.map((v) => (
                <div key={v.version} className="text-xs pb-2.5 border-b last:border-b-0 border-[#EDF3FA] dark:border-[#1C3452] navy:border-[#D5E1F0]">
                  <div className="flex items-center justify-between font-medium">
                    <span className="font-mono-num">{v.version}</span>
                    <span className="text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">{v.updatedAt}</span>
                  </div>
                  <p className="text-[#1E3B58] dark:text-[#B4CFE8] navy:text-[#1E3A5F] mt-1">{v.summary}</p>
                  <p className="text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mt-0.5">Reviewed by {v.updatedBy}</p>
                </div>
              ))}
            </div>
            <div className="pt-2 border-t border-[#EDF3FA] dark:border-[#1C3452] navy:border-[#D5E1F0] space-y-1.5">
              <p className="text-xs font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#091D3E]">Recent Coach Changes</p>
              {auditTrail.slice(0, 3).map((a) => (
                <p key={a.id} className="text-[11px] text-[#3D5E80] dark:text-[#86A3C2] navy:text-[#1E3A5F]">
                  <span className="font-mono-num">{a.timestamp}</span> — {a.change}
                </p>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
