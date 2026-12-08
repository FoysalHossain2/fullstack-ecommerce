import { Link } from 'react-router-dom';
import { formatMoney } from '@/lib/format';
import type { CartItem } from '@/context/StoreContext';
import { PAYMENT_METHODS, type PaymentMethodId } from './checkoutData';

export interface OrderSummaryProps {
  cart: CartItem[];
  cartCount: number;
  cartTotal: number;
  shipping: number;
  total: number;
  payment: PaymentMethodId;
  onPaymentChange: (payment: PaymentMethodId) => void;
  agreed: boolean;
  onAgreedChange: (agreed: boolean) => void;
  termsError?: string;
  placing: boolean;
  categoryLabels?: Record<string, string>;
}

/** "Your Order" column: line items, totals, payment choice and the submit CTA. */
export default function OrderSummary({
  cart,
  cartCount,
  cartTotal,
  shipping,
  total,
  payment,
  onPaymentChange,
  agreed,
  onAgreedChange,
  termsError,
  placing,
  categoryLabels,
}: OrderSummaryProps) {
  const activeMethod = PAYMENT_METHODS.find((method) => method.id === payment) ?? PAYMENT_METHODS[0];
  const empty = cart.length === 0;

  return (
    <section className="co-summary" aria-labelledby="co-summary-title">
      <h2 className="co-section-title" id="co-summary-title">
        Your Order
      </h2>

      <div className="co-summary__card">
        {empty ? (
          <div className="co-summary__empty">
            <p className="co-summary__empty-title">Your cart is empty</p>
            <p className="co-summary__empty-text">
              Add a few pieces to the cart and your order will appear here.
            </p>
            <Link className="co-btn co-btn--dark" to="/shop">
              Browse the shop
            </Link>
          </div>
        ) : (
          <ul className="co-items">
            {cart.map((item) => (
              <li key={item.key} className="co-item">
                <img className="co-item__img" src={item.image} alt={item.name} loading="lazy" />
                <div className="co-item__body">
                  <p className="co-item__cat">
                    {categoryLabels?.[item.category ?? ''] ?? item.category ?? 'Roiser'}
                  </p>
                  <p className="co-item__name">{item.name}</p>
                  <p className="co-item__meta">
                    Qty {item.quantity}
                    {[item.color, item.size].filter(Boolean).length > 0 &&
                      ` · ${[item.color, item.size].filter(Boolean).join(' / ')}`}
                  </p>
                </div>
                <p className="co-item__price">{formatMoney(item.price * item.quantity)}</p>
              </li>
            ))}
          </ul>
        )}

        <dl className="co-totals">
          <div className="co-totals__row">
            <dt>Subtotal</dt>
            <dd>{formatMoney(cartTotal)}</dd>
          </div>
          <div className="co-totals__row">
            <dt>Shipping</dt>
            <dd>{shipping === 0 ? 'Free shipping' : `Flat rate: ${formatMoney(shipping)}`}</dd>
          </div>
          <div className="co-totals__row co-totals__row--grand">
            <dt>Total Price:</dt>
            <dd>{formatMoney(total)}</dd>
          </div>
        </dl>

        <fieldset className="co-pay">
          <legend className="visually-hidden">Payment method</legend>
          {PAYMENT_METHODS.map((method) => (
            <label key={method.id} className="co-pay__option">
              <input
                className="co-pay__radio"
                type="radio"
                name="payment"
                value={method.id}
                checked={payment === method.id}
                onChange={() => onPaymentChange(method.id)}
              />
              <span className="co-pay__label">{method.label}</span>
            </label>
          ))}
          <p className="co-pay__desc">{activeMethod.description}</p>
        </fieldset>

        <p className="co-privacy">
          Your personal data will be used to process your order, support your experience throughout
          this website, and for other purposes described in our privacy policy.
        </p>

        <label className="co-terms">
          <input
            className="co-terms__box"
            id="co-terms-box"
            type="checkbox"
            checked={agreed}
            onChange={(event) => onAgreedChange(event.target.checked)}
            aria-invalid={Boolean(termsError)}
            aria-describedby={termsError ? 'co-terms-error' : undefined}
          />
          <span>
            I have read and agree terms and conditions.
            <span className="co-field__req" aria-hidden="true">
              *
            </span>
          </span>
        </label>
        {termsError && (
          <p className="co-field__error" id="co-terms-error" role="alert">
            {termsError}
          </p>
        )}

        <button type="submit" className="co-place" disabled={placing || empty}>
          {placing ? 'Placing your order…' : 'Place Your Order'}
        </button>

        {!empty && (
          <p className="co-summary__note">
            {cartCount} {cartCount === 1 ? 'item' : 'items'} · Secure checkout · 30-day returns
          </p>
        )}
      </div>
    </section>
  );
}
