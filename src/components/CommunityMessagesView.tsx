import { useMemo, useState } from 'react';
import { Check, Search, Send, ShieldAlert, ShieldCheck, Sparkles, Trash2, Users } from 'lucide-react';
import type { DirectThread, SocialCreatorProfile } from '../types';
import { findProfilesBySearchAndVibe, VIBE_WORD_CATALOG } from '../utils/careEngine';
import type { ActiveTab } from './AppShell';

interface CommunityMessagesViewProps {
  threads: DirectThread[];
  creators: SocialCreatorProfile[];
  currentUserHandle: string;
  userVibes: string[];
  selectedThreadId?: string | null;
  onSelectThread?: (threadId: string) => void;
  joinedCircles: string[];
  onToggleJoinCircle: (circleName: string) => void;
  onConnectUser: (creator: SocialCreatorProfile, viaVibe?: string) => void;
  onSendDirectMessage: (threadId: string, text: string, sharedCard?: string) => void;
  onDeleteDirectMessage: (threadId: string, msgId: string) => void;
  onToggleBlockThread: (threadId: string) => void;
  onNavigate: (tab: ActiveTab) => void;
}

const CIRCLES = [
  {
    name: 'Winter Barrier Recovery Circle',
    members: 28,
    moderator: 'Dr. Elena Rostova (Dermatologist)',
    focus: 'Humidification, lipid layering, and cold-weather redness calming.',
  },
  {
    name: 'Scalp Microbiome & Shedding Lab',
    members: 41,
    moderator: 'Marcus Vance (Trichologist)',
    focus: 'Peptide scalp elixirs, sleep correlation, and gentle hair density routines.',
  },
  {
    name: 'Sensitive & Stress-Flare Balance Group',
    members: 34,
    moderator: 'Nina Alvarez (Verified Coach)',
    focus: 'Cortisol-aware active buffering and fragrance-free barrier protocols.',
  },
  {
    name: 'Kids, Teens & Family Gentle Care',
    members: 52,
    moderator: 'Dr. Elena Rostova (Pediatric & Barrier Derm)',
    focus: 'Parent-supervised eczema soothing, fragrance-free moisturizers, and mineral SPF for active kids.',
  },
];

export function CommunityMessagesView({
  threads,
  creators,
  currentUserHandle,
  userVibes,
  selectedThreadId,
  onSelectThread,
  joinedCircles,
  onToggleJoinCircle,
  onConnectUser,
  onSendDirectMessage,
  onDeleteDirectMessage,
  onToggleBlockThread,
  onNavigate,
}: CommunityMessagesViewProps) {
  const [subView, setSubView] = useState<'messages' | 'circles'>('messages');
  const [localThreadId, setLocalThreadId] = useState(threads[0]?.id || 'th-coach');
  const [dmText, setDmText] = useState('');
  const [shareRoutineCard, setShareRoutineCard] = useState(false);
  const [peopleSearch, setPeopleSearch] = useState('');
  const [peopleVibe, setPeopleVibe] = useState<string | null>(null);

  const activeThreadId = selectedThreadId || localThreadId;
  const setActiveThreadId = (id: string) => {
    setLocalThreadId(id);
    onSelectThread?.(id);
  };

  const activeThread = threads.find((t) => t.id === activeThreadId) || threads[0];

  const matchedUsers = useMemo(
    () =>
      findProfilesBySearchAndVibe(creators, {
        currentUserHandle,
        query: peopleSearch,
        selectedVibe: peopleVibe,
        userVibes,
      }),
    [creators, currentUserHandle, peopleSearch, peopleVibe, userVibes]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-medium tracking-tight">Direct Messages &amp; Concern Circles</h1>
          <p className="text-sm text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mt-1">
            Private 1:1 coach messaging, moderated group circles, routine card sharing, and block/mute controls.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <div className="flex items-center gap-1 p-1 bg-[#EDF3FA] dark:bg-[#13263E] navy:bg-[#E7EFF8] rounded-lg">
            <button
              type="button"
              onClick={() => setSubView('messages')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                subView === 'messages'
                  ? 'bg-white dark:bg-[#1C3452] navy:bg-white text-[#0B2239] dark:text-white navy:text-[#091D3E] shadow-xs'
                  : 'text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]'
              }`}
            >
              Messages ({threads.reduce((a, b) => a + b.unreadCount, 0)})
            </button>
            <button
              type="button"
              onClick={() => setSubView('circles')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                subView === 'circles'
                  ? 'bg-white dark:bg-[#1C3452] navy:bg-white text-[#0B2239] dark:text-white navy:text-[#091D3E] shadow-xs'
                  : 'text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]'
              }`}
            >
              Concern Circles ({CIRCLES.length})
            </button>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('feed')}
            className="px-3.5 py-2 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] navy:bg-white navy:text-[#091D3E] text-xs font-medium hover:bg-[#EDF3FA] dark:hover:bg-[#172E4A] navy:hover:bg-[#E7EFF8] whitespace-nowrap"
          >
            Back to Home Feed
          </button>
        </div>
      </div>

      {subView === 'circles' ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {CIRCLES.map((circle) => {
            const joined = joinedCircles.includes(circle.name);
            return (
              <div
                key={circle.name}
                className="bg-white dark:bg-[#0D1B2E] navy:bg-white border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] rounded-xl p-5 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                    <span className="flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5" aria-hidden="true" />
                      {circle.members} members
                    </span>
                    <span className="flex items-center gap-1 text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B] font-medium">
                      <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                      Moderated
                    </span>
                  </div>
                  <h2 className="text-base font-semibold">{circle.name}</h2>
                  <p className="text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">{circle.focus}</p>
                  <p className="text-[11px] text-[#52708F] dark:text-[#86A3C2] navy:text-[#1E3A5F]">Led by {circle.moderator}</p>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-[#EDF3FA] dark:border-[#1C3452] navy:border-[#D5E1F0]">
                  <button
                    type="button"
                    onClick={() => onToggleJoinCircle(circle.name)}
                    className={`flex-1 py-2 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 ${
                      joined
                        ? 'bg-[#E6F4EE] dark:bg-[#14353C] navy:bg-[#E5EEF9] text-[#0F6B46] dark:text-[#86EFAC] navy:text-[#0F356B]'
                        : 'bg-[#0F6B46] navy:bg-[#0F356B] navy:hover:bg-[#09234A] text-white'
                    }`}
                  >
                    {joined && <Check className="w-3.5 h-3.5" />}
                    <span>{joined ? 'Joined Circle' : 'Join Circle'}</span>
                  </button>
                  {joined && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveThreadId('th-group');
                        setSubView('messages');
                      }}
                      className="px-3 py-2 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] navy:text-[#091D3E] navy:hover:bg-[#E7EFF8] text-xs font-medium"
                    >
                      Open Chat
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Direct, Coach, Group & Broadcast Messaging */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white dark:bg-[#0D1B2E] navy:bg-white border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] rounded-xl p-4 space-y-2">
              <h2 className="text-sm font-semibold px-2 pb-1">Conversations</h2>
              {threads.map((th) => (
                <button
                  key={th.id}
                  type="button"
                  onClick={() => setActiveThreadId(th.id)}
                  className={`w-full text-left p-3 rounded-lg transition-colors ${
                    activeThread?.id === th.id
                      ? 'bg-[#E6F4EE] dark:bg-[#132E36] navy:bg-[#E5EEF9] navy:text-[#091D3E]'
                      : 'hover:bg-[#EDF3FA] dark:hover:bg-[#13263E] navy:hover:bg-[#F3F6FA]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold truncate">{th.title}</span>
                    {th.unreadCount > 0 && (
                      <span className="text-[11px] font-mono-num text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B] font-semibold">
                        {th.unreadCount} new
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mt-0.5 truncate">
                    {th.type} · {th.participantRole}
                  </p>
                </button>
              ))}
            </div>

            {/* Find & Connect by Vibe inside Messages */}
            <div className="bg-white dark:bg-[#0D1B2E] navy:bg-white border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] rounded-xl p-4 space-y-3">
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]" aria-hidden="true" />
                <h2 className="text-xs font-semibold">Find Users by Search &amp; Vibe</h2>
              </div>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F] absolute left-2.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
                  type="text"
                  value={peopleSearch}
                  onChange={(e) => setPeopleSearch(e.target.value)}
                  placeholder="Search name, @handle, or skin/hair..."
                  aria-label="Search profiles to message"
                  className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
                />
              </div>

              <div className="flex flex-wrap gap-1">
                {VIBE_WORD_CATALOG.slice(0, 6).map((vibe) => {
                  const active = peopleVibe === vibe;
                  return (
                    <button
                      key={vibe}
                      type="button"
                      onClick={() => setPeopleVibe((prev) => (prev === vibe ? null : vibe))}
                      className={`px-2 py-1 rounded-md text-[11px] font-medium border transition-colors ${
                        active
                          ? 'border-[#0F6B46] bg-[#0F6B46] navy:border-[#0F356B] navy:bg-[#0F356B] text-white'
                          : 'border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] text-[#1E3B58] dark:text-[#B4CFE8] navy:text-[#1E3A5F] navy:hover:bg-[#E7EFF8]'
                      }`}
                    >
                      {vibe}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2 max-h-48 overflow-y-auto pt-1">
                {matchedUsers.slice(0, 4).map((person) => (
                  <div
                    key={person.handle}
                    className="flex items-center justify-between gap-2 py-1.5 border-t border-[#EDF3FA] dark:border-[#1C3452] navy:border-[#D5E1F0] first:border-t-0"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-medium truncate">{person.name}</p>
                      <p className="text-[11px] text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] truncate">
                        {(person.vibeWords || []).slice(0, 2).join(' · ') || `${person.skinType} skin · ${person.role}`}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onConnectUser(person, peopleVibe || undefined)}
                      className="px-2.5 py-1 rounded-md bg-[#0F6B46] navy:bg-[#0F356B] navy:hover:bg-[#09234A] text-white text-[11px] font-medium shrink-0"
                    >
                      Connect
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {activeThread && (
            <div className="lg:col-span-8 bg-white dark:bg-[#0D1B2E] navy:bg-white border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] rounded-xl flex flex-col h-[500px]">
              <div className="px-5 py-3.5 border-b border-[#EDF3FA] dark:border-[#1C3452] navy:border-[#D5E1F0] flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold">{activeThread.title}</p>
                  <p className="text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                    {activeThread.participantRole} · Encrypted private storage
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleBlockThread(activeThread.id)}
                  className="text-xs text-[#B91C1C] hover:underline flex items-center gap-1"
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>{activeThread.blocked ? 'Unblock' : 'Block / Mute'}</span>
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-3">
                {activeThread.blocked ? (
                  <p className="text-xs text-[#B91C1C]">This conversation is muted/blocked in your privacy controls.</p>
                ) : (
                  activeThread.messages.map((m) => (
                    <div key={m.id} className="p-3 rounded-lg bg-[#F4F8FB] dark:bg-[#13263E] navy:bg-[#F3F6FA] navy:border navy:border-[#D5E1F0] space-y-1 text-sm">
                      <div className="flex items-center justify-between text-xs text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                        <span className="font-medium text-[#0B2239] dark:text-white navy:text-[#091D3E]">{m.sender}</span>
                        <div className="flex items-center gap-2">
                          <span className="font-mono-num">{m.timestamp}</span>
                          <span>{m.read ? 'Read' : 'Sent'}</span>
                          {m.sender === 'Maya Lin' && (
                            <button
                              type="button"
                              onClick={() => onDeleteDirectMessage(activeThread.id, m.id)}
                              aria-label="Delete message"
                              className="text-[#B91C1C]"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>
                      <p className="text-sm">{m.text}</p>
                      {m.sharedCard && (
                        <p className="text-xs font-medium text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]">
                          Shared Card: {m.sharedCard}
                        </p>
                      )}
                    </div>
                  ))
                )}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!dmText.trim() || activeThread.blocked) return;
                  onSendDirectMessage(
                    activeThread.id,
                    dmText.trim(),
                    shareRoutineCard ? 'Barrier-Stressed Routine v1.2' : undefined
                  );
                  setDmText('');
                  setShareRoutineCard(false);
                }}
                className="p-4 border-t border-[#EDF3FA] dark:border-[#1C3452] navy:border-[#D5E1F0] space-y-2"
              >
                <label className="flex items-center gap-2 text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={shareRoutineCard}
                    onChange={(e) => setShareRoutineCard(e.target.checked)}
                    className="accent-[#0F6B46] navy:accent-[#0F356B]"
                  />
                  <span>Attach my current Routine Card</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={dmText}
                    onChange={(e) => setDmText(e.target.value)}
                    disabled={activeThread.blocked}
                    placeholder="Write a message..."
                    className="flex-1 px-3 py-2 text-sm rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
                  />
                  <button
                    type="submit"
                    disabled={activeThread.blocked || !dmText.trim()}
                    className="px-4 py-2 rounded-lg bg-[#0F6B46] navy:bg-[#0F356B] navy:hover:bg-[#09234A] text-white text-xs font-medium flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send</span>
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
