import { useState } from 'react';
import { Calendar, Check, Search, Star, Stethoscope, Video } from 'lucide-react';
import type { ExpertBooking, ExpertListing, LifeDomainKey } from '../types';
import { filterExpertsDirectory } from '../utils/blueprintEngine';

interface ExpertsMarketplaceViewProps {
  experts: ExpertListing[];
  bookings: ExpertBooking[];
  onBookExpert: (booking: Omit<ExpertBooking, 'id' | 'status'>) => void;
  onUpdateBookingStatus: (bookingId: string, status: ExpertBooking['status']) => void;
}

const SPECIALTIES: Array<'All' | ExpertListing['specialty']> = [
  'All',
  'Dermatologist',
  'Dietitian',
  'Clinician',
  'Therapist',
  'Veterinarian',
  'Horticulturist',
  'Career Coach',
  'Tax & Finance Advisor',
];

export function ExpertsMarketplaceView({
  experts,
  bookings,
  onBookExpert,
  onUpdateBookingStatus,
}: ExpertsMarketplaceViewProps) {
  const [query, setQuery] = useState('');
  const [specialty, setSpecialty] = useState<'All' | ExpertListing['specialty']>('All');
  const [language, setLanguage] = useState<'All' | string>('All');
  const [selectedExpert, setSelectedExpert] = useState<ExpertListing | null>(null);
  const [modality, setModality] = useState<'Video' | 'Audio' | 'Chat' | 'Async'>('Video');
  const [slot, setSlot] = useState('2026-12-03 11:00 AM');
  const [topic, setTopic] = useState('');
  const [syncCalendar, setSyncCalendar] = useState(true);
  const [bookedToast, setBookedToast] = useState<string | null>(null);

  const visibleExperts = filterExpertsDirectory(experts, { query, specialty, language });

  const inferDomain = (spec: ExpertListing['specialty']): LifeDomainKey => {
    if (spec === 'Dermatologist') return 'beauty';
    if (spec === 'Dietitian') return 'nutrition';
    if (spec === 'Veterinarian') return 'pets';
    if (spec === 'Horticulturist') return 'plants';
    if (spec === 'Career Coach') return 'career';
    if (spec === 'Tax & Finance Advisor') return 'finance';
    return 'health';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-medium tracking-tight">
            Verified Expert &amp; Practitioner Marketplace
          </h1>
          <p className="text-sm text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mt-1">
            Book verified Dermatologists, Dietitians, Clinicians, Therapists, Veterinarians, Horticulturists, Career Coaches &amp; Financial Advisors via Video, Audio, Chat, or Async review.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#52708F] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, specialty..."
              aria-label="Search experts"
              className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white w-48"
            />
          </div>
          <select
            aria-label="Filter by specialty"
            value={specialty}
            onChange={(e) => setSpecialty(e.target.value as 'All' | ExpertListing['specialty'])}
            className="px-2.5 py-1.5 text-xs rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white"
          >
            {SPECIALTIES.map((s) => (
              <option key={s} value={s}>{s === 'All' ? 'All Specialties' : s}</option>
            ))}
          </select>
          <select
            aria-label="Filter by language"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="px-2.5 py-1.5 text-xs rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white"
          >
            <option value="All">All Languages</option>
            <option value="English">English</option>
            <option value="Hindi">Hindi</option>
            <option value="Spanish">Spanish</option>
            <option value="French">French</option>
          </select>
        </div>
      </div>

      {bookedToast && (
        <div className="p-3.5 rounded-xl bg-[#ECFDF5] dark:bg-[#0F2F23] navy:bg-[#E7EFF8] border border-[#0F6B46]/30 text-xs text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B] flex items-center justify-between">
          <span className="font-medium flex items-center gap-1.5">
            <Check className="w-4 h-4" /> {bookedToast}
          </span>
          <button type="button" onClick={() => setBookedToast(null)} className="underline">Dismiss</button>
        </div>
      )}

      {/* Experts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {visibleExperts.map((exp) => (
          <article key={exp.id} className="solaia-card rounded-2xl p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-medium text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]">
                  {exp.specialty}
                </span>
                <span className="font-mono-num flex items-center gap-1">
                  <Star className="w-3 h-3 fill-current text-[#B45309]" aria-hidden="true" />
                  {exp.rating} ({exp.reviewsCount})
                </span>
              </div>
              <div>
                <h2 className="text-base font-semibold">{exp.name}</h2>
                <p className="text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mt-0.5">{exp.title}</p>
              </div>
              <p className="text-[11px] text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                {exp.verifiedCredential} · {exp.languages.join(', ')}
              </p>
              <p className="text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                Modalities: {exp.modalities.join(' · ')} · Next {exp.nextAvailable}
              </p>
            </div>

            <div className="pt-3 border-t border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#D5E1F0] flex items-center justify-between gap-2">
              <span className="font-mono-num text-sm font-semibold">${exp.rateUsd} / session</span>
              <button
                type="button"
                onClick={() => {
                  setSelectedExpert(exp);
                  setModality(exp.modalities[0]);
                  setTopic(`Review ${exp.specialty} journey baseline`);
                }}
                className="px-3.5 py-1.5 rounded-lg bg-[#0F6B46] hover:bg-[#0A4F34] navy:bg-[#0F356B] text-white text-xs font-medium inline-flex items-center gap-1.5"
              >
                <Video className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Book Consult</span>
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Booking Panel */}
      {selectedExpert && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A2540]/55 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-label={`Book consultation with ${selectedExpert.name}`}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onBookExpert({
                expertId: selectedExpert.id,
                expertName: selectedExpert.name,
                specialty: selectedExpert.specialty,
                modality,
                scheduledFor: slot,
                domain: inferDomain(selectedExpert.specialty),
                topic: topic.trim() || `${selectedExpert.specialty} consultation`,
                calendarSynced: syncCalendar,
              });
              setBookedToast(`Confirmed ${modality} consult with ${selectedExpert.name} (${slot})`);
              setSelectedExpert(null);
            }}
            className="solaia-card rounded-2xl max-w-md w-full p-6 space-y-4"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B] font-medium">
                  {selectedExpert.specialty}
                </p>
                <h2 className="text-xl font-medium">{selectedExpert.name}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedExpert(null)}
                className="px-2.5 py-1 rounded border border-[#C6D8E8] dark:border-[#244266] text-xs"
              >
                Close
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-medium mb-1">Consultation Modality</label>
                <div className="flex flex-wrap gap-1.5">
                  {selectedExpert.modalities.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setModality(m)}
                      className={`px-3 py-1.5 rounded-lg border font-medium ${
                        modality === m
                          ? 'bg-[#0F6B46] border-[#0F6B46] navy:bg-[#0F356B] text-white'
                          : 'border-[#C6D8E8] dark:border-[#244266]'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="bk-slot" className="block font-medium mb-1">Preferred Time Slot</label>
                <input
                  id="bk-slot"
                  type="text"
                  value={slot}
                  onChange={(e) => setSlot(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#C6D8E8] dark:border-[#244266] bg-white dark:bg-[#0B1728] navy:bg-white font-mono-num"
                />
              </div>

              <div>
                <label htmlFor="bk-topic" className="block font-medium mb-1">Topic / Questions</label>
                <textarea
                  id="bk-topic"
                  rows={2}
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#C6D8E8] dark:border-[#244266] bg-white dark:bg-[#0B1728] navy:bg-white"
                />
              </div>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={syncCalendar}
                  onChange={(e) => setSyncCalendar(e.target.checked)}
                  className="accent-[#0F6B46] navy:accent-[#0F356B]"
                />
                <span>Attach `.ics` calendar sync &amp; encrypted care brief</span>
              </label>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-[#0F6B46] hover:bg-[#0A4F34] navy:bg-[#0F356B] text-white text-sm font-medium"
            >
              Confirm Booking · ${selectedExpert.rateUsd}
            </button>
          </form>
        </div>
      )}

      {/* Bookings List */}
      <section className="solaia-card rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]" aria-hidden="true" />
          <h2 className="text-lg font-medium">Scheduled &amp; Past Consultations ({bookings.length})</h2>
        </div>

        <div className="divide-y divide-[#EDF3FA] dark:divide-[#1C3452] navy:divide-[#D5E1F0]">
          {bookings.map((bk) => (
            <div key={bk.id} className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs">
              <div>
                <p className="text-sm font-semibold">
                  {bk.expertName} · <span className="font-normal">{bk.specialty} ({bk.modality})</span>
                </p>
                <p className="text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                  <span className="font-mono-num">{bk.scheduledFor}</span> · {bk.topic}
                  {bk.calendarSynced ? ' · Calendar synced' : ''}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="font-medium text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B] inline-flex items-center gap-1">
                  <Stethoscope className="w-3.5 h-3.5" aria-hidden="true" />
                  {bk.status}
                </span>
                {bk.status === 'Confirmed' && (
                  <button
                    type="button"
                    onClick={() => onUpdateBookingStatus(bk.id, 'Completed')}
                    className="px-2.5 py-1 rounded border border-[#C6D8E8] dark:border-[#244266] hover:bg-[#EDF3FA] dark:hover:bg-[#13263E]"
                  >
                    Mark Complete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
