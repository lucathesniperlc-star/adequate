import { useState, type ChangeEvent } from 'react';
import { ImagePlus, Mic, Send, ShieldAlert, Stethoscope, UserCheck } from 'lucide-react';
import type {
  ChatMessage,
  HealthSafetyProfile,
  LanguageCode,
  ProfileAssessment,
  RoutineStep,
  TriggerInsight,
} from '../types';
import { triageSafetyMessage } from '../utils/careEngine';

interface AiCoachViewProps {
  messages: ChatMessage[];
  language: LanguageCode;
  assessment: ProfileAssessment;
  routineSteps: RoutineStep[];
  triggers: TriggerInsight[];
  healthSafety: HealthSafetyProfile;
  coachEscalated: boolean;
  onAddMessage: (msg: Omit<ChatMessage, 'id'>) => void;
  onEscalateToCoach: (reason: string) => void;
  onToggleLanguage: () => void;
}

export function AiCoachView({
  messages,
  language,
  assessment,
  routineSteps,
  triggers,
  healthSafety,
  coachEscalated,
  onAddMessage,
  onEscalateToCoach,
  onToggleLanguage,
}: AiCoachViewProps) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageMimeType, setImageMimeType] = useState<string | null>(null);
  const [listening, setListening] = useState(false);

  const quickPrompts =
    language === 'hi'
      ? [
          'क्या मैं आज रात बकुचिओल और सेरामाइड क्रीम साथ लगा सकती हूँ?',
          'मेरी त्वचा पर रूखापन कम करने के 3 आसान उपाय बताएं',
        ]
      : [
          'Can I layer Niacinamide + Ectoin before Bakuchiol tonight?',
          'My cheeks feel slightly warm after windy weather — how should I simplify?',
          'Summarize my 5-week progress and next refill timing',
        ];

  const handleAttachImage = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setImagePreview(String(reader.result));
      setImageMimeType(file.type || 'image/jpeg');
    };
    reader.readAsDataURL(file);
  };

  const handleVoiceInput = () => {
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;

    if (!SpeechRec) {
      setInput((prev) =>
        prev
          ? prev
          : 'My cheeks feel tight after cleansing in dry weather; should I buffer my evening active?'
      );
      return;
    }

    const recognition = new SpeechRec() as {
      lang: string;
      onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
      onerror: () => void;
      onend: () => void;
      start: () => void;
    };
    recognition.lang = language === 'hi' ? 'hi-IN' : 'en-US';
    setListening(true);
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript;
      if (transcript) setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognition.start();
  };

  const sendMessage = async (textToSend?: string) => {
    const text = (textToSend ?? input).trim();
    if (!text || loading) return;

    const triage = triageSafetyMessage(text, healthSafety);
    const nowTime = new Date().toTimeString().slice(0, 5);

    onAddMessage({
      sender: 'user',
      senderName: 'Maya Lin',
      text,
      timestamp: nowTime,
      imagePreview: imagePreview ?? undefined,
      triageLevel: triage.level,
      language,
    });

    if (!textToSend) setInput('');
    setErrorBanner(null);

    if (triage.level === 'clinician_escalation') {
      onEscalateToCoach(triage.reason);
      onAddMessage({
        sender: 'coach',
        senderName: 'Safety Triage · Dr. Elena Rostova',
        text: `Safety Escalation Triggered: ${triage.reason} Please pause all active treatments immediately. Your case has been flagged for priority human coach & clinician review.`,
        timestamp: nowTime,
        triageLevel: 'clinician_escalation',
        language,
      });
      setImagePreview(null);
      setImageMimeType(null);
      return;
    }

    setLoading(true);
    try {
      const contextSummary = [
        `Profile Segment: ${assessment.segment}, Readiness: ${assessment.readinessScore}/100`,
        `Routine Steps: ${routineSteps.map((s) => `${s.period}: ${s.productName} (${s.frequency})`).join(' | ')}`,
        `Recent Triggers: ${triggers.map((t) => `${t.factor} - ${t.correlation}`).join(' | ')}`,
        `Retinoid Precaution: ${healthSafety.retinoidCaution ? 'Enabled' : 'No'}, Known Irritants: ${healthSafety.knownIrritants.join(', ')}`,
      ].join('\n');

      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          language,
          contextSummary,
          imageBase64: imagePreview ? imagePreview.split(',')[1] : undefined,
          imageMimeType: imageMimeType ?? undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorBanner(data.error || 'AI service returned an error.');
      } else {
        onAddMessage({
          sender: 'ai',
          senderName: 'Solaia Care Guide',
          text: data.reply,
          timestamp: new Date().toTimeString().slice(0, 5),
          triageLevel: triage.level,
          language,
        });
      }
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Network error reaching AI guide.');
    } finally {
      setLoading(false);
      setImagePreview(null);
      setImageMimeType(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-medium tracking-tight">AI Care Guide &amp; Coach Support</h1>
          <p className="text-sm text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mt-1">
            Non-diagnostic routine answers, photo guidance, Hindi &amp; English support, safety triage, and human coach handoff.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleLanguage}
            className="px-3 py-2 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] navy:bg-white navy:text-[#091D3E] navy:hover:bg-[#E7EFF8] text-xs font-medium whitespace-nowrap"
          >
            Language: {language === 'en' ? 'English' : 'हिन्दी (Hindi)'}
          </button>
          <button
            type="button"
            onClick={() => onEscalateToCoach('User requested direct human coach protocol review.')}
            className="px-3.5 py-2 rounded-lg bg-[#0F6B46] navy:bg-[#0F356B] navy:hover:bg-[#09234A] text-white text-xs font-medium whitespace-nowrap flex items-center gap-1.5"
          >
            <Stethoscope className="w-3.5 h-3.5" />
            <span>{coachEscalated ? 'Coach Handoff Active' : 'Transfer to Human Coach'}</span>
          </button>
        </div>
      </div>

      {coachEscalated && (
        <div className="p-4 rounded-xl border border-[#B91C1C]/40 bg-white dark:bg-[#0D1B2E] navy:bg-white flex items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2.5 text-[#B91C1C] dark:text-[#FCA5A5]">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>
              Priority Coach &amp; Clinician Handoff Active — Dr. Elena Rostova has received your diary, photos, and chat context.
            </span>
          </div>
          <span className="font-mono-num text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">Queue #CL-204</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Chat Thread */}
        <section className="lg:col-span-8 bg-white dark:bg-[#0D1B2E] navy:bg-white border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] rounded-xl flex flex-col h-[560px]">
          <div className="px-5 py-3.5 border-b border-[#EDF3FA] dark:border-[#1C3452] navy:border-[#D5E1F0] flex items-center justify-between text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
            <span>Context Linked: {assessment.segment} · {routineSteps.length} Protocol Steps</span>
            <button
              type="button"
              onClick={() => sendMessage('I have severe swelling and blistering around my cheek after a new mask.')}
              className="text-[#B91C1C] hover:underline font-medium"
            >
              Simulate Safety Triage Alert
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div className="flex items-center gap-2 text-[11px] text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1">
                  <span className="font-medium">{m.senderName}</span>
                  <span>·</span>
                  <span className="font-mono-num">{m.timestamp}</span>
                </div>
                <div
                  className={`max-w-[85%] rounded-xl px-4 py-3 text-sm leading-relaxed ${
                    m.sender === 'user'
                      ? 'bg-[#0F6B46] navy:bg-[#0F356B] text-white'
                      : m.triageLevel === 'clinician_escalation'
                        ? 'bg-[#B91C1C]/10 border border-[#B91C1C]/30 text-[#0B2239] dark:text-[#F4F8FB] navy:text-[#091D3E]'
                        : 'bg-[#EDF3FA] dark:bg-[#13263E] navy:bg-[#F3F6FA] text-[#0B2239] dark:text-[#F4F8FB] navy:text-[#091D3E] navy:border navy:border-[#D5E1F0]'
                  }`}
                >
                  {m.imagePreview && (
                    <img
                      src={m.imagePreview}
                      alt="Attached check-in"
                      className="w-36 h-36 object-cover rounded-lg mb-2"
                    />
                  )}
                  <p className="whitespace-pre-wrap">{m.text}</p>
                </div>
              </div>
            ))}
            {loading && (
              <p className="text-xs text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">Solaia Care Guide is reviewing your routine context...</p>
            )}
            {errorBanner && (
              <div className="p-3 rounded-lg border border-[#B91C1C]/30 bg-[#B91C1C]/5 text-xs text-[#B91C1C] dark:text-[#FCA5A5]">
                {errorBanner}
              </div>
            )}
          </div>

          {/* Quick prompts & composer */}
          <div className="p-4 border-t border-[#EDF3FA] dark:border-[#1C3452] navy:border-[#D5E1F0] space-y-3">
            <div className="flex flex-wrap gap-2">
              {quickPrompts.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => sendMessage(p)}
                  className="px-3 py-1 rounded-md border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] text-xs text-[#1E3B58] dark:text-[#9FB8D3] navy:text-[#091D3E] hover:border-[#0F6B46] navy:hover:border-[#0F356B] navy:hover:bg-[#E7EFF8] text-left"
                >
                  {p}
                </button>
              ))}
            </div>

            {imagePreview && (
              <div className="flex items-center gap-2 text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                <img src={imagePreview} alt="Upload preview" className="w-10 h-10 rounded object-cover" />
                <span>Photo attached for non-diagnostic guidance</span>
                <button type="button" onClick={() => setImagePreview(null)} className="text-[#B91C1C] underline">
                  Remove
                </button>
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="flex items-center gap-2"
            >
              <label
                aria-label="Attach photo to chat"
                className="p-2.5 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] hover:bg-[#EDF3FA] dark:hover:bg-[#172E4A] navy:hover:bg-[#E7EFF8] cursor-pointer"
              >
                <ImagePlus className="w-4 h-4" />
                <input type="file" accept="image/*" onChange={handleAttachImage} className="sr-only" />
              </label>
              <button
                type="button"
                onClick={handleVoiceInput}
                aria-label="Voice input"
                className={`p-2.5 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] ${
                  listening ? 'bg-[#0F6B46] navy:bg-[#0F356B] text-white' : 'hover:bg-[#EDF3FA] dark:hover:bg-[#172E4A] navy:hover:bg-[#E7EFF8]'
                }`}
              >
                <Mic className="w-4 h-4" />
              </button>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={language === 'hi' ? 'अपना स्किन या हेयर रूटीन सवाल पूछें...' : 'Ask about ingredients, routine order, or symptoms...'}
                className="flex-1 min-w-0 px-3.5 py-2.5 text-sm rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send message"
                className="px-3.5 sm:px-4 py-2.5 rounded-lg bg-[#0F6B46] hover:bg-[#0A4F34] navy:bg-[#0F356B] navy:hover:bg-[#09234A] disabled:opacity-40 text-white text-sm font-medium flex items-center gap-1.5 shrink-0"
              >
                <Send className="w-4 h-4" />
                <span>Send</span>
              </button>
            </form>
          </div>
        </section>

        {/* Assigned Human Coach Summary & Consultation */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="bg-white dark:bg-[#0D1B2E] navy:bg-white border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <UserCheck className="w-4 h-4 text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]" />
              <h2 className="text-lg font-medium">Assigned Care Coach</h2>
            </div>
            <div>
              <p className="text-sm font-semibold">Dr. Elena Rostova</p>
              <p className="text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                Licensed Esthetician &amp; Barrier Specialist · Verified Clinician Network
              </p>
            </div>
            <div className="text-xs space-y-1.5 pt-2 border-t border-[#EDF3FA] dark:border-[#1C3452] navy:border-[#D5E1F0]">
              <p className="flex justify-between">
                <span className="text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">Next Video Review</span>
                <span className="font-mono-num font-medium">Nov 28 · 10:30 AM</span>
              </p>
              <p className="flex justify-between">
                <span className="text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">Avg Response SLA</span>
                <span className="font-mono-num font-medium">&lt; 2 hours</span>
              </p>
            </div>
          </div>

          <div className="bg-white dark:bg-[#0D1B2E] navy:bg-white border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] rounded-xl p-6 space-y-3">
            <h3 className="text-base font-medium">Safety Triage Scope</h3>
            <p className="text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] leading-relaxed">
              Every message is screened for acute warning signs (blistering, hives, swelling, restricted prescription actives). Flagged messages route straight to your coach and licensed clinician network.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
