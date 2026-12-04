export default function PaymentMethods() {
  return (
    <div className="payments">
      <span className="payments__label">Payment System:</span>

      <ul className="payments__list">
        <li className="payment-badge">
          <svg viewBox="0 0 40 14" width="40" height="14" role="img" aria-label="Visa">
            <text
              x="1"
              y="11.6"
              fontFamily="Arial, Helvetica, sans-serif"
              fontSize="13.5"
              fontWeight="700"
              fontStyle="italic"
              fill="#1a1f71"
            >
              VISA
            </text>
          </svg>
        </li>

        <li className="payment-badge">
          <svg viewBox="0 0 34 20" width="30" height="18" role="img" aria-label="Mastercard">
            <circle cx="13" cy="10" r="8.5" fill="#eb001b" />
            <circle cx="21" cy="10" r="8.5" fill="#f79e1b" fillOpacity="0.88" />
          </svg>
        </li>

        <li className="payment-badge">
          <svg viewBox="0 0 28 18" width="26" height="17" role="img" aria-label="Credit card">
            <rect width="28" height="18" rx="2.5" fill="#2b6cb8" />
            <rect y="4.6" width="28" height="3" fill="#0f3c72" />
            <rect x="3" y="10.4" width="8" height="2.4" rx="1" fill="#fff" opacity="0.9" />
            <rect x="3" y="14" width="5" height="1.8" rx="0.9" fill="#fff" opacity="0.6" />
          </svg>
        </li>

        <li className="payment-badge">
          <svg viewBox="0 0 36 14" width="34" height="13" role="img" aria-label="Skrill">
            <text
              x="0"
              y="11"
              fontFamily="Arial, Helvetica, sans-serif"
              fontSize="11"
              fontWeight="700"
              fontStyle="italic"
              fill="#722282"
            >
              Skrill
            </text>
          </svg>
        </li>

        <li className="payment-badge">
          <svg viewBox="0 0 44 14" width="42" height="13" role="img" aria-label="PayPal">
            <text
              x="0"
              y="11"
              fontFamily="Arial, Helvetica, sans-serif"
              fontSize="11.5"
              fontWeight="700"
              fontStyle="italic"
            >
              <tspan fill="#003087">Pay</tspan>
              <tspan fill="#009cde">Pal</tspan>
            </text>
          </svg>
        </li>
      </ul>
    </div>
  );
}
