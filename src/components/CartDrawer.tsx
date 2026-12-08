import { useEffect, useState } from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X, CheckCircle2 } from 'lucide-react';
import type { CartItem, OrderRecord, ProductItem } from '../types';
import { ResilientImage } from './ResilientImage';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  cart: CartItem[];
  products: ProductItem[];
  loyaltyPoints: number;
  onUpdateQty: (productId: string, delta: number) => void;
  onToggleSubscription: (productId: string) => void;
  onRemoveItem: (productId: string) => void;
  onCompleteOrder: (
    paymentMethod: OrderRecord['paymentMethod'],
    couponCode: string,
    redeemPoints: boolean,
    codAddress?: string
  ) => void;
}

export function CartDrawer({
  open,
  onClose,
  cart,
  products,
  loyaltyPoints,
  onUpdateQty,
  onToggleSubscription,
  onRemoveItem,
  onCompleteOrder,
}: CartDrawerProps) {
  const [paymentMethod, setPaymentMethod] = useState<OrderRecord['paymentMethod']>('Card');
  const [couponCode, setCouponCode] = useState('');
  const [redeemPoints, setRedeemPoints] = useState(false);
  const [codAddress, setCodAddress] = useState('742 Valencia St, San Francisco, CA 94110');
  const [orderPlacedBanner, setOrderPlacedBanner] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const lineItems = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return null;
      const unitPrice = item.isSubscription ? product.subscriptionPrice : product.price;
      return { ...item, product, unitPrice, lineTotal: unitPrice * item.quantity };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const subtotal = lineItems.reduce((sum, item) => sum + item.lineTotal, 0);
  const couponDiscount = couponCode.trim().toUpperCase() === 'CALM20' ? Math.round(subtotal * 0.15) : 0;
  const maxPointsCredit = Math.floor(loyaltyPoints / 100) * 5;
  const pointsDiscount = redeemPoints ? Math.min(maxPointsCredit, Math.max(0, subtotal - couponDiscount)) : 0;
  const shipping = subtotal >= 50 || subtotal === 0 ? 0 : 6;
  const total = Math.max(0, subtotal - couponDiscount - pointsDiscount + shipping);

  const handleCheckout = () => {
    if (lineItems.length === 0) return;
    onCompleteOrder(paymentMethod, couponCode, redeemPoints, paymentMethod === 'Cash on Delivery' ? codAddress : undefined);
    setOrderPlacedBanner(true);
    setTimeout(() => {
      setOrderPlacedBanner(false);
      onClose();
    }, 1400);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag and Checkout"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md bg-white dark:bg-[#0B1728] navy:bg-white text-[#0D1B2E] dark:text-[#F2F7FC] navy:text-[#091D3E] h-full flex flex-col border-l border-[#D5E2EE] dark:border-[#172E4A] navy:border-[#B7C9E0] shadow-xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#D5E2EE] dark:border-[#244266] navy:border-[#B7C9E0]">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-4 h-4 text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B]" aria-hidden="true" />
            <h2 className="text-lg font-medium tracking-tight">Care Bag ({lineItems.reduce((a, b) => a + b.quantity, 0)})</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Care Bag"
            className="p-2 rounded-lg text-[#3D5E80] hover:text-[#0B2239] dark:text-[#9FB8D3] dark:hover:text-white navy:text-[#1E3A5F] navy:hover:text-[#091D3E] hover:bg-[#EDF3FA] dark:hover:bg-[#172E4A] navy:hover:bg-[#E7EFF8] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {orderPlacedBanner && (
            <div className="p-4 rounded-lg border border-[#16A34A]/30 bg-[#16A34A]/10 text-[#15803D] dark:text-[#86EFAC] navy:border-[#0F356B]/30 navy:bg-[#E7EFF8] navy:text-[#0F356B] flex items-center gap-2.5 text-sm">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Order confirmed — tracking &amp; refill cadence updated.</span>
            </div>
          )}

          {lineItems.length === 0 ? (
            <div className="py-16 text-center space-y-2">
              <p className="text-sm font-medium text-[#0B2239] dark:text-[#F4F8FB] navy:text-[#091D3E]">Your care bag is empty</p>
              <p className="text-xs text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                Add matched formulas or critical refills from the Personalized Storefront.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {lineItems.map(({ product, quantity, isSubscription, cadenceDays, unitPrice, lineTotal }) => (
                <div key={product.id} className="flex gap-3.5 pb-4 border-b border-[#EDF3FA] dark:border-[#1C3452] navy:border-[#D5E1F0]">
                  <ResilientImage
                    src={product.imageUrl}
                    alt={product.name}
                    className="w-16 h-16 rounded-lg object-cover shrink-0 border border-[#D5E2EE] dark:border-[#244266] navy:border-[#B7C9E0]"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-medium truncate">{product.name}</p>
                        <p className="text-xs text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                          {product.size} · {isSubscription ? `Auto-Refill every ${cadenceDays}d` : 'One-time purchase'}
                        </p>
                      </div>
                      <span className="text-sm font-mono-num font-medium">${lineTotal}</span>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <div className="flex items-center border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] rounded-md">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(product.id, -1)}
                          aria-label={`Decrease quantity for ${product.name}`}
                          className="p-1.5 hover:bg-[#EDF3FA] dark:hover:bg-[#172E4A] navy:hover:bg-[#E7EFF8]"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2.5 text-xs font-mono-num">{quantity}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(product.id, 1)}
                          aria-label={`Increase quantity for ${product.name}`}
                          className="p-1.5 hover:bg-[#EDF3FA] dark:hover:bg-[#172E4A] navy:hover:bg-[#E7EFF8]"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => onToggleSubscription(product.id)}
                          className="text-xs font-medium text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B] hover:underline whitespace-nowrap"
                        >
                          {isSubscription ? 'Switch to 1-Time' : `Subscribe ($${product.subscriptionPrice})`}
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(product.id)}
                          aria-label={`Remove ${product.name} from bag`}
                          className="text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F] hover:text-[#B91C1C]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {lineItems.length > 0 && (
            <div className="space-y-4 pt-2">
              <div>
                <label htmlFor="coupon-input" className="block text-xs font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1.5">
                  Promo or Referral Code (try CALM20)
                </label>
                <input
                  id="coupon-input"
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder="Enter code"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E] focus:outline-none focus:ring-2 focus:ring-[#0F6B46] navy:focus:ring-[#0F356B]"
                />
              </div>

              {maxPointsCredit > 0 && (
                <label className="flex items-center justify-between gap-3 p-3 rounded-lg border border-[#D5E2EE] dark:border-[#244266] navy:border-[#B7C9E0] cursor-pointer">
                  <div>
                    <p className="text-xs font-medium">Redeem Loyalty Credit</p>
                    <p className="text-xs text-[#52708F] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                      Use {loyaltyPoints} pts for ${maxPointsCredit} off
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={redeemPoints}
                    onChange={(e) => setRedeemPoints(e.target.checked)}
                    className="w-4 h-4 accent-[#0F6B46] navy:accent-[#0F356B]"
                  />
                </label>
              )}

              <div>
                <p className="text-xs font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-2">Payment Method</p>
                <div className="grid grid-cols-2 gap-2">
                  {(['Card', 'UPI', 'Wallet', 'Cash on Delivery'] as const).map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      className={`px-3 py-2 text-xs font-medium rounded-lg border text-left transition-colors ${
                        paymentMethod === method
                          ? 'border-[#0F6B46] bg-[#0F6B46]/8 text-[#0F6B46] dark:border-[#7CC6A5] dark:text-[#7CC6A5] navy:border-[#0F356B] navy:bg-[#E7EFF8] navy:text-[#0F356B]'
                          : 'border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] text-[#1E3B58] dark:text-[#B4CFE8] navy:text-[#1E3A5F]'
                      }`}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>

              {paymentMethod === 'Cash on Delivery' && (
                <div>
                  <label htmlFor="cod-address" className="block text-xs font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1">
                    Delivery Verification Address
                  </label>
                  <input
                    id="cod-address"
                    type="text"
                    value={codAddress}
                    onChange={(e) => setCodAddress(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white navy:text-[#091D3E]"
                  />
                </div>
              )}
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-[#D5E2EE] dark:border-[#244266] navy:border-[#B7C9E0] bg-[#F4F8FB] dark:bg-[#0A1626] navy:bg-[#F3F6FA] space-y-3">
          <div className="space-y-1 text-xs">
            <div className="flex justify-between text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
              <span>Subtotal</span>
              <span className="font-mono-num">${subtotal}</span>
            </div>
            {couponDiscount > 0 && (
              <div className="flex justify-between text-[#15803D] dark:text-[#86EFAC] navy:text-[#0F356B]">
                <span>Code CALM20 (15%)</span>
                <span className="font-mono-num">-${couponDiscount}</span>
              </div>
            )}
            {pointsDiscount > 0 && (
              <div className="flex justify-between text-[#15803D] dark:text-[#86EFAC] navy:text-[#0F356B]">
                <span>Loyalty Credit</span>
                <span className="font-mono-num">-${pointsDiscount}</span>
              </div>
            )}
            <div className="flex justify-between text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
              <span>Shipping (Free over $50)</span>
              <span className="font-mono-num">{shipping === 0 ? 'Free' : `$${shipping}`}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[#D5E2EE] dark:border-[#244266] navy:border-[#B7C9E0] text-sm font-semibold">
              <span>Total</span>
              <span className="font-mono-num">${total}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCheckout}
            disabled={lineItems.length === 0}
            className="w-full py-2.5 px-4 rounded-lg bg-[#0F6B46] hover:bg-[#0A4F34] navy:bg-[#0F356B] navy:hover:bg-[#09234A] disabled:opacity-40 text-white text-sm font-medium transition-colors"
          >
            Place Order · ${total}
          </button>
        </div>
      </div>
    </div>
  );
}
