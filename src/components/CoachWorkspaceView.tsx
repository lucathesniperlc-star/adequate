import { useState } from 'react';
import { Calendar, CheckCircle2, ClipboardCheck, FileText, ShieldAlert } from 'lucide-react';
import type { CoachClientCase, ProfileAssessment, RoutineStep } from '../types';

interface CoachWorkspaceViewProps {
  cases: CoachClientCase[];
  mayaAssessment: ProfileAssessment;
  mayaRoutine: RoutineStep[];
  auditTrail: { id: string; timestamp: string; actor: string; change: string }[];
  onCoachUpdateProtocol: (stepId: string, frequency: string, note: string) => void;
  onUpdateCaseFlag: (caseId: string, riskFlag: CoachClientCase['riskFlag'], notes: string) => void;
}

export function CoachWorkspaceView({
  cases,
  mayaAssessment,
  mayaRoutine,
  auditTrail,
  onCoachUpdateProtocol,
  onUpdateCaseFlag,
}: CoachWorkspaceViewProps) {
  const [selectedCaseId, setSelectedCaseId] = useState(cases[0]?.id || 'case-1');
  const activeCase = cases.find((c) => c.id === selectedCaseId) || cases[0];

  const [editStepId, setEditStepId] = useState(mayaRoutine[4]?.id || mayaRoutine[0]?.id || '');
  const [editFreq, setEditFreq] = useState('Mon & Thu PM (Buffered)');
  const [editNote, setEditNote] = useState('Apply over Ceramide Cream during winter dryness.');
  const [consultDate, setConsultDate] = useState('2026-11-29 11:00 AM');
  const [consultSaved, setConsultSaved] = useState(false);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-medium tracking-tight">Coach &amp; Clinician Workspace</h1>
        <p className="text-sm text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mt-1">
          Review assigned client cases, modify active protocols with versioned audit trails, and escalate medical flags.
        </p>
      </div>

      {/* Outcome KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 bg-white dark:bg-[#0D1B2E] navy:bg-white border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] rounded-xl p-5">
        <div>
          <p className="text-xs text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">Assigned Active Cases</p>
          <p className="text-2xl font-mono-num font-medium mt-1">{cases.length}</p>
        </div>
        <div>
          <p className="text-xs text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">Mean Protocol Adherence</p>
          <p className="text-2xl font-mono-num font-medium mt-1">84%</p>
        </div>
        <div>
          <p className="text-xs text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">Pending Escalations</p>
          <p className="text-2xl font-mono-num font-medium text-[#B91C1C] mt-1">
            {cases.filter((c) => c.riskFlag !== 'None').length}
          </p>
        </div>
        <div>
          <p className="text-xs text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">Median Response SLA</p>
          <p className="text-2xl font-mono-num font-medium mt-1">1.4h</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Case Queue */}
        <section className="lg:col-span-4 bg-white dark:bg-[#0D1B2E] navy:bg-white border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] rounded-xl p-5 space-y-3">
          <h2 className="text-lg font-medium">Assigned Client Queue</h2>
          <div className="space-y-2">
            {cases.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedCaseId(c.id)}
                className={`w-full text-left p-3.5 rounded-lg border transition-colors ${
                  activeCase?.id === c.id
                    ? 'border-[#0F6B46] bg-[#E6F4EE] dark:bg-[#132E36] navy:border-[#0F356B] navy:bg-[#E5EEF9]'
                    : 'border-[#EDF3FA] dark:border-[#1C3452] navy:border-[#D5E1F0] hover:bg-[#F4F8FB] dark:hover:bg-[#13263E] navy:hover:bg-[#F3F6FA]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold">{c.clientName}</span>
                  <span className="text-xs font-mono-num">{c.adherencePct}% adh.</span>
                </div>
                <p className="text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mt-0.5">
                  {c.segment} · Check-in {c.lastCheckIn}
                </p>
                {c.riskFlag !== 'None' && (
                  <p className="text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5] mt-1">
                    Flag: {c.riskFlag}
                  </p>
                )}
              </button>
            ))}
          </div>
        </section>

        {/* Client 360 Case View + Protocol Editor */}
        {activeCase && (
          <div className="lg:col-span-8 space-y-6">
            <section className="bg-white dark:bg-[#0D1B2E] navy:bg-white border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] rounded-xl p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <h2 className="text-xl font-medium">Case View: {activeCase.clientName}</h2>
                  <p className="text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                    {activeCase.clientName === 'Maya Lin' ? mayaAssessment.segment : activeCase.segment} · Next Consult:{' '}
                    <span className="font-mono-num">{activeCase.nextConsult}</span>
                  </p>
                </div>

                <select
                  aria-label="Case escalation status"
                  value={activeCase.riskFlag}
                  onChange={(e) =>
                    onUpdateCaseFlag(activeCase.id, e.target.value as CoachClientCase['riskFlag'], activeCase.notes)
                  }
                  className="px-3 py-1.5 text-xs rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
                >
                  <option value="None">Status: Nominal</option>
                  <option value="Over-exfoliation">Flag: Over-exfoliation</option>
                  <option value="Adverse Reaction">Flag: Adverse Reaction</option>
                  <option value="Clinician Escalation">Escalate to Dermatologist</option>
                </select>
              </div>

              <div className="p-3.5 rounded-lg bg-[#F4F8FB] dark:bg-[#13263E] navy:bg-[#F3F6FA] border border-[#EDF3FA] dark:border-[#1C3452] navy:border-[#D5E1F0] text-xs space-y-1">
                <div className="flex items-center gap-1.5 font-semibold">
                  <FileText className="w-3.5 h-3.5" />
                  <span>Secure Clinical / Coaching Notes</span>
                </div>
                <p className="text-[#1E3B58] dark:text-[#B4CFE8] navy:text-[#1E3A5F]">{activeCase.notes}</p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <div className="flex items-center gap-2 text-xs">
                  <Calendar className="w-4 h-4 text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#0F356B]" />
                  <input
                    type="text"
                    value={consultDate}
                    onChange={(e) => setConsultDate(e.target.value)}
                    aria-label="Schedule video consultation time"
                    className="px-2.5 py-1.5 rounded border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E] font-mono-num"
                  />
                  <button
                    type="button"
                    onClick={() => setConsultSaved(true)}
                    className="px-3 py-1.5 rounded bg-[#0F6B46] navy:bg-[#0F356B] navy:hover:bg-[#09234A] text-white font-medium"
                  >
                    Schedule Consult
                  </button>
                </div>
                {consultSaved && (
                  <span className="text-xs text-[#15803D] navy:text-[#0F356B] font-medium flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Video consult invite sent
                  </span>
                )}
              </div>
            </section>

            {/* Live Protocol Editor connected to Member Routine */}
            <section className="bg-white dark:bg-[#0D1B2E] navy:bg-white border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] rounded-xl p-6 space-y-4">
              <div className="flex items-center gap-2">
                <ClipboardCheck className="w-4 h-4 text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]" />
                <h2 className="text-lg font-medium">Live Protocol Editor (Updates Member Routine &amp; Audit Trail)</h2>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!editStepId) return;
                  onCoachUpdateProtocol(editStepId, editFreq, editNote);
                }}
                className="grid grid-cols-1 sm:grid-cols-3 gap-3"
              >
                <div>
                  <label htmlFor="coach-step" className="block text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1">
                    Select Protocol Step
                  </label>
                  <select
                    id="coach-step"
                    value={editStepId}
                    onChange={(e) => setEditStepId(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
                  >
                    {mayaRoutine.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.period.toUpperCase()} · {s.productName}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="coach-freq" className="block text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1">
                    Adjusted Frequency
                  </label>
                  <input
                    id="coach-freq"
                    type="text"
                    value={editFreq}
                    onChange={(e) => setEditFreq(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
                  />
                </div>
                <div>
                  <label htmlFor="coach-note" className="block text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1">
                    Behavioral Note
                  </label>
                  <input
                    id="coach-note"
                    type="text"
                    value={editNote}
                    onChange={(e) => setEditNote(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
                  />
                </div>
                <div className="sm:col-span-3 flex justify-end">
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-[#0F6B46] navy:bg-[#0F356B] navy:hover:bg-[#09234A] text-white text-xs font-medium"
                  >
                    Publish Protocol Update
                  </button>
                </div>
              </form>

              <div className="pt-3 border-t border-[#EDF3FA] dark:border-[#1C3452] navy:border-[#D5E1F0] space-y-1.5">
                <p className="text-xs font-semibold text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#091D3E]">Protocol Audit Trail</p>
                {auditTrail.slice(0, 4).map((a) => (
                  <p key={a.id} className="text-xs text-[#1E3B58] dark:text-[#B4CFE8] navy:text-[#1E3A5F]">
                    <span className="font-mono-num text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">{a.timestamp}</span> · {a.actor}: {a.change}
                  </p>
                ))}
              </div>
            </section>

            <div className="flex items-center gap-2 text-xs text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Role-based clinical access logged. Escalations notify licensed dermatology partners.</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
