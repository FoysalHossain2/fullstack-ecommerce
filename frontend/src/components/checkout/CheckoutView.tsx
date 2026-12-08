import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import PageHeading from '../common/PageHeading';
import BillingFields from './BillingFields';
import OrderSummary from './OrderSummary';
import {
  EMPTY_BILLING,
  FIELD_ORDER,
  FREE_SHIPPING_THRESHOLD,
  FLAT_SHIPPING_RATE,
  PAYMENT_METHODS,
  validateBilling,
  type BillingErrors,
  type BillingField,
  type BillingValues,
  type PaymentMethodId,
} from './checkoutData';
import { CheckIcon, UserIcon } from '../icons';
import { useStore } from '@/context/StoreContext';
import { useShopContent } from '@/hooks/useShopContent';
import { formatMoney } from '@/lib/format';
import { OPEN_AUTH_EVENT, AUTH_CHANGED_EVENT, readStoredUser } from '@/lib/storedUser';
import './CheckoutView.css';

interface PlacedOrder {
  id: string;
  email: string;
  firstName: string;
  payment: string;
  itemCount: number;
  total: number;
}

/** Controls focused when their field fails validation. */
const FOCUS_TARGETS: Record<string, string> = {
  email: 'checkout-email',
  firstName: 'checkout-firstName',
  lastName: 'checkout-lastName',
  street: 'checkout-street',
  city: 'checkout-city',
  state: 'checkout-state',
  terms: 'co-terms-box',
};

/** Seed the billing form from the signed-in session, when there is one. */
function initialBilling(): BillingValues {
  const user = readStoredUser();
  if (!user) return { ...EMPTY_BILLING };

  const [first = '', ...rest] = user.name.trim().split(/\s+/);
  return {
    ...EMPTY_BILLING,
    email: user.email,
    firstName: first,
    lastName: rest.join(' '),
  };
}

export default function CheckoutView() {
  const { cart, cartCount, cartTotal, clearCart } = useStore();
  const { data: shopData } = useShopContent();

  const [values, setValues] = useState<BillingValues>(initialBilling);
  const [errors, setErrors] = useState<BillingErrors>({});
  const [payment, setPayment] = useState<PaymentMethodId>('bank');
  const [agreed, setAgreed] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [placed, setPlaced] = useState<PlacedOrder | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );

  // Signing in from the notice bar fills the blanks without losing typed input.
  useEffect(() => {
    const syncSignedInUser = () => {
      const user = readStoredUser();
      if (!user) return;
      const [first = '', ...rest] = user.name.trim().split(/\s+/);
      setValues((current) => ({
        ...current,
        email: current.email || user.email,
        firstName: current.firstName || first,
        lastName: current.lastName || rest.join(' '),
      }));
    };

    window.addEventListener(AUTH_CHANGED_EVENT, syncSignedInUser);
    return () => window.removeEventListener(AUTH_CHANGED_EVENT, syncSignedInUser);
  }, []);

  const shipping =
    cart.length === 0 || cartTotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_RATE;
  const total = cartTotal + shipping;

  const updateField = (field: BillingField, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      const next: BillingErrors = { ...current };
      delete next[field];
      return next;
    });
  };

  const focusFirstError = (next: BillingErrors) => {
    const key = [...FIELD_ORDER, 'terms' as const].find((field) => next[field]);
    if (!key) return;
    const element = document.getElementById(FOCUS_TARGETS[key] ?? `checkout-${key}`);
    element?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    element?.focus({ preventScroll: true });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (placing || cart.length === 0) return;

    const next = validateBilling(values, agreed);
    setErrors(next);
    if (Object.keys(next).length > 0) {
      focusFirstError(next);
      return;
    }

    // Simulated order capture: no payment provider is wired up yet.
    setPlacing(true);
    timerRef.current = window.setTimeout(() => {
      setPlaced({
        id: `RO-${Math.floor(100000 + Math.random() * 900000)}`,
        email: values.email.trim(),
        firstName: values.firstName.trim(),
        payment: PAYMENT_METHODS.find((method) => method.id === payment)?.label ?? 'Bank Transfer',
        itemCount: cartCount,
        total,
      });
      clearCart();
      setPlacing(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 750);
  };

  return (
    <>
      <PageHeading
        title="Checkout"
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Checkout' }]}
      />

      <section className="checkout">
        <div className="container checkout__inner">
          {placed ? (
            <div className="co-done" role="status">
              <span className="co-done__badge" aria-hidden="true">
                <CheckIcon size={22} />
              </span>
              <h2 className="co-done__title">Thank you, {placed.firstName}!</h2>
              <p className="co-done__lede">
                Your order <strong>{placed.id}</strong> is confirmed. A summary is on its way to{' '}
                <strong>{placed.email}</strong>.
              </p>

              <dl className="co-done__meta">
                <div>
                  <dt>Payment method</dt>
                  <dd>{placed.payment}</dd>
                </div>
                <div>
                  <dt>Items</dt>
                  <dd>{placed.itemCount}</dd>
                </div>
                <div>
                  <dt>Total paid</dt>
                  <dd>{formatMoney(placed.total)}</dd>
                </div>
              </dl>

              <div className="co-done__actions">
                <Link className="co-btn co-btn--dark" to="/shop">
                  Continue shopping
                </Link>
                <Link className="co-btn co-btn--ghost" to="/wishlist">
                  View wishlist
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="checkout__notice">
                <UserIcon size={16} className="checkout__notice-icon" />
                <p>
                  Returning customers?{' '}
                  <button
                    type="button"
                    className="checkout__notice-link"
                    onClick={() => window.dispatchEvent(new Event(OPEN_AUTH_EVENT))}
                  >
                    Click here
                  </button>{' '}
                  to login
                </p>
              </div>

              <form className="checkout__grid" onSubmit={handleSubmit} noValidate>
                <div className="checkout__col">
                  <h2 className="co-section-title">Billing Details</h2>
                  <BillingFields values={values} errors={errors} onChange={updateField} />
                </div>

                <OrderSummary
                  cart={cart}
                  cartCount={cartCount}
                  cartTotal={cartTotal}
                  shipping={shipping}
                  total={total}
                  payment={payment}
                  onPaymentChange={setPayment}
                  agreed={agreed}
                  onAgreedChange={(checked) => {
                    setAgreed(checked);
                    setErrors((current) => {
                      const next: BillingErrors = { ...current };
                      delete next.terms;
                      return next;
                    });
                  }}
                  termsError={errors.terms}
                  placing={placing}
                  categoryLabels={shopData?.categoryLabels}
                />
              </form>
            </>
          )}
        </div>
      </section>
    </>
  );
}
