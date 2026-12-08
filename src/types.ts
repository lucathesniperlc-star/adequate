export type ProfileSegment =
  | 'Barrier-Stressed'
  | 'Sensitive & Reactive'
  | 'Pigmentation-Prone'
  | 'Scalp & Hair Repair';

export type RoutinePeriod = 'morning' | 'evening' | 'weekly' | 'hair';

export type PrivacyMode = 'Private' | 'Coach-Only' | 'Selected Friends' | 'Community' | 'Public';

export type LanguageCode = 'en' | 'hi';

export type WorkspaceRole =
  | 'member'
  | 'caregiver'
  | 'coach'
  | 'dietitian'
  | 'clinician'
  | 'vet'
  | 'horticulturist'
  | 'advisor'
  | 'creator'
  | 'moderator'
  | 'admin'
  | 'super_admin';

export type WorkspaceTenantType = 'Personal' | 'Family Household' | 'SME Business' | 'Clinic & Partner';

export type SubscriptionPlanTier = 'Free' | 'Plus' | 'Pro' | 'Family' | 'Business' | 'Enterprise';

export type LifeDomainKey =
  | 'health'
  | 'beauty'
  | 'nutrition'
  | 'home'
  | 'pets'
  | 'plants'
  | 'finance'
  | 'career'
  | 'b2b';

export type ThemeMode = 'light' | 'dark' | 'navy';

export interface AuthSession {
  signedIn: boolean;
  provider: 'Email' | 'Phone OTP' | 'Google' | 'Apple' | 'Social Login';
  socialProvider?: 'Instagram' | 'Facebook' | 'Line' | 'Pinterest';
  identifier: string;
  lastLoginAt: string;
  mfaEnabled?: boolean;
  mfaMethod?: 'Authenticator App' | 'SMS' | 'Email';
  recoveryCodesRemaining?: number;
  biometricEnabled?: boolean;
}

export interface HouseholdMember {
  id: string;
  name: string;
  relation: 'Self' | 'Partner' | 'Child' | 'Parent' | 'Caregiver';
  ageGroup: 'Child (0-12)' | 'Teen (13-17)' | 'Adult' | 'Senior (65+)';
  accessLevel: 'Owner' | 'Editor' | 'View Only';
  activeDomains: LifeDomainKey[];
}

export interface FeatureFlags {
  healthBeauty: boolean;
  nutritionFitness: boolean;
  homePetsPlants: boolean;
  financeCareerB2b: boolean;
  expertMarketplace: boolean;
  communityFeed: boolean;
  aiAssistant: boolean;
  commerceStore: boolean;
}

export interface UserProfile {
  id: string;
  name: string;
  username: string;
  email: string;
  phone: string;
  location: string;
  bio: string;
  avatarUrl: string;
  authMethod: 'Email' | 'Phone OTP' | 'Google' | 'Apple' | 'Social Login';
  skinType: 'Dry' | 'Combination' | 'Oily' | 'Normal' | 'Sensitive';
  hairType: 'Wavy & Fine' | 'Curly & Dry' | 'Straight & Oily' | 'Coily & Fragile';
  concerns: string[];
  sensitivities: string[];
  allergies: string[];
  goals: string[];
  preferredBrands: string[];
  climate: 'Humid & Warm' | 'Dry & Cool' | 'Urban Pollution' | 'Temperate';
  budgetTier: 'Clean & Soft' | 'Conscious & Sophisticated';
  ageVerified: boolean;
  careAudience?: 'All-Gender Adult' | 'Men' | 'Women' | 'Child & Family (Supervised)';
  vibeWords?: string[];
  dateOfBirth?: string;
}

export type PregnancyStatus =
  | 'Not applicable'
  | 'Pregnant'
  | 'Nursing'
  | 'Planning'
  | 'Prefer not to say';

export interface HealthSafetyProfile {
  pregnancyStatus?: PregnancyStatus;
  retinoidCaution: boolean;
  pediatricGentleMode?: boolean;
  medicalConditions: string[];
  medications: string[];
  knownIrritants: string[];
  clinicianReferralPreferred: boolean;
  emergencyContactConsent: boolean;
}

export interface AccountSettings {
  units: 'metric' | 'imperial';
  workspaceType?: WorkspaceTenantType;
  subscriptionPlan?: SubscriptionPlanTier;
  discreetMode?: boolean;
  discreetAppName?: string;
  quietHoursEnabled?: boolean;
  quietHoursRange?: string;
  notifications: {
    routineReminders: boolean;
    refillAlerts: boolean;
    coachReplies: boolean;
    communityDms: boolean;
    safetyAlerts: boolean;
    smsCriticalAlerts?: boolean;
    pushPwaEnabled?: boolean;
  };
}

export interface FollowerRequest {
  id: string;
  name: string;
  handle: string;
  skinType: string;
  note: string;
  requestedAt: string;
  status: 'Pending' | 'Approved' | 'Declined';
}

export interface PrivacyConsentSettings {
  profileVisibility: 'Private' | 'Followers' | 'Public';
  postVisibility: 'Private' | 'Followers' | 'Public';
  photoVisibility: PrivacyMode;
  allowDirectMessages: 'Everyone' | 'Followers' | 'Coaches Only';
  requireFollowerApproval: boolean;
  consentPhotos: boolean;
  consentAiAnalysis: boolean;
  consentMarketing: boolean;
  consentCommunitySharing: boolean;
  consentDataProcessing: boolean;
  consentPartnerSharing?: boolean;
  retentionMonths: 6 | 12 | 24 | 36;
}

export interface WearableSnapshot {
  provider: 'Oura Ring' | 'Apple Health' | 'Google Fit' | 'Fitbit';
  connected: boolean;
  lastSynced: string;
  sleepHours: number;
  stressScore: number;
  activityMinutes: number;
  hrvMs: number;
  recoveryStatus: 'Restorative' | 'Balanced' | 'Elevated Strain';
}

export interface IntakeQuestionnaire {
  skinType: UserProfile['skinType'];
  hairType: UserProfile['hairType'];
  primaryConcerns: string[];
  sensitivityLevel: 'Low' | 'Moderate' | 'High';
  barrierSymptoms: boolean;
  pigmentationConcern: boolean;
  scalpHairConcern: boolean;
  sleepHoursAvg: number;
  stressLevel: number;
  climate: UserProfile['climate'];
  budgetTier: UserProfile['budgetTier'];
  currentStepsCount: number;
  waterIntakeLiters: number;
  careAudience?: 'All-Gender Adult' | 'Men' | 'Women' | 'Child & Family (Supervised)';
}

export interface ConcernScores {
  hydration: number;
  redness: number;
  texture: number;
  pigmentation: number;
  acneTendency: number;
  scalpHealth: number;
  hairStrength: number;
}

export interface ProfileAssessment {
  segment: ProfileSegment;
  readinessScore: number;
  scores: ConcernScores;
  summary: string;
  recommendedFocus: string[];
}

export interface SymptomDiaryEntry {
  id: string;
  date: string;
  dryness: number;
  redness: number;
  itching: number;
  breakouts: number;
  flaking: number;
  oiliness: number;
  scalpItch: number;
  hairFall: number;
  sleepHours: number;
  stressLevel: number;
  humidityPct?: number;
  newProductUsed?: string;
  weatherNote?: string;
  notes: string;
}

export interface TriggerInsight {
  id: string;
  factor: string;
  correlation: string;
  severity: 'info' | 'warning' | 'clinical';
  recommendation: string;
}

export interface InventoryProduct {
  id: string;
  name: string;
  brand: string;
  category: string;
  keyActives: string[];
  expiryDate: string;
  openedDate: string;
  usageFrequencyPerWeek: number;
  estimatedDaysTotal: number;
  daysUsed: number;
  tolerance: 'Well Tolerated' | 'Mild Tingling' | 'Irritating';
  patchTested: boolean;
  notes: string;
}

export interface RefillPrediction {
  productId: string;
  productName: string;
  daysRemaining: number;
  estimatedRunOutDate: string;
  status: 'Healthy' | 'Order Soon' | 'Critical';
}

export interface RoutineStep {
  id: string;
  period: RoutinePeriod;
  order: number;
  title: string;
  productId?: string;
  productName: string;
  actives: string[];
  frequency: string;
  introductionWeek: number;
  completedToday: boolean;
  notes: string;
}

export interface IngredientWarning {
  id: string;
  severity: 'warning' | 'critical';
  title: string;
  detail: string;
  affectedStepIds: string[];
  substitutionHint: string;
}

export interface ProtocolVersion {
  version: string;
  updatedAt: string;
  updatedBy: string;
  summary: string;
  stepsCount: number;
}

export interface ProgressEntry {
  id: string;
  date: string;
  title: string;
  privacy: PrivacyMode;
  anonymous: boolean;
  imageUrl: string;
  videoJournalTitle?: string;
  videoDurationSec?: number;
  videoCaption?: string;
  qualityCheck: {
    lighting: 'Optimal' | 'Low Light';
    sharpness: 'Sharp' | 'Soft';
    alignment: 'Centered' | 'Slight Tilt';
    duplicateDetected: boolean;
  };
  metrics: {
    hydration: number;
    redness: number;
    texture: number;
  };
  aiObservation: string;
}

export interface ProductItem {
  id: string;
  name: string;
  brand: string;
  tier: 'Clean & Soft' | 'Conscious & Sophisticated';
  category:
    | 'Cleanser'
    | 'Serum'
    | 'Moisturizer'
    | 'Sunscreen'
    | 'Scalp & Hair'
    | 'Treatment'
    | 'Supplement'
    | 'Pet Care'
    | 'Plant Care'
    | 'Home Device'
    | 'Lab & Diagnostic';
  vertical?: 'Beauty & Care' | 'Nutrition & Fitness' | 'Pets & Plants' | 'Home & Environment';
  price: number;
  subscriptionPrice: number;
  size: string;
  imageUrl: string;
  suitableSegments: ProfileSegment[];
  actives: string[];
  inciList: string[];
  usageInstructions: string;
  avoidWith: string[];
  rating: number;
  verifiedReviewsCount: number;
  batchCode: string;
  inStock: boolean;
  suitableFor?: Array<'Child & Family' | 'Men' | 'Women'>;
}

export interface CartItem {
  productId: string;
  quantity: number;
  isSubscription: boolean;
  cadenceDays: 30 | 45 | 60;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  items: { productName: string; quantity: number; price: number; isSubscription: boolean }[];
  total: number;
  paymentMethod: 'UPI' | 'Card' | 'Wallet' | 'Cash on Delivery';
  status: 'Confirmed' | 'Preparing' | 'Shipped' | 'Delivered';
  trackingCode: string;
}

export interface SubscriptionItem {
  id: string;
  productId: string;
  productName: string;
  cadenceDays: 30 | 45 | 60;
  nextDeliveryDate: string;
  status: 'Active' | 'Paused' | 'Skipped';
  price: number;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai' | 'coach';
  senderName: string;
  text: string;
  timestamp: string;
  imagePreview?: string;
  triageLevel?: 'routine' | 'coach_review' | 'clinician_escalation';
  language?: LanguageCode;
}

export interface SocialCreatorProfile {
  handle: string;
  name: string;
  role: 'Member' | 'Verified Coach' | 'Dermatologist' | 'Trichologist';
  avatarUrl: string;
  bio: string;
  skinType: string;
  hairType: string;
  vibeWords: string[];
  location?: string;
  statusPrompt?: string;
  followersCount: number;
  followingCount: number;
  postsCount: number;
  verified: boolean;
}

export interface SocialStory {
  id: string;
  authorHandle: string;
  authorName: string;
  authorAvatar: string;
  authorRole: SocialCreatorProfile['role'];
  title: string;
  caption: string;
  imageUrl: string;
  expiresInHours: number;
  space: CommunityPost['space'];
  linkedProductId?: string;
  viewed: boolean;
}

export interface SocialNotification {
  id: string;
  type: 'like' | 'comment' | 'follow' | 'coach' | 'refill' | 'live';
  actorName: string;
  actorHandle: string;
  text: string;
  timestamp: string;
  read: boolean;
  targetTab?:
    | 'feed'
    | 'today'
    | 'journeys'
    | 'routine'
    | 'progress'
    | 'nutrition'
    | 'living'
    | 'growth'
    | 'experts'
    | 'ai'
    | 'products'
    | 'community';
}

export interface PostMediaItem {
  id: string;
  type: 'image' | 'video';
  url: string;
  name: string;
  mimeType: string;
  sizeBytes?: number;
}

export interface CommunityPost {
  id: string;
  authorName: string;
  authorHandle: string;
  authorAvatar?: string;
  authorRole: 'Member' | 'Verified Coach' | 'Dermatologist' | 'Trichologist';
  anonymous: boolean;
  space:
    | 'Skin barrier'
    | 'Acne'
    | 'Pigmentation'
    | 'Sensitive skin'
    | 'Hair care'
    | 'Scalp care'
    | 'Kids & Family'
    | 'Refillable care'
    | 'Daily SPF';
  postType: 'Skin journey' | 'Routine' | 'Product review' | 'Question' | 'Before/After' | 'Tip' | 'Success story';
  createdAt: string;
  content: string;
  hashtags?: string[];
  mediaUrl?: string;
  videoUrl?: string;
  mediaAttachments?: PostMediaItem[];
  taggedProduct?: string;
  taggedProductId?: string;
  taggedRoutine?: string;
  routineSnapshot?: {
    title: string;
    periodSummary: string;
    steps: { title: string; productName: string; frequency: string }[];
  };
  beforeAfterMetrics?: {
    label: string;
    hydrationBefore: number;
    hydrationAfter: number;
    rednessBefore: number;
    rednessAfter: number;
  };
  pollOptions?: { id: string; label: string; votes: number }[];
  reactions: { like: number; love: number; helpful: number; relatable: number };
  userReacted?: string | null;
  repostCount?: number;
  repostedByMe?: boolean;
  saved: boolean;
  comments: { id: string; author: string; text: string; createdAt: string }[];
  reported: boolean;
}

export interface DirectThread {
  id: string;
  title: string;
  type: '1:1' | 'Group' | 'Coach' | 'Broadcast';
  participantRole: string;
  unreadCount: number;
  blocked: boolean;
  messages: {
    id: string;
    sender: string;
    text: string;
    timestamp: string;
    read: boolean;
    reaction?: string;
    sharedCard?: string;
  }[];
}

export interface CoachClientCase {
  id: string;
  clientName: string;
  segment: ProfileSegment;
  adherencePct: number;
  riskFlag: 'None' | 'Over-exfoliation' | 'Adverse Reaction' | 'Clinician Escalation';
  lastCheckIn: string;
  nextConsult: string;
  notes: string;
}

export interface AdverseEventReport {
  id: string;
  reportedAt: string;
  userHandle: string;
  productName: string;
  batchCode: string;
  symptoms: string;
  severity: 'Mild' | 'Moderate' | 'Severe';
  status: 'Under Review' | 'Escalated' | 'Batch Checked';
}

export interface ModerationQueueItem {
  id: string;
  source: 'Community Post' | 'Comment' | 'Product Claim' | 'Direct Message';
  author: string;
  excerpt: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Removed';
}

export interface LifeJourney {
  id: string;
  title: string;
  domain: LifeDomainKey;
  goalSummary: string;
  status: 'Active' | 'Available' | 'Completed';
  riskLevel: 'Low' | 'Moderate' | 'High' | 'Urgent';
  confidencePct: number;
  rootCauseSummary: string;
  baselineScore: number;
  currentScore: number;
  targetScore: number;
  nextAction: string;
  assignedSpecialist: string;
  expertReviewTriggered: boolean;
  protocolSteps: { id: string; label: string; cadence: string; completed: boolean }[];
}

export type DietPreferenceTag =
  | 'Vegetarian'
  | 'Vegan'
  | 'Jain'
  | 'Halal'
  | 'Kosher'
  | 'Gluten-Free'
  | 'Dairy-Free'
  | 'Nut-Free';

export interface MealLogEntry {
  id: string;
  time: string;
  name: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  allergens: string[];
  tags: DietPreferenceTag[];
  postMealGlucoseMgDl?: number;
}

export interface WorkoutLogEntry {
  id: string;
  date: string;
  title: string;
  modality: 'Strength' | 'Cardio' | 'Yoga' | 'Mobility' | 'Walking' | 'Rehab';
  durationMin: number;
  stepsAdded: number;
  intensity: 'Low' | 'Moderate' | 'High';
}

export interface HomeEnvironmentMetrics {
  indoorAqi: number;
  humidityPct: number;
  pm25UgM3: number;
  waterTdsPpm: number;
  sleepTempC: number;
  ergonomicsScore: number;
  cleaningAllergenSafe: boolean;
  babyToddlerMode: boolean;
  chores: { id: string; task: string; assignee: string; due: string; done: boolean }[];
}

export interface PetProfile {
  id: string;
  name: string;
  species: 'Dog' | 'Cat' | 'Bird' | 'Rabbit' | 'Other';
  breed: string;
  ageYears: number;
  weightKg: number;
  microchipId: string;
  allergies: string[];
  insuranceProvider: string;
  nextVaccine: string;
  parasiteDue: string;
  dailyWalksDone: number;
  fedToday: boolean;
  symptomNote: string;
  urgencyLevel: 'Routine' | 'Monitor 24h' | 'Urgent Vet';
}

export interface PlantProfile {
  id: string;
  nickname: string;
  species: string;
  location: string;
  potSize: string;
  soilMix: string;
  lightLux: number;
  soilMoisturePct: number;
  wateringIntervalDays: number;
  lastWateredDate: string;
  healthStatus: 'Thriving' | 'Needs Water' | 'Pest / Leaf Spot';
  treatmentNote?: string;
}

export interface FinanceBudgetItem {
  id: string;
  category: string;
  type: 'Income' | 'Essential' | 'Discretionary' | 'Savings / SIP';
  monthlyAmount: number;
}

export interface CareerApplication {
  id: string;
  company: string;
  roleTitle: string;
  stage: 'Saved' | 'Applied' | 'Interview' | 'Offer';
  nextStep: string;
  matchPct: number;
}

export type B2bVerticalKey =
  | 'SME Financial Health'
  | 'SME HR & Compliance'
  | 'Restaurant Food-Cost'
  | 'Retail Store Performance'
  | 'Fleet Maintenance'
  | 'Solar Optimization'
  | 'EV & Charging'
  | 'SME Cybersecurity'
  | 'Startup Legal Check'
  | 'Farm Advisory';

export interface B2bWorkspaceModule {
  key: B2bVerticalKey;
  primaryMetricLabel: string;
  primaryMetricValue: string;
  secondaryMetricLabel: string;
  secondaryMetricValue: string;
  checklist: { id: string; item: string; done: boolean }[];
  actionHint: string;
}

export interface ExpertListing {
  id: string;
  name: string;
  title: string;
  specialty:
    | 'Dermatologist'
    | 'Dietitian'
    | 'Clinician'
    | 'Therapist'
    | 'Veterinarian'
    | 'Horticulturist'
    | 'Career Coach'
    | 'Tax & Finance Advisor';
  languages: string[];
  location: string;
  rating: number;
  reviewsCount: number;
  rateUsd: number;
  nextAvailable: string;
  modalities: Array<'Video' | 'Audio' | 'Chat' | 'Async'>;
  verifiedCredential: string;
}

export interface ExpertBooking {
  id: string;
  expertId: string;
  expertName: string;
  specialty: string;
  modality: 'Video' | 'Audio' | 'Chat' | 'Async';
  scheduledFor: string;
  domain: LifeDomainKey;
  topic: string;
  status: 'Confirmed' | 'Completed' | 'Cancelled';
  consultationNotes?: string;
  calendarSynced: boolean;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  role: WorkspaceRole;
  action: string;
  resource: string;
}

