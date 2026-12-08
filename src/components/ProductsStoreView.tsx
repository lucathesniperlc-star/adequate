import { useEffect, useState } from 'react';
import { Award, Check, Gift, Package, Search, ShieldCheck, ShoppingBag, Star } from 'lucide-react';
import type {
  HealthSafetyProfile,
  OrderRecord,
  ProductItem,
  ProfileAssessment,
  SubscriptionItem,
  SubscriptionPlanTier,
} from '../types';
import { calculateLoyaltyTier, checkProductSafetyForUser, formatProductSizeLabel } from '../utils/careEngine';
import { ResilientImage } from './ResilientImage';

interface ProductsStoreViewProps {
  products: ProductItem[];
  assessment: ProfileAssessment;
  healthSafety: HealthSafetyProfile;
  allergies?: string[];
  units?: 'metric' | 'imperial';
  subscriptionPlan?: SubscriptionPlanTier;
  onSelectPlan?: (plan: SubscriptionPlanTier) => void;
  orders: OrderRecord[];
  subscriptions: SubscriptionItem[];
  loyaltyPoints: number;
  referralCode: string;
  onAddToCart: (productId: string, isSubscription: boolean, cadenceDays: 30 | 45 | 60) => void;
  onUpdateSubscriptionStatus: (subId: string, status: SubscriptionItem['status']) => void;
  onOpenCart: () => void;
}

export function ProductsStoreView({
  products,
  assessment,
  healthSafety,
  allergies = [],
  units = 'metric',
  subscriptionPlan = 'Plus',
  onSelectPlan,
  orders,
  subscriptions,
  loyaltyPoints,
  referralCode,
  onAddToCart,
  onUpdateSubscriptionStatus,
  onOpenCart,
}: ProductsStoreViewProps) {
  const [filterMode, setFilterMode] = useState<'matched' | 'family' | 'all' | 'Nutrition & Fitness' | 'Pets & Plants' | 'Home & Environment'>('all');
  const [search, setSearch] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(null);
  const [buyAsSub, setBuyAsSub] = useState(true);
  const [giftAmount, setGiftAmount] = useState(50);
  const [giftRecipient, setGiftRecipient] = useState('');
  const [giftSentMsg, setGiftSentMsg] = useState<string | null>(null);

  const loyalty = calculateLoyaltyTier(loyaltyPoints);

  useEffect(() => {
    if (!selectedProduct) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProduct(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedProduct]);

  const visibleProducts = products.filter((p) => {
    const matchesSearch =
      !search.trim() ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.actives.some((a) => a.toLowerCase().includes(search.toLowerCase()));
    if (!matchesSearch) return false;
    if (filterMode === 'matched') return p.suitableSegments.includes(assessment.segment);
    if (filterMode === 'family') return (p.suitableFor || []).includes('Child & Family');
    if (filterMode === 'Nutrition & Fitness' || filterMode === 'Pets & Plants' || filterMode === 'Home & Environment') {
      return p.vertical === filterMode;
    }
    return true;
  });

  const selectedSafety = selectedProduct
    ? checkProductSafetyForUser(selectedProduct.actives, selectedProduct.inciList, healthSafety, allergies)
    : null;

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-medium tracking-tight">Personalized Storefront &amp; Refills</h1>
          <p className="text-sm text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mt-1">
            Formulations curated for your {assessment.segment} profile with real-time INCI safety screening and auto-refill.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <div className="relative w-full sm:w-auto">
            <Search className="w-3.5 h-3.5 text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search actives or formulas..."
              aria-label="Search products"
              className="w-full sm:w-52 pl-8 pr-3 py-1.5 text-xs rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 max-w-full bg-[#EDF3FA] dark:bg-[#13263E] navy:bg-[#E7EFF8] rounded-lg">
            {(
              [
                ['all', 'All Verticals'],
                ['matched', `For ${assessment.segment}`],
                ['family', 'Kids & Family Safe'],
                ['Nutrition & Fitness', 'Nutrition'],
                ['Pets & Plants', 'Pets & Plants'],
                ['Home & Environment', 'Home Filters'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setFilterMode(id)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  filterMode === id
                    ? 'bg-white dark:bg-[#1C3452] navy:bg-white text-[#0B2239] dark:text-white navy:text-[#091D3E] shadow-xs'
                    : 'bg-transparent text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* SaaS Plan Switcher Strip */}
      {onSelectPlan && (
        <section className="solaia-card rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="text-xs">
            <p className="font-semibold text-sm">
              Membership Plan: <span className="text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]">{subscriptionPlan}</span>
            </p>
            <p className="text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
              Switch plan tier anytime — Family includes 6 member seats; Business unlocks all 10 SME workspaces.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(['Free', 'Plus', 'Pro', 'Family', 'Business', 'Enterprise'] as const).map((tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => onSelectPlan(tier)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium border ${
                  subscriptionPlan === tier
                    ? 'bg-[#0F6B46] border-[#0F6B46] navy:bg-[#0F356B] navy:border-[#0F356B] text-white'
                    : 'border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]'
                }`}
              >
                {tier}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* 3-column Product Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {visibleProducts.map((product) => {
          const isMatched = product.suitableSegments.includes(assessment.segment);
          const safetyCheck = checkProductSafetyForUser(product.actives, product.inciList, healthSafety, allergies);
          return (
            <article
              key={product.id}
              className="solaia-card rounded-2xl overflow-hidden flex flex-col hover:-translate-y-0.5 hover:shadow-md transition-all duration-200"
            >
              <button
                type="button"
                onClick={() => setSelectedProduct(product)}
                className="aspect-[4/3] w-full overflow-hidden bg-[#F4F8FB] dark:bg-[#13263E] navy:bg-[#EDF3FA] text-left"
                aria-label={`Inspect ${product.name} ingredients and details`}
              >
                <ResilientImage
                  src={product.imageUrl}
                  alt={product.name}
                  className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-300"
                />
              </button>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                    <span>
                      {product.brand} · {product.category} · {formatProductSizeLabel(product.size, units)}
                    </span>
                    <span className="font-mono-num flex items-center gap-1 shrink-0">
                      <Star className="w-3 h-3 fill-current text-[#B45309]" aria-hidden="true" />
                      {product.rating} ({product.verifiedReviewsCount})
                    </span>
                  </div>

                  <h2 className="text-base font-semibold leading-snug">{product.name}</h2>

                  <p className="text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                    {product.actives.join(' · ')}
                  </p>
                  {product.suitableFor && product.suitableFor.length > 0 && (
                    <p className="text-[11px] text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                      Gentle for: {product.suitableFor.join(' · ')}
                    </p>
                  )}
                  <p
                    className={`text-xs font-medium ${
                      !safetyCheck.safe
                        ? 'text-[#B91C1C] dark:text-[#FCA5A5]'
                        : 'text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]'
                    }`}
                  >
                    {!safetyCheck.safe
                      ? safetyCheck.flags[0]
                      : isMatched
                        ? `Matched to ${assessment.segment} · INCI Safe`
                        : `${product.tier} · INCI Safe`}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#D5E1F0] flex items-center justify-between gap-3">
                  <div>
                    <p className="text-base font-mono-num font-semibold">${product.price}</p>
                    <p className="text-[11px] font-mono-num text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                      Refill ${product.subscriptionPrice}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedProduct(product)}
                      className="px-3 py-2 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] text-xs font-medium hover:bg-[#EDF3FA] dark:hover:bg-[#172E4A] navy:hover:bg-[#E7EFF8] whitespace-nowrap"
                    >
                      INCI &amp; Proof
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onAddToCart(product.id, false, 45);
                        onOpenCart();
                      }}
                      className="px-3.5 py-2 rounded-lg bg-[#0F6B46] hover:bg-[#0A4F34] navy:bg-[#0F356B] navy:hover:bg-[#09234A] text-white text-xs font-medium whitespace-nowrap flex items-center gap-1.5"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Add</span>
                    </button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {/* Product Detail Drawer / Modal */}
      {selectedProduct && selectedSafety && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A2540]/55 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-label={selectedProduct.name}
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedProduct(null);
          }}
        >
          <div className="solaia-card rounded-2xl max-w-2xl w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                  {selectedProduct.brand} · {selectedProduct.tier} · Batch {selectedProduct.batchCode}
                </p>
                <h2 className="font-display text-2xl font-medium mt-0.5">{selectedProduct.name}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                className="px-3 py-1 rounded-md border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] text-xs font-medium hover:bg-[#EDF3FA] dark:hover:bg-[#172E4A] navy:hover:bg-[#E7EFF8]"
              >
                Close
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <ResilientImage
                src={selectedProduct.imageUrl}
                alt={selectedProduct.name}
                className="aspect-[4/3] w-full rounded-lg object-cover border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0]"
              />
              <div className="space-y-3 text-xs">
                <div className="flex items-start gap-2">
                  <ShieldCheck
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      selectedSafety.safe ? 'text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]' : 'text-[#B91C1C]'
                    }`}
                  />
                  <p className={selectedSafety.safe ? 'text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B] font-medium' : 'text-[#B91C1C] font-medium'}>
                    {selectedSafety.safe
                      ? `Cleared against your Health & Beauty profile (0 known irritant or allergy matches)`
                      : selectedSafety.flags.join(' · ')}
                  </p>
                </div>
                <div>
                  <p className="font-semibold">Usage Instructions</p>
                  <p className="text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mt-0.5">{selectedProduct.usageInstructions}</p>
                </div>
                <div>
                  <p className="font-semibold">Full INCI Transparency</p>
                  <p className="text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mt-0.5">{selectedProduct.inciList.join(', ')}</p>
                </div>
                {selectedProduct.avoidWith.length > 0 && (
                  <p className="text-[#B45309] dark:text-[#FBBF24]">
                    Compatibility Note: Avoid combining with {selectedProduct.avoidWith.join(', ')}.
                  </p>
                )}
              </div>
            </div>

            {/* Verified Purchase Reviews with Profile Proof */}
            <div className="pt-4 border-t border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#D5E1F0] space-y-2.5">
              <p className="text-xs font-semibold">Verified Purchase Reviews ({selectedProduct.verifiedReviewsCount})</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-[#F4F8FB] dark:bg-[#13263E] navy:bg-[#F3F6FA] space-y-1">
                  <p className="font-medium">Priya S. · Women ({assessment.segment})</p>
                  <p className="text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                    &ldquo;Zero stinging around my cheeks during dry November mornings. Ordered my second 45-day refill.&rdquo;
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-[#F4F8FB] dark:bg-[#13263E] navy:bg-[#F3F6FA] space-y-1">
                  <p className="font-medium">Rohan M. · Men (Post-Shave Barrier)</p>
                  <p className="text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                    &ldquo;Passed my 48-hour patch test cleanly and calms jawline irritation without feeling heavy.&rdquo;
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-[#F4F8FB] dark:bg-[#13263E] navy:bg-[#F3F6FA] space-y-1">
                  <p className="font-medium">Sam C. · Parent (Child Age 7)</p>
                  <p className="text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                    &ldquo;Fragrance-free and soothing right after bath time — cleared seasonal winter dry patches quickly.&rdquo;
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#D5E1F0] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <label className="flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={buyAsSub}
                  onChange={(e) => setBuyAsSub(e.target.checked)}
                  className="accent-[#0F6B46] navy:accent-[#0F356B]"
                />
                <span>
                  Auto-Refill every 45 days (${selectedProduct.subscriptionPrice} vs ${selectedProduct.price})
                </span>
              </label>

              <button
                type="button"
                onClick={() => {
                  onAddToCart(selectedProduct.id, buyAsSub, 45);
                  setSelectedProduct(null);
                  onOpenCart();
                }}
                className="px-5 py-2.5 rounded-lg bg-[#0F6B46] hover:bg-[#0A4F34] navy:bg-[#0F356B] navy:hover:bg-[#09234A] text-white text-xs font-medium whitespace-nowrap"
              >
                Add to Care Bag · ${buyAsSub ? selectedProduct.subscriptionPrice : selectedProduct.price}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Subscriptions, Orders & Loyalty/Gift Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-5 solaia-card rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-medium">Active Auto-Refills</h2>
          <div className="space-y-3">
            {subscriptions.map((sub) => (
              <div key={sub.id} className="pb-3 last:pb-0 border-b last:border-b-0 border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#D5E1F0] space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{sub.productName}</span>
                  <span className="font-mono-num">${sub.price}</span>
                </div>
                <div className="flex items-center justify-between text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                  <span>
                    Every {sub.cadenceDays}d · Next {sub.nextDeliveryDate} · {sub.status}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onUpdateSubscriptionStatus(sub.id, sub.status === 'Paused' ? 'Active' : 'Paused')}
                      className="text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B] hover:underline font-medium"
                    >
                      {sub.status === 'Paused' ? 'Resume' : 'Pause'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateSubscriptionStatus(sub.id, 'Skipped')}
                      className="hover:underline"
                    >
                      Skip
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-4 solaia-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Package className="w-4 h-4 text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#0F356B]" />
            <h2 className="text-lg font-medium">Order Tracking</h2>
          </div>
          <div className="space-y-3">
            {orders.map((ord) => (
              <div key={ord.id} className="pb-3 last:pb-0 border-b last:border-b-0 border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#D5E1F0] text-xs space-y-1">
                <div className="flex justify-between font-medium">
                  <span className="font-mono-num">{ord.id}</span>
                  <span className="text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]">{ord.status}</span>
                </div>
                <p className="text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                  {ord.items.map((i) => `${i.quantity}× ${i.productName}`).join(', ')}
                </p>
                <p className="font-mono-num text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                  ${ord.total} · {ord.paymentMethod} · Track {ord.trackingCode}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-3 rounded-2xl bg-[#0A2540] dark:bg-[#0A1626] navy:bg-[#091D3E] border border-[#193D63] navy:border-[#15315E] text-[#F2F7FC] navy:text-white p-6 space-y-4 shadow-sm">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-[#7CC6A5] navy:text-[#93C5FD]" />
            <h2 className="text-lg font-medium text-white">Loyalty &amp; Gifts</h2>
          </div>
          <div className="text-xs space-y-1">
            <p className="font-semibold text-sm text-white">
              {loyalty.tier} Tier · <span className="font-mono-num text-[#7CC6A5] navy:text-[#93C5FD]">{loyaltyPoints} pts</span>
            </p>
            <p className="text-[#B4CFE8] navy:text-[#C8DAF0]">
              ${loyalty.creditValueUsd} redeemable credit · Referral <span className="font-mono-num text-white">{referralCode}</span>
            </p>
          </div>
          <div className="pt-3 border-t border-[#193D63] navy:border-[#1B3A6D] space-y-2">
            <p className="text-xs font-medium text-[#E6F0FA] navy:text-[#E2ECF8] flex items-center gap-1.5">
              <Gift className="w-3.5 h-3.5 text-[#7CC6A5] navy:text-[#93C5FD]" /> Send Digital Gift Card
            </p>
            <div className="flex gap-2">
              <select
                aria-label="Gift card amount"
                value={giftAmount}
                onChange={(e) => setGiftAmount(Number(e.target.value))}
                className="px-2 py-1.5 text-xs rounded border border-[#1F4A75] navy:border-[#1D4077] bg-[#103254] navy:bg-[#0F2A54] text-white font-mono-num"
              >
                <option value={25}>$25</option>
                <option value={50}>$50</option>
                <option value={100}>$100</option>
              </select>
              <input
                type="email"
                value={giftRecipient}
                onChange={(e) => setGiftRecipient(e.target.value)}
                placeholder="Friend email"
                className="flex-1 min-w-0 px-2.5 py-1.5 text-xs rounded border border-[#1F4A75] navy:border-[#1D4077] bg-[#103254] navy:bg-[#0F2A54] text-white placeholder:text-[#9ABCE0] navy:placeholder:text-[#94B3D8]"
              />
            </div>
            <button
              type="button"
              onClick={() => {
                if (!giftRecipient.trim()) return;
                setGiftSentMsg(`$${giftAmount} digital card queued for ${giftRecipient}`);
                setGiftRecipient('');
              }}
              className="w-full py-1.5 rounded-lg bg-[#0F6B46] hover:bg-[#0A4F34] navy:bg-[#19539E] navy:hover:bg-[#144482] text-white text-xs font-medium transition-colors"
            >
              Issue Gift Card
            </button>
            {giftSentMsg && (
              <p className="text-[11px] text-[#7CC6A5] navy:text-[#93C5FD] flex items-center gap-1">
                <Check className="w-3 h-3" /> {giftSentMsg}
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
