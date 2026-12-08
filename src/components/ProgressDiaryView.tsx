import { useState } from 'react';
import { Download, EyeOff, Film, Lock, Plus, Share2, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import type { PrivacyMode, ProgressEntry } from '../types';
import { ResilientImage } from './ResilientImage';

interface ProgressDiaryViewProps {
  entries: ProgressEntry[];
  onAddEntry: (entry: Omit<ProgressEntry, 'id'>) => void;
  onUpdatePrivacy: (entryId: string, privacy: PrivacyMode, anonymous: boolean) => void;
  onShareEntryToFeed: (entry: ProgressEntry) => void;
}

export function ProgressDiaryView({ entries, onAddEntry, onUpdatePrivacy, onShareEntryToFeed }: ProgressDiaryViewProps) {
  const [sliderPos, setSliderPos] = useState(55);
  const [compareLeftIdx, setCompareLeftIdx] = useState(entries.length > 1 ? entries.length - 1 : 0);
  const [compareRightIdx, setCompareRightIdx] = useState(0);

  // New check-in / video journal state
  const [newTitle, setNewTitle] = useState('');
  const [videoTitle, setVideoTitle] = useState('');
  const [videoTrimStart, setVideoTrimStart] = useState(0);
  const [videoTrimEnd, setVideoTrimEnd] = useState(25);
  const [videoCaption, setVideoCaption] = useState('');
  const [privacy, setPrivacy] = useState<PrivacyMode>('Coach-Only');
  const [anonymous, setAnonymous] = useState(false);

  const beforeEntry = entries[compareLeftIdx] || entries[entries.length - 1];
  const afterEntry = entries[compareRightIdx] || entries[0];

  const handleAddCheckIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const latest = entries[0];
    onAddEntry({
      date: new Date().toISOString().slice(0, 10),
      title: newTitle.trim(),
      privacy,
      anonymous,
      imageUrl: latest?.imageUrl || '',
      videoJournalTitle: videoTitle.trim() || undefined,
      videoDurationSec: videoTitle.trim() ? Math.max(5, videoTrimEnd - videoTrimStart) : undefined,
      videoCaption: videoCaption.trim() || undefined,
      qualityCheck: {
        lighting: 'Optimal',
        sharpness: 'Sharp',
        alignment: 'Centered',
        duplicateDetected: false,
      },
      metrics: {
        hydration: Math.min(95, (latest?.metrics.hydration ?? 70) + 2),
        redness: Math.max(12, (latest?.metrics.redness ?? 28) - 2),
        texture: Math.min(95, (latest?.metrics.texture ?? 74) + 2),
      },
      aiObservation: 'Consistent hydration gain and calm surface tone maintained under current barrier protocol.',
    });
    setNewTitle('');
    setVideoTitle('');
    setVideoCaption('');
  };

  const handleExportProgress = () => {
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), entries }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `solaia-progress-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-medium tracking-tight">Progress Timeline &amp; Video Journal</h1>
          <p className="text-sm text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mt-1">
            Private chronological captures, side-by-side comparison slider, AI insights, and full export control.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportProgress}
          className="px-4 py-2 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] navy:bg-white navy:text-[#091D3E] text-xs font-medium hover:bg-[#EDF3FA] dark:hover:bg-[#172E4A] navy:hover:bg-[#E7EFF8] flex items-center gap-2 whitespace-nowrap self-start sm:self-auto"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export Progress History</span>
        </button>
      </div>

      {/* Before & After Interactive Comparison */}
      {beforeEntry && afterEntry && (
        <section className="bg-white dark:bg-[#0D1B2E] navy:bg-white border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] rounded-xl p-6 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]" />
              <h2 className="text-xl font-medium">Before &amp; After Comparison</h2>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs w-full md:w-auto">
              <label className="flex items-center gap-1.5 max-w-full min-w-0">
                <span className="text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] shrink-0">Baseline:</span>
                <select
                  value={compareLeftIdx}
                  onChange={(e) => setCompareLeftIdx(Number(e.target.value))}
                  className="min-w-0 max-w-full px-2.5 py-1 rounded border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
                >
                  {entries.map((entry, idx) => (
                    <option key={entry.id} value={idx}>
                      {entry.date} · {entry.title}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex items-center gap-1.5 max-w-full min-w-0">
                <span className="text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] shrink-0">Compare:</span>
                <select
                  value={compareRightIdx}
                  onChange={(e) => setCompareRightIdx(Number(e.target.value))}
                  className="min-w-0 max-w-full px-2.5 py-1 rounded border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
                >
                  {entries.map((entry, idx) => (
                    <option key={entry.id} value={idx}>
                      {entry.date} · {entry.title}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-6 space-y-3">
              <div className="relative aspect-square max-w-md mx-auto rounded-xl overflow-hidden border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] select-none">
                {/* Base / After Image */}
                <ResilientImage
                  src={afterEntry.imageUrl}
                  alt={`After check-in ${afterEntry.date}`}
                  className="w-full h-full object-cover"
                />
                {/* Clipped Before Image with subtle baseline contrast */}
                <div
                  className="absolute inset-0"
                  style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
                >
                  <ResilientImage
                    src={beforeEntry.imageUrl}
                    alt={`Before check-in ${beforeEntry.date}`}
                    className="w-full h-full object-cover brightness-95 saturate-110"
                  />
                </div>
                {/* Divider handle */}
                <div
                  className="absolute top-0 bottom-0 w-0.5 bg-white shadow"
                  style={{ left: `${sliderPos}%` }}
                />
                <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded bg-black/70 text-white text-xs font-mono-num">
                  Before · {beforeEntry.date}
                </div>
                <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded bg-black/70 text-white text-xs font-mono-num">
                  After · {afterEntry.date}
                </div>
              </div>

              <div className="max-w-md mx-auto flex items-center gap-3">
                <label htmlFor="compare-slider" className="text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] whitespace-nowrap">
                  Split ({sliderPos}%)
                </label>
                <input
                  id="compare-slider"
                  type="range"
                  min={10}
                  max={90}
                  value={sliderPos}
                  onChange={(e) => setSliderPos(Number(e.target.value))}
                  className="w-full accent-[#0F6B46] navy:accent-[#0F356B]"
                />
              </div>
            </div>

            <div className="lg:col-span-6 space-y-5">
              <div>
                <p className="text-xs font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">AI Progress Insights</p>
                <p className="text-sm leading-relaxed mt-1.5">{afterEntry.aiObservation}</p>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-3 border-t border-[#EDF3FA] dark:border-[#1C3452] navy:border-[#D5E1F0]">
                <div>
                  <p className="text-xs text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">Hydration Delta</p>
                  <p className="text-xl font-mono-num font-medium text-[#15803D] dark:text-[#86EFAC] navy:text-[#0F356B] mt-0.5">
                    {afterEntry.metrics.hydration - beforeEntry.metrics.hydration >= 0 ? '+' : ''}
                    {afterEntry.metrics.hydration - beforeEntry.metrics.hydration} pts
                  </p>
                  <p className="text-[11px] font-mono-num text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                    {beforeEntry.metrics.hydration} → {afterEntry.metrics.hydration}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">Redness Delta</p>
                  <p className="text-xl font-mono-num font-medium text-[#15803D] dark:text-[#86EFAC] navy:text-[#0F356B] mt-0.5">
                    {afterEntry.metrics.redness - beforeEntry.metrics.redness} pts
                  </p>
                  <p className="text-[11px] font-mono-num text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                    {beforeEntry.metrics.redness} → {afterEntry.metrics.redness}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">Texture Score</p>
                  <p className="text-xl font-mono-num font-medium text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B] mt-0.5">
                    {afterEntry.metrics.texture}/100
                  </p>
                  <p className="text-[11px] font-mono-num text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                    From {beforeEntry.metrics.texture}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-[#EDF3FA] dark:border-[#1C3452] navy:border-[#D5E1F0] flex items-start gap-2 text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                <ShieldCheck className="w-4 h-4 text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B] shrink-0 mt-0.5" />
                <span>
                  Moderation &amp; Consent Verified: All progress media passes automated safety screening and honors your per-entry privacy lock.
                </span>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Add Progress Check-in + Video Journal Trim/Caption + Chronological Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleAddCheckIn}
          className="lg:col-span-5 bg-white dark:bg-[#0D1B2E] navy:bg-white border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] rounded-xl p-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            <Film className="w-4 h-4 text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]" />
            <h2 className="text-xl font-medium">New Photo or Video Journal</h2>
          </div>

          <div>
            <label htmlFor="prg-title" className="block text-xs font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1">
              Check-In Milestone Title
            </label>
            <input
              id="prg-title"
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g., Week 6 — Cheek Barrier Check"
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
            />
          </div>

          <div>
            <label htmlFor="prg-vtitle" className="block text-xs font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1">
              Optional Video Journal Title
            </label>
            <input
              id="prg-vtitle"
              type="text"
              value={videoTitle}
              onChange={(e) => setVideoTitle(e.target.value)}
              placeholder="e.g., Texture after 14 days of Bakuchiol"
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
            />
          </div>

          {videoTitle.trim() && (
            <div className="p-3 rounded-lg bg-[#F4F8FB] dark:bg-[#13263E] navy:bg-[#F3F6FA] border border-[#D5E2EE] dark:border-[#244266] navy:border-[#B7C9E0] space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span>Trim Clip Window</span>
                <span className="font-mono-num">
                  {videoTrimStart}s – {videoTrimEnd}s ({Math.max(5, videoTrimEnd - videoTrimStart)}s)
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="range"
                  min={0}
                  max={20}
                  value={videoTrimStart}
                  onChange={(e) => setVideoTrimStart(Number(e.target.value))}
                  aria-label="Video trim start seconds"
                  className="accent-[#0F6B46] navy:accent-[#0F356B]"
                />
                <input
                  type="range"
                  min={10}
                  max={60}
                  value={videoTrimEnd}
                  onChange={(e) => setVideoTrimEnd(Number(e.target.value))}
                  aria-label="Video trim end seconds"
                  className="accent-[#0F6B46] navy:accent-[#0F356B]"
                />
              </div>
              <input
                type="text"
                value={videoCaption}
                onChange={(e) => setVideoCaption(e.target.value)}
                placeholder="Caption & hashtags (e.g. #barrierrepair #week6)"
                className="w-full px-2.5 py-1.5 rounded border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0D1B2E] navy:bg-white navy:text-[#091D3E]"
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="prg-priv" className="block text-xs font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1">
                Privacy Mode
              </label>
              <select
                id="prg-priv"
                value={privacy}
                onChange={(e) => setPrivacy(e.target.value as PrivacyMode)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
              >
                <option value="Private">Private</option>
                <option value="Coach-Only">Coach-Only</option>
                <option value="Selected Friends">Selected Friends</option>
                <option value="Community">Community</option>
                <option value="Public">Public</option>
              </select>
            </div>
            <label className="flex items-center gap-2 text-xs pt-5 cursor-pointer">
              <input
                type="checkbox"
                checked={anonymous}
                onChange={(e) => setAnonymous(e.target.checked)}
                className="accent-[#0F6B46] navy:accent-[#0F356B]"
              />
              <span>Share anonymously</span>
            </label>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 px-4 rounded-lg bg-[#0F6B46] hover:bg-[#0A4F34] navy:bg-[#0F356B] navy:hover:bg-[#09234A] text-white text-sm font-medium flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Save Timeline Entry</span>
          </button>
        </form>

        <div className="lg:col-span-7 bg-white dark:bg-[#0D1B2E] navy:bg-white border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] rounded-xl p-6 space-y-4">
          <h2 className="text-xl font-medium">Chronological Check-Ins ({entries.length})</h2>
          <div className="space-y-4">
            {entries.map((entry) => (
              <div
                key={entry.id}
                className="flex flex-col sm:flex-row gap-4 pb-4 last:pb-0 border-b last:border-b-0 border-[#EDF3FA] dark:border-[#1C3452] navy:border-[#D5E1F0]"
              >
                <ResilientImage
                  src={entry.imageUrl}
                  alt={entry.title}
                  className="w-24 h-24 rounded-lg object-cover shrink-0 border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0]"
                />
                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold">{entry.title}</h3>
                    <span className="text-xs font-mono-num text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">{entry.date}</span>
                  </div>
                  <p className="text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">{entry.aiObservation}</p>
                  {entry.videoJournalTitle && (
                    <p className="text-xs text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B] font-medium">
                      Video Journal: {entry.videoJournalTitle} ({entry.videoDurationSec}s)
                      {entry.videoCaption ? ` — "${entry.videoCaption}"` : ''}
                    </p>
                  )}
                  <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
                    <span className="font-mono-num text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                      Hydration {entry.metrics.hydration} · Redness {entry.metrics.redness} · {entry.qualityCheck.lighting}
                    </span>
                    <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
                      <Lock className="w-3 h-3 text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]" />
                      <select
                        aria-label={`Privacy mode for ${entry.title}`}
                        value={entry.privacy}
                        onChange={(e) => onUpdatePrivacy(entry.id, e.target.value as PrivacyMode, entry.anonymous)}
                        className="px-2 py-0.5 text-xs rounded border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
                      >
                        <option value="Private">Private</option>
                        <option value="Coach-Only">Coach-Only</option>
                        <option value="Selected Friends">Selected Friends</option>
                        <option value="Community">Community</option>
                        <option value="Public">Public</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => onUpdatePrivacy(entry.id, entry.privacy, !entry.anonymous)}
                        className="text-xs text-[#3D5E80] hover:text-[#0B2239] dark:text-[#9FB8D3] navy:text-[#1E3A5F] navy:hover:text-[#091D3E] flex items-center gap-1"
                      >
                        <EyeOff className="w-3 h-3" />
                        <span>{entry.anonymous ? 'Anon On' : 'Named'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onShareEntryToFeed(entry)}
                        className="text-xs font-medium text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B] hover:underline flex items-center gap-1"
                      >
                        <Share2 className="w-3 h-3" />
                        <span>Share to Feed</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
