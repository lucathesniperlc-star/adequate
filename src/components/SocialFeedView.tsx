import { useMemo, useRef, useState } from 'react';
import {
  Award,
  Bell,
  Bookmark,
  Camera,
  Check,
  Film,
  Flag,
  Heart,
  ImagePlus,
  Layers,
  MessageCircle,
  Plus,
  Repeat2,
  Search,
  Send,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  UserCheck,
  UserPlus,
  Users,
  Video,
  X,
} from 'lucide-react';
import type {
  CommunityPost,
  PostMediaItem,
  PrivacyConsentSettings,
  ProductItem,
  ProfileAssessment,
  ProgressEntry,
  RoutineStep,
  SocialCreatorProfile,
  SocialNotification,
  SocialStory,
  UserProfile,
} from '../types';
import {
  extractHashtags,
  filterAndRankSocialFeed,
  findProfilesBySearchAndVibe,
  formatCompactCount,
  formatFileSize,
  MAX_MEDIA_ATTACHMENTS,
  validatePostMediaFile,
  VIBE_WORD_CATALOG,
} from '../utils/careEngine';
import type { ActiveTab } from './AppShell';
import { ResilientImage } from './ResilientImage';

interface SocialFeedViewProps {
  user: UserProfile;
  assessment: ProfileAssessment;
  privacyConsent: PrivacyConsentSettings;
  posts: CommunityPost[];
  creators: SocialCreatorProfile[];
  followingHandles: string[];
  stories: SocialStory[];
  notifications: SocialNotification[];
  joinedCircles: string[];
  products: ProductItem[];
  routineSteps: RoutineStep[];
  progressEntries: ProgressEntry[];
  onCreatePost: (
    post: Omit<CommunityPost, 'id' | 'createdAt' | 'reactions' | 'comments' | 'saved' | 'reported'>
  ) => void;
  onReactPost: (postId: string, reaction: keyof CommunityPost['reactions']) => void;
  onRepostPost: (postId: string) => void;
  onVotePoll: (postId: string, optionId: string) => void;
  onAddComment: (postId: string, text: string) => void;
  onToggleSavePost: (postId: string) => void;
  onReportPost: (postId: string) => void;
  onToggleFollow: (handle: string) => void;
  onConnectUser: (creator: SocialCreatorProfile, viaVibe?: string) => void;
  onToggleUserVibe: (vibe: string) => void;
  onViewStory: (storyId: string) => void;
  onCreateStory: (story: Omit<SocialStory, 'id' | 'viewed'>) => void;
  onMarkNotificationsRead: () => void;
  onToggleJoinCircle: (circleName: string) => void;
  onAddToCart: (productId: string, isSubscription: boolean, cadenceDays: 30 | 45 | 60) => void;
  onOpenCart: () => void;
  onSharePostToDm: (postSummary: string) => void;
  onNavigate: (tab: ActiveTab) => void;
  onCopyRoutineStep: (step: { title: string; productName: string; frequency: string }) => void;
}

const SPACES: Array<'All' | CommunityPost['space']> = [
  'All',
  'Skin barrier',
  'Sensitive skin',
  'Scalp care',
  'Hair care',
  'Pigmentation',
  'Acne',
  'Kids & Family',
  'Refillable care',
  'Daily SPF',
];

const TRENDING_TAGS = [
  '#barrierrepair',
  '#kidsbarrier',
  '#scalpcare',
  '#activespacing',
  '#progresscheckin',
];

export function SocialFeedView({
  user,
  assessment,
  privacyConsent,
  posts,
  creators,
  followingHandles,
  stories,
  notifications,
  joinedCircles,
  products,
  routineSteps,
  progressEntries,
  onCreatePost,
  onReactPost,
  onRepostPost,
  onVotePoll,
  onAddComment,
  onToggleSavePost,
  onReportPost,
  onToggleFollow,
  onConnectUser,
  onToggleUserVibe,
  onViewStory,
  onCreateStory,
  onMarkNotificationsRead,
  onToggleJoinCircle,
  onAddToCart,
  onOpenCart,
  onSharePostToDm,
  onNavigate,
  onCopyRoutineStep,
}: SocialFeedViewProps) {
  const [feedMode, setFeedMode] = useState<'for_you' | 'following' | 'saved'>('for_you');
  const [spaceFilter, setSpaceFilter] = useState<'All' | CommunityPost['space']>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedVibe, setSelectedVibe] = useState<string | null>(null);
  const [peopleDirectoryOpen, setPeopleDirectoryOpen] = useState(false);
  const [editingMyVibes, setEditingMyVibes] = useState(false);

  // Composer state
  const [postText, setPostText] = useState('');
  const [postSpace, setPostSpace] = useState<CommunityPost['space']>('Skin barrier');
  const [postType, setPostType] = useState<CommunityPost['postType']>('Skin journey');
  const [taggedProductId, setTaggedProductId] = useState('');
  const [attachRoutine, setAttachRoutine] = useState(false);
  const [attachProgress, setAttachProgress] = useState(false);
  const [attachPoll, setAttachPoll] = useState(false);
  const [pollOpt1, setPollOpt1] = useState('');
  const [pollOpt2, setPollOpt2] = useState('');
  const [anonymousPost, setAnonymousPost] = useState(false);
  const [uploadedMedia, setUploadedMedia] = useState<PostMediaItem[]>([]);
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [mediaUploadError, setMediaUploadError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  // Interactive drawers/modals
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [activeStoryId, setActiveStoryId] = useState<string | null>(null);
  const [createStoryOpen, setCreateStoryOpen] = useState(false);
  const [storyTitle, setStoryTitle] = useState('');
  const [storyCaption, setStoryCaption] = useState('');
  const [storyProductId, setStoryProductId] = useState(products[2]?.id || '');
  const [selectedCreatorHandle, setSelectedCreatorHandle] = useState<string | null>(null);
  const [lightboxMedia, setLightboxMedia] = useState<PostMediaItem | null>(null);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [rsvpLive, setRsvpLive] = useState(false);
  const [copiedNotice, setCopiedNotice] = useState<string | null>(null);

  const unreadNotifCount = notifications.filter((n) => !n.read).length;
  const userVibes = user.vibeWords || ['Calm Barrier', 'Minimalist', 'Slow Ritual'];

  const visiblePosts = useMemo(
    () =>
      filterAndRankSocialFeed(posts, {
        mode: feedMode,
        spaceFilter,
        followingHandles,
        query: searchQuery,
        userSegment: assessment.segment,
      }),
    [posts, feedMode, spaceFilter, followingHandles, searchQuery, assessment.segment]
  );

  const matchedProfiles = useMemo(
    () =>
      findProfilesBySearchAndVibe(creators, {
        currentUserHandle: user.username,
        query: searchQuery,
        selectedVibe,
        userVibes,
      }),
    [creators, user.username, searchQuery, selectedVibe, userVibes]
  );

  const showProfileResults = peopleDirectoryOpen || searchQuery.trim().length > 0 || selectedVibe !== null;

  const activeStory = stories.find((s) => s.id === activeStoryId) || null;
  const selectedCreator = creators.find((c) => c.handle === selectedCreatorHandle) || null;
  const myProfile = creators.find((c) => c.handle === user.username) || creators[0];

  const renderProfileAvatar = (profile: { name: string; avatarUrl?: string }, sizeClass = 'w-10 h-10') => {
    if (profile.avatarUrl) {
      return (
        <ResilientImage
          src={profile.avatarUrl}
          alt={profile.name}
          className={`${sizeClass} rounded-full object-cover shrink-0 border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0]`}
        />
      );
    }
    const initials = profile.name
      .split(' ')
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
    return (
      <div
        aria-hidden="true"
        className={`${sizeClass} rounded-full shrink-0 border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-[#EDF3FA] dark:bg-[#172E4A] navy:bg-[#E7EFF8] text-[#1E3A5F] dark:text-[#B4CFE8] navy:text-[#0F356B] flex items-center justify-center text-xs font-semibold`}
      >
        {initials}
      </div>
    );
  };

  const handleMediaFiles = async (fileList: FileList | File[] | null, expectedKind?: 'image' | 'video') => {
    if (!fileList || fileList.length === 0) return;
    setMediaUploadError(null);
    const files = Array.from(fileList);
    let runningCount = uploadedMedia.length;
    const newlyUploaded: PostMediaItem[] = [];

    setUploadingMedia(true);
    try {
      for (const file of files) {
        const validation = validatePostMediaFile(
          { name: file.name, type: file.type, size: file.size },
          runningCount,
          expectedKind
        );
        if (!validation.valid) {
          setMediaUploadError(validation.error);
          break;
        }

        const res = await fetch('/api/upload', {
          method: 'POST',
          headers: {
            'Content-Type': file.type || 'application/octet-stream',
            'X-File-Name': encodeURIComponent(file.name),
          },
          body: file,
        });

        if (!res.ok) {
          const errPayload = (await res.json().catch(() => null)) as { error?: string } | null;
          setMediaUploadError(errPayload?.error || `Failed to upload "${file.name}".`);
          break;
        }

        const uploaded = (await res.json()) as PostMediaItem;
        newlyUploaded.push(uploaded);
        runningCount += 1;
      }

      if (newlyUploaded.length > 0) {
        setUploadedMedia((prev) => [...prev, ...newlyUploaded]);
      }
    } catch {
      setMediaUploadError('Upload failed due to a network error. Please try again.');
    } finally {
      setUploadingMedia(false);
    }
  };

  const handleRemoveUploadedMedia = (mediaId: string) => {
    setUploadedMedia((prev) => prev.filter((m) => m.id !== mediaId));
    setMediaUploadError(null);
  };

  const handlePublishPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (uploadingMedia) return;
    if (!postText.trim() && uploadedMedia.length === 0) {
      setMediaUploadError('Write a quick note or attach a photo or video before publishing.');
      return;
    }

    const selectedProd = products.find((p) => p.id === taggedProductId);
    const latestProg = progressEntries[0];
    const baselineProg = progressEntries[progressEntries.length - 1];
    const hashtags = extractHashtags(postText);
    const firstPhoto = uploadedMedia.find((m) => m.type === 'image');
    const firstVideo = uploadedMedia.find((m) => m.type === 'video');

    onCreatePost({
      authorName: anonymousPost ? 'Anonymous Member' : user.name,
      authorHandle: anonymousPost ? '@anonymous' : user.username,
      authorAvatar: anonymousPost ? undefined : user.avatarUrl,
      authorRole: 'Member',
      anonymous: anonymousPost,
      space: postSpace,
      postType: attachProgress ? 'Before/After' : attachRoutine ? 'Routine' : postType,
      content: postText.trim(),
      hashtags: hashtags.length > 0 ? hashtags : [`#${postSpace.toLowerCase().replace(/\s+/g, '')}`],
      taggedProduct: selectedProd?.name,
      taggedProductId: selectedProd?.id,
      taggedRoutine: attachRoutine ? `${assessment.segment} Protocol` : undefined,
      routineSnapshot: attachRoutine
        ? {
            title: `${assessment.segment} Daily Routine`,
            periodSummary: `${routineSteps.length} personalized steps`,
            steps: routineSteps.slice(0, 4).map((s) => ({
              title: s.title,
              productName: s.productName,
              frequency: s.frequency,
            })),
          }
        : undefined,
      mediaUrl: firstPhoto?.url || (attachProgress && latestProg ? latestProg.imageUrl : undefined),
      videoUrl: firstVideo?.url,
      mediaAttachments: uploadedMedia.length > 0 ? uploadedMedia : undefined,
      beforeAfterMetrics:
        attachProgress && latestProg && baselineProg
          ? {
              label: latestProg.title,
              hydrationBefore: baselineProg.metrics.hydration,
              hydrationAfter: latestProg.metrics.hydration,
              rednessBefore: baselineProg.metrics.redness,
              rednessAfter: latestProg.metrics.redness,
            }
          : undefined,
      pollOptions:
        attachPoll && pollOpt1.trim() && pollOpt2.trim()
          ? [
              { id: `p1-${Date.now()}`, label: pollOpt1.trim(), votes: 0 },
              { id: `p2-${Date.now()}`, label: pollOpt2.trim(), votes: 0 },
            ]
          : undefined,
      repostCount: 0,
      repostedByMe: false,
    });

    setPostText('');
    setTaggedProductId('');
    setAttachRoutine(false);
    setAttachProgress(false);
    setAttachPoll(false);
    setPollOpt1('');
    setPollOpt2('');
    setUploadedMedia([]);
    setMediaUploadError(null);
    if (photoInputRef.current) photoInputRef.current.value = '';
    if (videoInputRef.current) videoInputRef.current.value = '';
  };

  const handlePublishStory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!storyTitle.trim() || !storyCaption.trim()) return;
    const prod = products.find((p) => p.id === storyProductId);
    onCreateStory({
      authorHandle: user.username,
      authorName: user.name.split(' ')[0],
      authorAvatar: user.avatarUrl,
      authorRole: 'Member',
      title: storyTitle.trim(),
      caption: storyCaption.trim(),
      imageUrl: prod?.imageUrl || user.avatarUrl,
      expiresInHours: 24,
      space: 'Skin barrier',
      linkedProductId: prod?.id,
    });
    setStoryTitle('');
    setStoryCaption('');
    setCreateStoryOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Social Workspace Masthead */}
      <div className="solaia-card rounded-2xl px-5 py-5 sm:px-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-medium tracking-tight text-[#0D1B2E] dark:text-white navy:text-[#091D3E]">
            Solaia Social Stream
          </h1>
          <p className="text-sm text-[#3D5E80] dark:text-[#B4CFE8] navy:text-[#1E3A5F] mt-0.5">
            Inclusive skin &amp; hair routines for children (supervised), men, and women — verified experts &amp; INCI picks.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[220px] sm:w-72">
            <Search className="w-3.5 h-3.5 text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search profiles, @handles, #tags, or vibes..."
              aria-label="Search profiles, vibes, and social feed"
              className="w-full pl-8 pr-8 py-2 text-xs rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-[#F4F8FB] dark:bg-[#102036] navy:bg-white navy:text-[#091D3E]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F] hover:text-[#0D1B2E] dark:hover:text-white navy:hover:text-[#091D3E]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setPeopleDirectoryOpen((o) => !o)}
            aria-pressed={peopleDirectoryOpen}
            className={`px-3.5 py-2 rounded-lg border text-xs font-medium flex items-center gap-1.5 whitespace-nowrap transition-colors ${
              peopleDirectoryOpen || selectedVibe
                ? 'border-[#0F6B46] bg-[#0F6B46] navy:border-[#0F356B] navy:bg-[#0F356B] text-white'
                : 'border-[#1E3A5F]/35 dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#102036] navy:bg-white text-[#244266] dark:text-[#E6F0FA] navy:text-[#091D3E] hover:bg-[#EDF3FA] dark:hover:bg-[#172E4A] navy:hover:bg-[#E7EFF8]'
            }`}
          >
            <Users className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Find People</span>
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setNotificationsOpen((o) => !o)}
              aria-label={`Notifications (${unreadNotifCount} unread)`}
              className="px-3.5 py-2 rounded-lg border border-[#1E3A5F]/35 dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#102036] navy:bg-white hover:bg-[#EDF3FA] dark:hover:bg-[#172E4A] navy:hover:bg-[#E7EFF8] text-[#244266] dark:text-[#E6F0FA] navy:text-[#091D3E] text-xs font-medium flex items-center gap-1.5 whitespace-nowrap transition-colors"
            >
              <Bell className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Activity</span>
              {unreadNotifCount > 0 && (
                <span className="font-mono-num px-1.5 py-0.5 rounded bg-[#0F6B46] navy:bg-[#0F356B] text-white text-[10px] leading-none">
                  {unreadNotifCount}
                </span>
              )}
            </button>

            {notificationsOpen && (
              <div
                role="dialog"
                aria-label="Activity notifications"
                className="absolute right-0 mt-2 w-80 sm:w-96 z-40 bg-white dark:bg-[#0D1B2E] navy:bg-white border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] rounded-xl shadow-lg p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold">Recent Activity</span>
                  <button
                    type="button"
                    onClick={onMarkNotificationsRead}
                    className="text-[11px] font-medium text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B] hover:underline"
                  >
                    Mark all read
                  </button>
                </div>
                <div className="divide-y divide-[#EDF3FA] dark:divide-[#1C3452] navy:divide-[#D5E1F0] max-h-72 overflow-y-auto">
                  {notifications.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        setNotificationsOpen(false);
                        if (n.targetTab) onNavigate(n.targetTab);
                      }}
                      className={`w-full text-left py-2.5 first:pt-0 last:pb-0 text-xs space-y-0.5 hover:bg-[#F4F8FB] dark:hover:bg-[#13263E] navy:hover:bg-[#F3F6FA] rounded px-1.5 ${
                        !n.read ? 'font-medium' : 'text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]'
                      }`}
                    >
                      <p>
                        <span className="font-semibold text-[#0B2239] dark:text-white navy:text-[#091D3E]">{n.actorName}</span> {n.text}
                      </p>
                      <p className="text-[11px] font-mono-num text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                        {n.timestamp} {!n.read ? '· Unread' : ''}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 24h Stories Strip */}
      <section aria-label="24-hour Care Stories" className="solaia-card rounded-2xl p-4">
        <div className="flex items-center gap-4 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setCreateStoryOpen(true)}
            className="flex flex-col items-center gap-1.5 shrink-0 w-20 group"
          >
            <div className="relative w-14 h-14 rounded-full p-0.5 border border-dashed border-[#0F6B46] dark:border-[#7CC6A5] navy:border-[#0F356B] group-hover:scale-105 transition-transform">
              <ResilientImage
                src={user.avatarUrl}
                alt="Your profile"
                className="w-full h-full rounded-full object-cover"
              />
              <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-[#0F6B46] navy:bg-[#0F356B] text-white flex items-center justify-center border-2 border-white dark:border-[#0B1728] navy:border-white">
                <Plus className="w-3 h-3" />
              </span>
            </div>
            <span className="text-[11px] font-medium truncate w-full text-center">Add Story</span>
          </button>

          {stories.map((story) => (
            <button
              key={story.id}
              type="button"
              onClick={() => {
                onViewStory(story.id);
                setActiveStoryId(story.id);
              }}
              className="flex flex-col items-center gap-1.5 shrink-0 w-20 group"
            >
              <div
                className={`w-14 h-14 rounded-full p-0.5 border-2 group-hover:scale-105 transition-transform ${
                  story.viewed ? 'border-[#B4CFE8] dark:border-[#244266] navy:border-[#9EB8D9]' : 'border-[#0F6B46] dark:border-[#7CC6A5] navy:border-[#0F356B]'
                }`}
              >
                <ResilientImage
                  src={story.authorAvatar}
                  alt={story.authorName}
                  className="w-full h-full rounded-full object-cover"
                />
              </div>
              <span className="text-[11px] font-medium truncate w-full text-center">{story.authorName}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Connect by Vibe Word Strip & Profile Finder */}
      <section
        aria-label="Find profiles by vibe word"
        className="solaia-card rounded-2xl p-4 sm:p-5 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]" aria-hidden="true" />
            <h2 className="text-xs font-semibold tracking-tight">Connect by Vibe Word</h2>
            <span className="text-[11px] text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
              Tap a vibe word or search above to find &amp; message matching members
            </span>
          </div>
          {(selectedVibe || searchQuery || peopleDirectoryOpen) && (
            <button
              type="button"
              onClick={() => {
                setSelectedVibe(null);
                setSearchQuery('');
                setPeopleDirectoryOpen(false);
              }}
              className="text-xs font-medium text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B] hover:underline"
            >
              Clear finder
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {VIBE_WORD_CATALOG.map((vibe) => {
            const active = selectedVibe === vibe;
            return (
              <button
                key={vibe}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedVibe((prev) => (prev === vibe ? null : vibe))}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                  active
                    ? 'border-[#0F6B46] bg-[#0F6B46] navy:border-[#0F356B] navy:bg-[#0F356B] text-white'
                    : 'border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-[#F4F8FB] dark:bg-[#13263E] navy:bg-[#F3F6FA] text-[#1E3B58] dark:text-[#9FB8D3] navy:text-[#091D3E] hover:border-[#0F6B46] navy:hover:border-[#0F356B]'
                }`}
              >
                {vibe}
              </button>
            );
          })}
        </div>

        {showProfileResults && (
          <div className="pt-3 border-t border-[#EDF3FA] dark:border-[#1C3452] navy:border-[#D5E1F0] space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#0B2239] dark:text-white navy:text-[#091D3E]">
                Matching Profiles ({matchedProfiles.length})
                {selectedVibe ? ` · Vibe: ${selectedVibe}` : ''}
                {searchQuery.trim() ? ` · Query: "${searchQuery.trim()}"` : ''}
              </span>
            </div>

            {matchedProfiles.length === 0 ? (
              <div className="py-4 text-center text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] space-y-2">
                <p>No profiles matched that combination yet.</p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedVibe(null);
                    setSearchQuery('');
                    setPeopleDirectoryOpen(true);
                  }}
                  className="px-3 py-1.5 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] font-medium hover:bg-[#EDF3FA] dark:hover:bg-[#172E4A] navy:hover:bg-[#E7EFF8]"
                >
                  Show All Members
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {matchedProfiles.map((profile) => {
                  const following = followingHandles.includes(profile.handle);
                  return (
                    <div
                      key={profile.handle}
                      className="p-3.5 rounded-lg border border-[#D5E2EE] dark:border-[#244266] navy:border-[#B7C9E0] bg-[#F4F8FB] dark:bg-[#13263E] navy:bg-[#F3F6FA] flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedCreatorHandle(profile.handle)}
                            className="flex items-center gap-2.5 min-w-0 text-left"
                          >
                            {renderProfileAvatar(profile, 'w-10 h-10')}
                            <div className="min-w-0">
                              <p className="text-xs font-semibold truncate flex items-center gap-1">
                                <span>{profile.name}</span>
                                {profile.verified && (
                                  <ShieldCheck className="w-3.5 h-3.5 text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B] shrink-0" />
                                )}
                              </p>
                              <p className="text-[11px] text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] truncate">
                                {profile.handle} · {profile.role}
                              </p>
                            </div>
                          </button>
                        </div>

                        <p className="text-xs text-[#1E3B58] dark:text-[#9FB8D3] navy:text-[#091D3E] line-clamp-2">{profile.bio}</p>

                        <div className="text-[11px] space-y-0.5">
                          <p className="font-medium text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]">
                            Vibes: {(profile.vibeWords || []).join(' · ')}
                          </p>
                          <p className="text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                            {profile.skinType} skin · {profile.hairType}
                            {(profile.sharedVibes || []).length > 0
                              ? ` · ${profile.sharedVibes.length} shared vibe${profile.sharedVibes.length === 1 ? '' : 's'}`
                              : ''}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-2 border-t border-[#EDF3FA] dark:border-[#244266] navy:border-[#D5E1F0]">
                        <button
                          type="button"
                          onClick={() => onToggleFollow(profile.handle)}
                          aria-label={`${following ? 'Unfollow' : 'Follow'} ${profile.name}`}
                          className={`flex-1 py-1.5 px-2.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                            following
                              ? 'border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] text-[#1E3B58] dark:text-[#9FB8D3] navy:text-[#1E3A5F]'
                              : 'border border-[#1D4ED8] text-[#1D4ED8] hover:bg-[#EDF3FA] dark:border-[#93C5FD] dark:text-[#B4CFE8] dark:hover:bg-[#172E4A] navy:border-[#0F356B] navy:text-[#0F356B] navy:hover:bg-[#E7EFF8]'
                          }`}
                        >
                          {following ? 'Following' : 'Follow'}
                        </button>
                        <button
                          type="button"
                          onClick={() => onConnectUser(profile, selectedVibe || profile.sharedVibes?.[0])}
                          aria-label={`Connect with ${profile.name}`}
                          className="flex-1 py-1.5 px-2.5 rounded-md bg-[#0F6B46] hover:bg-[#0A4F34] navy:bg-[#0F356B] navy:hover:bg-[#09234A] text-white text-xs font-medium flex items-center justify-center gap-1 whitespace-nowrap"
                        >
                          <Send className="w-3 h-3" aria-hidden="true" />
                          <span>Connect</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>

      {copiedNotice && (
        <div className="px-4 py-2.5 rounded-lg bg-[#E6F4EE] dark:bg-[#14353C] navy:bg-[#E5EEF9] text-[#0F6B46] dark:text-[#86EFAC] navy:text-[#0F356B] text-xs font-medium flex items-center justify-between">
          <span>{copiedNotice}</span>
          <button type="button" onClick={() => setCopiedNotice(null)} aria-label="Dismiss notice">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main 12-Col Social Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left/Center 8 Cols: Composer + Filters + Feed */}
        <div className="lg:col-span-8 space-y-5 min-w-0">
          {/* Rich Post Composer */}
          <form
            onSubmit={handlePublishPost}
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              if (e.dataTransfer.files?.length) {
                void handleMediaFiles(e.dataTransfer.files);
              }
            }}
            className={`solaia-card rounded-2xl p-4 sm:p-5 space-y-3.5 transition-colors ${
              dragActive ? '!border-[#0F6B46] ring-2 ring-[#0F6B46]/20 dark:!border-[#7CC6A5] navy:!border-[#0F356B] navy:ring-[#0F356B]/20' : ''
            }`}
          >
            <div className="flex items-start gap-3 min-w-0">
              <ResilientImage
                src={user.avatarUrl}
                alt={user.name}
                className="w-10 h-10 rounded-full object-cover shrink-0 border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0]"
              />
              <div className="flex-1 space-y-2.5 min-w-0">
                <textarea
                  rows={2}
                  value={postText}
                  onChange={(e) => {
                    setPostText(e.target.value);
                    if (mediaUploadError) setMediaUploadError(null);
                  }}
                  placeholder="Share a routine check-in, upload photos or videos, product review, or #hashtag question..."
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
                />

                {/* Hidden File Pickers for Photo & Video Upload */}
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif,image/*"
                  multiple
                  aria-label="Upload photo files"
                  className="hidden"
                  onChange={(e) => {
                    void handleMediaFiles(e.target.files, 'image');
                    e.target.value = '';
                  }}
                />
                <input
                  ref={videoInputRef}
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime,video/*"
                  multiple
                  aria-label="Upload video files"
                  className="hidden"
                  onChange={(e) => {
                    void handleMediaFiles(e.target.files, 'video');
                    e.target.value = '';
                  }}
                />

                {/* Photo & Video Upload Actions + Attachment Toggles */}
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                  <button
                    type="button"
                    onClick={() => photoInputRef.current?.click()}
                    disabled={uploadingMedia || uploadedMedia.length >= MAX_MEDIA_ATTACHMENTS}
                    className="px-2.5 py-1.5 rounded-lg border border-[#1D4ED8] text-[#1D4ED8] hover:bg-[#EDF3FA] dark:border-[#93C5FD] dark:text-[#B4CFE8] dark:hover:bg-[#172E4A] navy:border-[#0F356B] navy:text-[#0F356B] navy:hover:bg-[#E7EFF8] disabled:opacity-50 font-medium flex items-center gap-1.5 whitespace-nowrap transition-colors"
                  >
                    <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Upload Photo</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => videoInputRef.current?.click()}
                    disabled={uploadingMedia || uploadedMedia.length >= MAX_MEDIA_ATTACHMENTS}
                    className="px-2.5 py-1.5 rounded-lg border border-[#1D4ED8] text-[#1D4ED8] hover:bg-[#EDF3FA] dark:border-[#93C5FD] dark:text-[#B4CFE8] dark:hover:bg-[#172E4A] navy:border-[#0F356B] navy:text-[#0F356B] navy:hover:bg-[#E7EFF8] disabled:opacity-50 font-medium flex items-center gap-1.5 whitespace-nowrap transition-colors"
                  >
                    <Film className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Upload Video</span>
                  </button>

                  <label className="flex items-center gap-1.5 cursor-pointer ml-1">
                    <input
                      type="checkbox"
                      checked={attachRoutine}
                      onChange={(e) => setAttachRoutine(e.target.checked)}
                      className="accent-[#0F6B46] navy:accent-[#0F356B]"
                    />
                    <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Attach Routine Card</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={attachProgress}
                      onChange={(e) => setAttachProgress(e.target.checked)}
                      className="accent-[#0F6B46] navy:accent-[#0F356B]"
                    />
                    <Camera className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Attach Progress Check-In</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={attachPoll}
                      onChange={(e) => setAttachPoll(e.target.checked)}
                      className="accent-[#0F6B46] navy:accent-[#0F356B]"
                    />
                    <span>Add Poll</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer sm:ml-auto">
                    <input
                      type="checkbox"
                      checked={anonymousPost}
                      onChange={(e) => setAnonymousPost(e.target.checked)}
                      className="accent-[#0F6B46] navy:accent-[#0F356B]"
                    />
                    <span>Post anonymously</span>
                  </label>
                </div>

                {uploadingMedia && (
                  <p className="text-xs font-medium text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]">
                    Uploading media attachment...
                  </p>
                )}

                {mediaUploadError && (
                  <p
                    role="alert"
                    className="text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5] bg-[#FEF2F2] dark:bg-[#3B1818] border border-[#FECACA] dark:border-[#7F1D1D] rounded-lg px-3 py-2"
                  >
                    {mediaUploadError}
                  </p>
                )}

                {/* Uploaded Photo & Video Preview Grid */}
                {uploadedMedia.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                      <span>
                        Attached media ({uploadedMedia.length}/{MAX_MEDIA_ATTACHMENTS})
                      </span>
                      <span>JPG, PNG, WebP, GIF, MP4, WebM, MOV · max 25 MB</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {uploadedMedia.map((item) => (
                        <div
                          key={item.id}
                          className="rounded-lg border border-[#D5E2EE] dark:border-[#244266] navy:border-[#B7C9E0] bg-[#F4F8FB] dark:bg-[#13263E] navy:bg-[#F3F6FA] overflow-hidden"
                        >
                          {item.type === 'image' ? (
                            <img
                              src={item.url}
                              alt={item.name}
                              className="w-full h-40 object-cover bg-[#EDF3FA] dark:bg-[#07111E] navy:bg-[#E7EFF8]"
                            />
                          ) : (
                            <video
                              src={item.url}
                              controls
                              playsInline
                              preload="metadata"
                              aria-label={`Preview of ${item.name}`}
                              className="w-full h-40 object-contain bg-[#07111E]"
                            />
                          )}
                          <div className="px-2.5 py-2 flex items-center justify-between gap-2 text-xs">
                            <div className="min-w-0">
                              <p className="font-medium truncate text-[#0B2239] dark:text-white navy:text-[#091D3E]">{item.name}</p>
                              <p className="text-[11px] text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                                {item.type === 'image' ? 'Photo' : 'Video'}
                                {item.sizeBytes ? ` · ${formatFileSize(item.sizeBytes)}` : ''}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleRemoveUploadedMedia(item.id)}
                              aria-label={`Remove ${item.name}`}
                              className="px-2 py-1 rounded border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] text-[11px] font-medium hover:bg-[#EDF3FA] dark:hover:bg-[#172E4A] navy:hover:bg-[#E7EFF8] shrink-0"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {attachPoll && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    <input
                      type="text"
                      value={pollOpt1}
                      onChange={(e) => setPollOpt1(e.target.value)}
                      placeholder="Poll Option 1"
                      className="px-2.5 py-1.5 text-xs rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
                    />
                    <input
                      type="text"
                      value={pollOpt2}
                      onChange={(e) => setPollOpt2(e.target.value)}
                      placeholder="Poll Option 2"
                      className="px-2.5 py-1.5 text-xs rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
                    />
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 min-w-0 max-w-full">
                    <select
                      aria-label="Topic space"
                      value={postSpace}
                      onChange={(e) => setPostSpace(e.target.value as CommunityPost['space'])}
                      className="max-w-full min-w-0 px-2.5 py-1.5 text-xs rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
                    >
                      {SPACES.filter((s) => s !== 'All').map((sp) => (
                        <option key={sp} value={sp}>{sp}</option>
                      ))}
                    </select>
                    <select
                      aria-label="Post type"
                      value={postType}
                      onChange={(e) => setPostType(e.target.value as CommunityPost['postType'])}
                      className="max-w-full min-w-0 px-2.5 py-1.5 text-xs rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
                    >
                      {(['Skin journey', 'Routine', 'Product review', 'Question', 'Before/After', 'Tip', 'Success story'] as const).map(
                        (pt) => (
                          <option key={pt} value={pt}>{pt}</option>
                        )
                      )}
                    </select>
                    <select
                      aria-label="Tag a shoppable product"
                      value={taggedProductId}
                      onChange={(e) => setTaggedProductId(e.target.value)}
                      className="w-full sm:w-auto max-w-full min-w-0 truncate px-2.5 py-1.5 text-xs rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
                    >
                      <option value="">Tag product (shoppable)</option>
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="submit"
                    disabled={uploadingMedia}
                    className="px-4 py-1.5 rounded-lg bg-[#0F6B46] hover:bg-[#0A4F34] navy:bg-[#0F356B] navy:hover:bg-[#09234A] disabled:opacity-50 text-white text-xs font-medium whitespace-nowrap"
                  >
                    {uploadingMedia ? 'Uploading...' : 'Publish Post'}
                  </button>
                </div>
              </div>
            </div>
          </form>

          {/* Feed Mode Tabs + Space Filters + Trending Hashtags */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1 p-1 bg-[#EDF3FA] dark:bg-[#13263E] navy:bg-[#E7EFF8] rounded-lg">
                {(
                  [
                    ['for_you', 'For You'],
                    ['following', 'Following'],
                    ['saved', 'Saved'],
                  ] as const
                ).map(([mode, label]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setFeedMode(mode)}
                    className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      feedMode === mode
                        ? 'bg-white dark:bg-[#1C3452] navy:bg-white text-[#0B2239] dark:text-white navy:text-[#091D3E] shadow-xs'
                        : 'text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                {TRENDING_TAGS.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setSearchQuery((prev) => (prev === tag ? '' : tag))}
                    className={`font-medium transition-colors whitespace-nowrap ${
                      searchQuery.toLowerCase() === tag
                        ? 'text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B] underline'
                        : 'text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F] hover:text-[#0B2239] dark:hover:text-white navy:hover:text-[#091D3E]'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {SPACES.map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => setSpaceFilter(sp)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                    spaceFilter === sp
                      ? 'border-[#0F6B46] bg-[#0F6B46] navy:border-[#0F356B] navy:bg-[#0F356B] text-white'
                      : 'border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0D1B2E] navy:bg-white text-[#1E3B58] dark:text-[#B4CFE8] navy:text-[#091D3E]'
                  }`}
                >
                  {sp}
                </button>
              ))}
            </div>
          </div>

          {/* Feed Stream */}
          {visiblePosts.length === 0 ? (
            <div className="solaia-card rounded-2xl p-8 text-center space-y-2">
              <p className="text-sm font-medium">No posts match this filter yet.</p>
              <p className="text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                Switch back to For You or follow more creators in your skin &amp; hair spaces.
              </p>
              <button
                type="button"
                onClick={() => {
                  setFeedMode('for_you');
                  setSpaceFilter('All');
                  setSearchQuery('');
                }}
                className="mt-2 px-4 py-2 rounded-lg bg-[#0F6B46] navy:bg-[#0F356B] text-white text-xs font-medium"
              >
                Reset Feed Filters
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {visiblePosts.map((post) => {
                const isFollowing = followingHandles.includes(post.authorHandle);
                const taggedProd =
                  products.find((p) => p.id === post.taggedProductId) ||
                  products.find((p) => p.name === post.taggedProduct);
                const canInspectCreator = !post.anonymous && creators.some((c) => c.handle === post.authorHandle);

                return (
                  <article
                    key={post.id}
                    className="solaia-card rounded-2xl p-5 sm:p-6 space-y-3.5"
                  >
                    {/* Author Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        {post.authorAvatar && !post.anonymous ? (
                          <button
                            type="button"
                            onClick={() => canInspectCreator && setSelectedCreatorHandle(post.authorHandle)}
                            className="shrink-0"
                            aria-label={`View profile for ${post.authorName}`}
                          >
                            <ResilientImage
                              src={post.authorAvatar}
                              alt={post.authorName}
                              className="w-10 h-10 rounded-full object-cover border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0]"
                            />
                          </button>
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-[#EDF3FA] dark:bg-[#172E4A] navy:bg-[#E7EFF8] border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] flex items-center justify-center text-xs font-semibold text-[#1E3A5F] dark:text-[#B4CFE8] navy:text-[#0F356B] shrink-0">
                            {post.anonymous ? 'A' : post.authorName.slice(0, 1)}
                          </div>
                        )}

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => canInspectCreator && setSelectedCreatorHandle(post.authorHandle)}
                              className="text-sm font-semibold hover:underline truncate"
                            >
                              {post.authorName}
                            </button>
                            {post.authorRole !== 'Member' && (
                              <ShieldCheck className="w-3.5 h-3.5 text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B] shrink-0" aria-label="Verified expert" />
                            )}
                            <span className="text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] truncate">
                              {post.authorHandle} · {post.authorRole}
                            </span>
                          </div>
                          <p className="text-xs text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                            {post.space} · {post.postType} · {post.createdAt}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {!post.anonymous && post.authorHandle !== user.username && (
                          <button
                            type="button"
                            onClick={() => onToggleFollow(post.authorHandle)}
                            className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap flex items-center gap-1 ${
                              isFollowing
                                ? 'border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] text-[#1E3B58] dark:text-[#9FB8D3] navy:text-[#1E3A5F]'
                                : 'border border-[#1D4ED8] text-[#1D4ED8] hover:bg-[#EDF3FA] dark:border-[#93C5FD] dark:text-[#B4CFE8] dark:hover:bg-[#172E4A] navy:border-[#0F356B] navy:text-[#0F356B] navy:hover:bg-[#E7EFF8]'
                            }`}
                          >
                            {isFollowing ? (
                              <>
                                <UserCheck className="w-3 h-3" />
                                <span>Following</span>
                              </>
                            ) : (
                              <>
                                <UserPlus className="w-3 h-3" />
                                <span>Follow</span>
                              </>
                            )}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onToggleSavePost(post.id)}
                          aria-label={`Save post by ${post.authorName}`}
                          className={`p-1.5 rounded hover:bg-[#EDF3FA] dark:hover:bg-[#172E4A] navy:hover:bg-[#E7EFF8] ${
                            post.saved ? 'text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]' : 'text-[#52708F] navy:text-[#1E3A5F]'
                          }`}
                        >
                          <Bookmark className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onReportPost(post.id)}
                          aria-label={`Report post by ${post.authorName}`}
                          className="p-1.5 rounded hover:bg-[#EDF3FA] dark:hover:bg-[#172E4A] navy:hover:bg-[#E7EFF8] text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F] hover:text-[#B91C1C]"
                        >
                          <Flag className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {post.reported && (
                      <p className="text-xs text-[#B91C1C]">
                        Flagged for Trust &amp; Safety review (sent to Safety Moderation Queue).
                      </p>
                    )}

                    {/* Body & Clickable Hashtags */}
                    {post.content && (
                      <p className="text-sm leading-relaxed text-[#1C3452] dark:text-[#E6F0FA] navy:text-[#091D3E]">{post.content}</p>
                    )}
                    {post.hashtags && post.hashtags.length > 0 && (
                      <div className="flex flex-wrap gap-2 text-xs">
                        {post.hashtags.map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => setSearchQuery(tag)}
                            className="text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B] hover:underline font-medium"
                          >
                            {tag}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Uploaded Photo & Video Attachments */}
                    {post.mediaAttachments && post.mediaAttachments.length > 0 && (
                      <div
                        className={`grid gap-2.5 ${
                          post.mediaAttachments.length === 1 ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
                        }`}
                      >
                        {post.mediaAttachments.map((media) =>
                          media.type === 'image' ? (
                            <button
                              key={media.id}
                              type="button"
                              onClick={() => setLightboxMedia(media)}
                              aria-label={`View uploaded photo ${media.name}`}
                              className="rounded-lg overflow-hidden border border-[#EDF3FA] dark:border-[#1C3452] navy:border-[#B7C9E0] bg-[#F4F8FB] dark:bg-[#13263E] navy:bg-[#F3F6FA] text-left group"
                            >
                              <ResilientImage
                                src={media.url}
                                alt={media.name || 'Uploaded post photo'}
                                className={`w-full object-cover ${
                                  post.mediaAttachments!.length === 1 ? 'max-h-96' : 'h-56'
                                } group-hover:opacity-95 transition-opacity`}
                              />
                            </button>
                          ) : (
                            <div
                              key={media.id}
                              className="rounded-lg overflow-hidden border border-[#EDF3FA] dark:border-[#1C3452] navy:border-[#B7C9E0] bg-[#07111E]"
                            >
                              <video
                                src={media.url}
                                controls
                                playsInline
                                preload="metadata"
                                aria-label={`Uploaded video ${media.name}`}
                                className={`w-full object-contain bg-[#07111E] ${
                                  post.mediaAttachments!.length === 1 ? 'max-h-96' : 'h-56'
                                }`}
                              />
                              <div className="px-3 py-1.5 bg-[#F4F8FB] dark:bg-[#13263E] navy:bg-[#F3F6FA] border-t border-[#EDF3FA] dark:border-[#1C3452] navy:border-[#D5E1F0] flex items-center justify-between text-[11px] text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                                <span className="truncate font-medium">{media.name}</span>
                                <span className="shrink-0 ml-2">Video</span>
                              </div>
                            </div>
                          )
                        )}
                      </div>
                    )}

                    {/* Embedded Legacy Single Photo or Video when no mediaAttachments array */}
                    {(!post.mediaAttachments || post.mediaAttachments.length === 0) &&
                      post.videoUrl && (
                        <div className="rounded-lg overflow-hidden border border-[#EDF3FA] dark:border-[#1C3452] navy:border-[#B7C9E0] bg-[#07111E]">
                          <video
                            src={post.videoUrl}
                            controls
                            playsInline
                            preload="metadata"
                            className="w-full max-h-96 object-contain"
                          />
                        </div>
                      )}

                    {/* Embedded Progress Media & Metric Card */}
                    {((post.mediaUrl &&
                      (!post.mediaAttachments || !post.mediaAttachments.some((m) => m.url === post.mediaUrl))) ||
                      post.beforeAfterMetrics) && (
                      <div className="rounded-lg border border-[#EDF3FA] dark:border-[#1C3452] navy:border-[#B7C9E0] overflow-hidden bg-[#F4F8FB] dark:bg-[#13263E] navy:bg-[#F3F6FA] grid grid-cols-1 sm:grid-cols-12 items-stretch">
                        {post.mediaUrl &&
                          (!post.mediaAttachments || !post.mediaAttachments.some((m) => m.url === post.mediaUrl)) && (
                            <div className="sm:col-span-5 aspect-[4/3] sm:aspect-auto">
                              <ResilientImage
                                src={post.mediaUrl}
                                alt={post.beforeAfterMetrics?.label || 'Progress check-in'}
                                className="w-full h-full object-cover max-h-48"
                              />
                            </div>
                          )}
                        {post.beforeAfterMetrics && (
                          <div
                            className={`${
                              post.mediaUrl &&
                              (!post.mediaAttachments || !post.mediaAttachments.some((m) => m.url === post.mediaUrl))
                                ? 'sm:col-span-7'
                                : 'sm:col-span-12'
                            } p-4 flex flex-col justify-between space-y-2`}
                          >
                            <div>
                              <p className="text-xs font-semibold">{post.beforeAfterMetrics.label}</p>
                              <p className="text-[11px] text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                                Verified progress metrics · Consent cleared
                              </p>
                            </div>
                            <div className="grid grid-cols-2 gap-3 text-xs">
                              <div>
                                <p className="text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">Hydration</p>
                                <p className="font-mono-num font-semibold text-[#15803D] dark:text-[#86EFAC] navy:text-[#0F356B]">
                                  {post.beforeAfterMetrics.hydrationBefore} → {post.beforeAfterMetrics.hydrationAfter}/100
                                </p>
                              </div>
                              <div>
                                <p className="text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">Redness Load</p>
                                <p className="font-mono-num font-semibold text-[#15803D] dark:text-[#86EFAC] navy:text-[#0F356B]">
                                  {post.beforeAfterMetrics.rednessBefore} → {post.beforeAfterMetrics.rednessAfter}/100
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => onNavigate('progress')}
                              className="text-xs font-medium text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B] hover:underline self-start"
                            >
                              Compare in Progress Timeline
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Embedded Routine Snapshot Card */}
                    {post.routineSnapshot && (
                      <div className="p-4 rounded-lg border border-[#EDF3FA] dark:border-[#1C3452] navy:border-[#B7C9E0] bg-[#F4F8FB] dark:bg-[#13263E] navy:bg-[#F3F6FA] space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <p className="text-xs font-semibold">{post.routineSnapshot.title}</p>
                            <p className="text-[11px] text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                              {post.routineSnapshot.periodSummary}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onNavigate('routine')}
                            className="text-xs font-medium text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B] hover:underline whitespace-nowrap"
                          >
                            Open Routine Builder
                          </button>
                        </div>
                        <div className="divide-y divide-[#EDF3FA] dark:divide-[#244266] navy:divide-[#D5E1F0] text-xs">
                          {post.routineSnapshot.steps.map((st, idx) => (
                            <div key={`${st.title}-${idx}`} className="py-1.5 flex items-center justify-between gap-3">
                              <span className="truncate">
                                <span className="font-mono-num text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mr-1.5">0{idx + 1}.</span>
                                <span className="font-medium">{st.title}</span> · {st.productName}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  onCopyRoutineStep(st);
                                  setCopiedNotice(`Added "${st.productName}" to your Evening Routine Builder.`);
                                }}
                                className="text-[11px] font-medium text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B] hover:underline shrink-0"
                              >
                                + Try Step
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Shoppable Tagged Product Strip */}
                    {taggedProd && (
                      <div className="p-3 rounded-lg border border-[#D5E2EE] dark:border-[#244266] navy:border-[#B7C9E0] flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <ResilientImage
                            src={taggedProd.imageUrl}
                            alt={taggedProd.name}
                            className="w-11 h-11 rounded-md object-cover shrink-0 border border-[#EDF3FA] dark:border-[#1C3452] navy:border-[#B7C9E0]"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-semibold truncate">{taggedProd.name}</p>
                            <p className="text-[11px] text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] truncate">
                              {taggedProd.brand} · <span className="font-mono-num">${taggedProd.price}</span> · Refill{' '}
                              <span className="font-mono-num">${taggedProd.subscriptionPrice}</span>
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => onNavigate('products')}
                            className="px-2.5 py-1.5 rounded-md border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] text-xs font-medium hover:bg-[#EDF3FA] dark:hover:bg-[#172E4A] navy:hover:bg-[#E7EFF8] whitespace-nowrap"
                          >
                            INCI
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onAddToCart(taggedProd.id, false, 45);
                              onOpenCart();
                            }}
                            className="px-3 py-1.5 rounded-md bg-[#0F6B46] navy:bg-[#0F356B] navy:hover:bg-[#09234A] text-white text-xs font-medium flex items-center gap-1 whitespace-nowrap"
                          >
                            <ShoppingBag className="w-3 h-3" aria-hidden="true" />
                            <span>Shop</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Poll Options */}
                    {post.pollOptions && (
                      <div className="space-y-1.5 pt-1">
                        {post.pollOptions.map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => onVotePoll(post.id, opt.id)}
                            className="w-full flex items-center justify-between px-3 py-2 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] text-xs hover:border-[#0F6B46] navy:hover:border-[#0F356B]"
                          >
                            <span>{opt.label}</span>
                            <span className="font-mono-num text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">{opt.votes} votes</span>
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Social Reactions, Repost, Share DM & Comments Count */}
                    <div className="pt-2.5 border-t border-[#EDF3FA] dark:border-[#1C3452] navy:border-[#D5E1F0] flex flex-wrap items-center gap-4 text-xs">
                      {(
                        [
                          ['helpful', 'Helpful'],
                          ['relatable', 'Relatable'],
                          ['love', 'Love'],
                        ] as const
                      ).map(([key, label]) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => onReactPost(post.id, key)}
                          className={`flex items-center gap-1 font-medium ${
                            post.userReacted === key
                              ? 'text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]'
                              : 'text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] hover:text-[#0B2239] navy:hover:text-[#091D3E]'
                          }`}
                        >
                          <Heart className="w-3.5 h-3.5" aria-hidden="true" />
                          <span className="font-mono-num">
                            {label} ({post.reactions[key]})
                          </span>
                        </button>
                      ))}

                      <button
                        type="button"
                        onClick={() => onRepostPost(post.id)}
                        className={`flex items-center gap-1 font-medium ${
                          post.repostedByMe
                            ? 'text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]'
                            : 'text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] hover:text-[#0B2239] navy:hover:text-[#091D3E]'
                        }`}
                      >
                        <Repeat2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span className="font-mono-num">Repost ({post.repostCount ?? 0})</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          onSharePostToDm(`Shared post by ${post.authorHandle}: "${post.content.slice(0, 72)}..."`);
                          onNavigate('community');
                        }}
                        className="flex items-center gap-1 font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] hover:text-[#0B2239] navy:hover:text-[#091D3E]"
                      >
                        <Send className="w-3 h-3" aria-hidden="true" />
                        <span>Share DM</span>
                      </button>

                      <span className="text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] flex items-center gap-1 ml-auto font-mono-num">
                        <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{post.comments.length}</span>
                      </span>
                    </div>

                    {/* Comments Thread */}
                    {post.comments.length > 0 && (
                      <div className="pl-3 space-y-2 border-l border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] text-xs">
                        {post.comments.map((c) => (
                          <div key={c.id}>
                            <span className="font-semibold">{c.author}</span>{' '}
                            <span className="text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">{c.createdAt}</span>
                            <p className="text-[#1E3B58] dark:text-[#9FB8D3] navy:text-[#091D3E]">{c.text}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Reply Input */}
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const draft = (commentDrafts[post.id] || '').trim();
                        if (!draft) return;
                        onAddComment(post.id, draft);
                        setCommentDrafts((prev) => ({ ...prev, [post.id]: '' }));
                      }}
                      className="flex gap-2 pt-1"
                    >
                      <input
                        type="text"
                        value={commentDrafts[post.id] || ''}
                        onChange={(e) => setCommentDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))}
                        placeholder="Write a supportive reply..."
                        className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
                      />
                      <button
                        type="submit"
                        className="px-3 py-1.5 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] text-xs font-medium hover:bg-[#EDF3FA] dark:hover:bg-[#172E4A] navy:hover:bg-[#E7EFF8]"
                      >
                        Reply
                      </button>
                    </form>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Rail (4 Cols): Social Identity + Suggested Creators + Live Session + Circles */}
        <aside className="lg:col-span-4 space-y-5">
          {/* My Social Identity — Signature Espresso / Midnight Navy Card */}
          <div className="rounded-2xl bg-[#0A2540] dark:bg-[#0A1626] navy:bg-[#091D3E] border border-[#193D63] navy:border-[#15315E] text-[#F2F7FC] navy:text-white p-5 space-y-4 shadow-sm">
            <div className="flex items-center gap-3">
              <ResilientImage
                src={user.avatarUrl}
                alt={user.name}
                className="w-12 h-12 rounded-full object-cover border-2 border-[#7CC6A5]/60 navy:border-[#93C5FD]/70"
              />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white truncate">{user.name}</p>
                <p className="text-xs text-[#B4CFE8] navy:text-[#C8DAF0] truncate">
                  {user.username} · {assessment.segment}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#193D63] navy:border-[#1B3A6D] text-center">
              <div>
                <p className="text-sm font-mono-num font-semibold text-white">{formatCompactCount(myProfile.followersCount)}</p>
                <p className="text-[11px] text-[#9FB8D3] navy:text-[#B4CBE8]">Followers</p>
              </div>
              <div>
                <p className="text-sm font-mono-num font-semibold text-white">{followingHandles.length}</p>
                <p className="text-[11px] text-[#9FB8D3] navy:text-[#B4CBE8]">Following</p>
              </div>
              <div>
                <p className="text-sm font-mono-num font-semibold text-[#7CC6A5] navy:text-[#93C5FD]">{assessment.readinessScore}</p>
                <p className="text-[11px] text-[#9FB8D3] navy:text-[#B4CBE8]">Readiness</p>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <p className="text-[11px] text-[#B4CFE8] navy:text-[#C8DAF0]">
                  My Vibes: <span className="font-medium text-white">{userVibes.join(' · ')}</span>
                </p>
                <button
                  type="button"
                  onClick={() => setEditingMyVibes((v) => !v)}
                  className="text-[11px] font-medium text-[#7CC6A5] navy:text-[#93C5FD] hover:underline"
                >
                  {editingMyVibes ? 'Done' : 'Edit Vibes'}
                </button>
              </div>
              {editingMyVibes && (
                <div className="flex flex-wrap gap-1 pt-1">
                  {VIBE_WORD_CATALOG.map((vibe) => {
                    const selected = userVibes.includes(vibe);
                    return (
                      <button
                        key={vibe}
                        type="button"
                        onClick={() => onToggleUserVibe(vibe)}
                        className={`px-2 py-1 rounded text-[11px] font-medium border ${
                          selected
                            ? 'border-[#0F6B46] bg-[#0F6B46] navy:border-[#19539E] navy:bg-[#19539E] text-white'
                            : 'border-[#1F4A75] navy:border-[#1D4077] text-[#B4CFE8] navy:text-[#C8DAF0]'
                        }`}
                      >
                        {vibe}
                      </button>
                    );
                  })}
                </div>
              )}
              <p className="text-[11px] text-[#9FB8D3] navy:text-[#A3BEE0]">
                Privacy: Profile {privacyConsent.profileVisibility} · Photos {privacyConsent.photoVisibility} · DMs{' '}
                {privacyConsent.allowDirectMessages}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onNavigate('today')}
                className="py-2 px-3 rounded-lg bg-[#0F6B46] hover:bg-[#0F6B46] navy:bg-[#19539E] navy:hover:bg-[#144482] text-white text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
              >
                <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
                <span>My Care Hub</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('ai')}
                className="py-2 px-3 rounded-lg border border-[#1F4A75] navy:border-[#1D4077] bg-[#103254] navy:bg-[#0F2A54] hover:bg-[#1C3452] navy:hover:bg-[#15376D] text-[#F2F7FC] text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#7CC6A5] navy:text-[#93C5FD]" aria-hidden="true" />
                <span>Ask AI Guide</span>
              </button>
            </div>
          </div>

          {/* Suggested Experts & Members to Follow */}
          <div className="solaia-card rounded-2xl p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-medium">Suggested Profiles</h2>
              <button
                type="button"
                onClick={() => setPeopleDirectoryOpen(true)}
                className="text-xs font-medium text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B] hover:underline flex items-center gap-1"
              >
                <Award className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Browse All</span>
              </button>
            </div>
            <div className="space-y-3">
              {creators
                .filter((c) => c.handle !== user.username)
                .slice(0, 4)
                .map((creator) => {
                  const following = followingHandles.includes(creator.handle);
                  return (
                    <div key={creator.handle} className="flex items-center justify-between gap-2.5">
                      <button
                        type="button"
                        onClick={() => setSelectedCreatorHandle(creator.handle)}
                        className="flex items-center gap-2.5 min-w-0 text-left"
                      >
                        {renderProfileAvatar(creator, 'w-9 h-9')}
                        <div className="min-w-0">
                          <p className="text-xs font-semibold truncate flex items-center gap-1">
                            <span>{creator.name}</span>
                            {creator.verified && (
                              <ShieldCheck className="w-3 h-3 text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B] shrink-0" />
                            )}
                          </p>
                          <p className="text-[11px] text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] truncate">
                            {(creator.vibeWords || []).slice(0, 2).join(' · ') || `${creator.skinType} skin · ${creator.role}`}
                          </p>
                        </div>
                      </button>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => onToggleFollow(creator.handle)}
                          className={`px-2 py-1 rounded-md text-xs font-medium whitespace-nowrap ${
                            following
                              ? 'border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] text-[#1E3B58] dark:text-[#9FB8D3] navy:text-[#1E3A5F]'
                              : 'border border-[#1E3A5F] text-[#1E3A5F] hover:bg-[#EDF3FA] dark:border-[#93C5FD] dark:text-[#B4CFE8] dark:hover:bg-[#172E4A] navy:border-[#0F356B] navy:text-[#0F356B] navy:hover:bg-[#E7EFF8]'
                          }`}
                        >
                          {following ? 'Following' : 'Follow'}
                        </button>
                        <button
                          type="button"
                          onClick={() => onConnectUser(creator)}
                          aria-label={`Message ${creator.name}`}
                          className="p-1.5 rounded-md border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B] hover:bg-[#EDF3FA] dark:hover:bg-[#172E4A] navy:hover:bg-[#E7EFF8]"
                        >
                          <Send className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>

          {/* Live Expert Session — Signature Botanical Forest / Midnight Navy Card */}
          <div className="solaia-hero-atelier rounded-2xl p-5 space-y-3 text-white">
            <div className="flex items-center gap-2">
              <Video className="w-4 h-4 text-[#93C5FD] navy:text-[#93C5FD]" aria-hidden="true" />
              <h2 className="text-base font-medium text-white">Live Expert Session</h2>
            </div>
            <p className="text-xs font-medium text-white">Reading INCI Labels for Reactive &amp; Barrier-Stressed Skin</p>
            <p className="text-xs text-[#BFDBFE] navy:text-[#CBDDF5]">
              Hosted by Dr. Elena Rostova · Thursday 6:00 PM PT
            </p>
            <button
              type="button"
              onClick={() => setRsvpLive(!rsvpLive)}
              className={`w-full py-2 rounded-lg text-xs font-semibold transition-colors ${
                rsvpLive
                  ? 'bg-white/15 text-white border border-white/25'
                  : 'bg-white hover:bg-[#EDF3FA] navy:hover:bg-[#EDF3FA] text-[#0F6B46] navy:text-[#091D3E]'
              }`}
            >
              {rsvpLive ? 'Reserved · Reminder Set' : 'Reserve Seat'}
            </button>
          </div>

          {/* Concern Circles */}
          <div className="solaia-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#0F356B]" aria-hidden="true" />
                <h2 className="text-base font-medium">Concern Circles</h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('community')}
                className="text-xs font-medium text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B] hover:underline"
              >
                Open DMs
              </button>
            </div>
            <div className="space-y-3 text-xs">
              {[
                { name: 'Winter Barrier Recovery Circle', desc: '28 members · Dry & Cool climate focus' },
                { name: 'Scalp Microbiome & Shedding Lab', desc: '41 members · Trichologist moderated' },
              ].map((circle) => {
                const joined = joinedCircles.includes(circle.name);
                return (
                  <div
                    key={circle.name}
                    className="pb-2.5 last:pb-0 border-b last:border-b-0 border-[#EDF3FA] dark:border-[#1C3452] navy:border-[#D5E1F0] flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="font-medium truncate">{circle.name}</p>
                      <p className="text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">{circle.desc}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleJoinCircle(circle.name)}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium shrink-0 flex items-center gap-1 ${
                        joined
                          ? 'bg-[#E6F4EE] dark:bg-[#14353C] navy:bg-[#E5EEF9] text-[#0F6B46] dark:text-[#86EFAC] navy:text-[#0F356B]'
                          : 'border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9]'
                      }`}
                    >
                      {joined && <Check className="w-3 h-3" />}
                      <span>{joined ? 'Joined' : 'Join'}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </aside>
      </div>

      {/* Story Viewer Modal */}
      {activeStory && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
          role="dialog"
          aria-modal="true"
          aria-label={activeStory.title}
        >
          <div className="bg-white dark:bg-[#0D1B2E] navy:bg-white border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] rounded-xl max-w-md w-full overflow-hidden">
            <div className="p-4 flex items-center justify-between border-b border-[#EDF3FA] dark:border-[#1C3452] navy:border-[#D5E1F0]">
              <div className="flex items-center gap-2.5">
                <ResilientImage
                  src={activeStory.authorAvatar}
                  alt={activeStory.authorName}
                  className="w-8 h-8 rounded-full object-cover"
                />
                <div>
                  <p className="text-xs font-semibold">{activeStory.authorName}</p>
                  <p className="text-[11px] text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                    {activeStory.authorRole} · {activeStory.expiresInHours}h left
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveStoryId(null)}
                className="p-1.5 rounded hover:bg-[#EDF3FA] dark:hover:bg-[#172E4A] navy:hover:bg-[#E7EFF8]"
                aria-label="Close story"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="aspect-[4/3] bg-[#EDF3FA] dark:bg-[#13263E] navy:bg-[#E7EFF8]">
              <ResilientImage
                src={activeStory.imageUrl}
                alt={activeStory.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-5 space-y-3">
              <p className="text-sm font-semibold">{activeStory.title}</p>
              <p className="text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] leading-relaxed">{activeStory.caption}</p>
              <div className="flex items-center justify-between gap-2 pt-2">
                {activeStory.linkedProductId && (
                  <button
                    type="button"
                    onClick={() => {
                      onAddToCart(activeStory.linkedProductId!, false, 45);
                      setActiveStoryId(null);
                      onOpenCart();
                    }}
                    className="px-3.5 py-2 rounded-lg bg-[#0F6B46] navy:bg-[#0F356B] text-white text-xs font-medium flex items-center gap-1.5"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Shop Tagged Formula</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    const idx = stories.findIndex((s) => s.id === activeStory.id);
                    const next = stories[(idx + 1) % stories.length];
                    onViewStory(next.id);
                    setActiveStoryId(next.id);
                  }}
                  className="px-3.5 py-2 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] text-xs font-medium ml-auto navy:hover:bg-[#E7EFF8]"
                >
                  Next Story
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create 24h Story Modal */}
      {createStoryOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
          role="dialog"
          aria-modal="true"
          aria-label="Publish 24h Care Story"
        >
          <form
            onSubmit={handlePublishStory}
            className="bg-white dark:bg-[#0D1B2E] navy:bg-white border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] rounded-xl max-w-md w-full p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-medium">Publish 24h Care Story</h2>
              <button
                type="button"
                onClick={() => setCreateStoryOpen(false)}
                aria-label="Close story composer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label htmlFor="st-title" className="block text-xs font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1">
                Story Headline
              </label>
              <input
                id="st-title"
                type="text"
                required
                value={storyTitle}
                onChange={(e) => setStoryTitle(e.target.value)}
                placeholder="e.g., Humidifier + Ceramide Night Check"
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
              />
            </div>
            <div>
              <label htmlFor="st-caption" className="block text-xs font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1">
                Caption
              </label>
              <textarea
                id="st-caption"
                rows={2}
                required
                value={storyCaption}
                onChange={(e) => setStoryCaption(e.target.value)}
                placeholder="What worked in your skin or scalp routine today?"
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
              />
            </div>
            <div>
              <label htmlFor="st-prod" className="block text-xs font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1">
                Link Product (optional)
              </label>
              <select
                id="st-prod"
                value={storyProductId}
                onChange={(e) => setStoryProductId(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-[#0F6B46] navy:bg-[#0F356B] text-white text-xs font-medium"
            >
              Share 24h Story
            </button>
          </form>
        </div>
      )}

      {/* Creator Social Profile Modal */}
      {selectedCreator && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
          role="dialog"
          aria-modal="true"
          aria-label={selectedCreator.name}
        >
          <div className="bg-white dark:bg-[#0D1B2E] navy:bg-white border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] rounded-xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3.5">
                {renderProfileAvatar(selectedCreator, 'w-14 h-14')}
                <div>
                  <div className="flex items-center gap-1.5">
                    <h2 className="font-display text-xl font-medium">{selectedCreator.name}</h2>
                    {selectedCreator.verified && <ShieldCheck className="w-4 h-4 text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]" />}
                  </div>
                  <p className="text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                    {selectedCreator.handle} · {selectedCreator.role}
                    {selectedCreator.location ? ` · ${selectedCreator.location}` : ''}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCreatorHandle(null)}
                className="px-2.5 py-1 rounded border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] text-xs navy:hover:bg-[#E7EFF8]"
              >
                Close
              </button>
            </div>

            <p className="text-sm text-[#1E3B58] dark:text-[#9FB8D3] navy:text-[#091D3E] leading-relaxed">{selectedCreator.bio}</p>

            <div className="grid grid-cols-3 gap-3 p-3 rounded-lg bg-[#F4F8FB] dark:bg-[#13263E] navy:bg-[#F3F6FA] text-center text-xs">
              <div>
                <p className="font-mono-num font-semibold text-sm">{formatCompactCount(selectedCreator.followersCount)}</p>
                <p className="text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">Followers</p>
              </div>
              <div>
                <p className="font-mono-num font-semibold text-sm">{formatCompactCount(selectedCreator.followingCount)}</p>
                <p className="text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">Following</p>
              </div>
              <div>
                <p className="font-mono-num font-semibold text-sm">{selectedCreator.postsCount}</p>
                <p className="text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">Posts</p>
              </div>
            </div>

            <div className="space-y-1 text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
              <p>
                Profile: {selectedCreator.skinType} skin · {selectedCreator.hairType} hair
              </p>
              <p className="font-medium text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]">
                Vibe Words: {(selectedCreator.vibeWords || []).join(' · ') || 'Calm Barrier'}
              </p>
              {selectedCreator.statusPrompt && (
                <p className="italic text-[#1E3B58] dark:text-[#B4CFE8] navy:text-[#1E3A5F]">“{selectedCreator.statusPrompt}”</p>
              )}
            </div>

            {selectedCreator.handle !== user.username && (
              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => onToggleFollow(selectedCreator.handle)}
                  className={`flex-1 py-2 rounded-lg text-xs font-medium ${
                    followingHandles.includes(selectedCreator.handle)
                      ? 'border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9]'
                      : 'border border-[#1D4ED8] text-[#1D4ED8] hover:bg-[#EDF3FA] dark:border-[#93C5FD] dark:text-[#B4CFE8] dark:hover:bg-[#172E4A] navy:border-[#0F356B] navy:text-[#0F356B] navy:hover:bg-[#E7EFF8]'
                  }`}
                >
                  {followingHandles.includes(selectedCreator.handle) ? 'Following' : 'Follow'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const target = selectedCreator;
                    setSelectedCreatorHandle(null);
                    onConnectUser(target, selectedVibe || undefined);
                  }}
                  className="flex-1 py-2 rounded-lg bg-[#0F6B46] navy:bg-[#0F356B] text-white text-xs font-medium flex items-center justify-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Connect &amp; Message</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Uploaded Photo Lightbox Modal */}
      {lightboxMedia && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75"
          role="dialog"
          aria-modal="true"
          aria-label={lightboxMedia.name}
        >
          <div className="bg-white dark:bg-[#0D1B2E] navy:bg-white border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] rounded-xl max-w-2xl w-full overflow-hidden">
            <div className="px-4 py-3 flex items-center justify-between border-b border-[#EDF3FA] dark:border-[#1C3452] navy:border-[#D5E1F0]">
              <p className="text-xs font-semibold truncate">{lightboxMedia.name}</p>
              <button
                type="button"
                onClick={() => setLightboxMedia(null)}
                aria-label="Close photo preview"
                className="p-1 rounded hover:bg-[#EDF3FA] dark:hover:bg-[#172E4A] navy:hover:bg-[#E7EFF8]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="bg-[#07111E] flex items-center justify-center max-h-[75vh]">
              <ResilientImage
                src={lightboxMedia.url}
                alt={lightboxMedia.name}
                className="max-h-[75vh] w-auto object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
