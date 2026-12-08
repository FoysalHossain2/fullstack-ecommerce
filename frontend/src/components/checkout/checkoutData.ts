/** Option lists, validation and totals maths shared by the checkout components. */

export type PaymentMethodId = 'bank' | 'check' | 'cod' | 'paypal';

export interface PaymentMethod {
  id: PaymentMethodId;
  label: string;
  /** Shown under the radio group for whichever method is selected. */
  description: string;
}

export const PAYMENT_METHODS: PaymentMethod[] = [
  {
    id: 'bank',
    label: 'Direct Bank Transfer',
    description:
      'Make your payment directly into our bank account. Please use your Order ID as the payment reference. Your order will not be shipped until the funds have cleared in our account.',
  },
  {
    id: 'check',
    label: 'Check Payments',
    description:
      'Please send a check to Store Name, Store Street, Store Town, Store State / County, Store Postcode.',
  },
  {
    id: 'cod',
    label: 'Cash On Delivery',
    description: 'Pay with cash when your order is handed over at your door.',
  },
  {
    id: 'paypal',
    label: 'Paypal',
    description:
      'Pay via PayPal; you can pay with your credit card if you do not have a PayPal account.',
  },
];

export interface CountryOption {
  value: string;
  label: string;
}

export const COUNTRIES: CountryOption[] = [
  { value: 'US', label: 'United States (US)' },
  { value: 'CA', label: 'Canada' },
  { value: 'GB', label: 'United Kingdom (UK)' },
  { value: 'AU', label: 'Australia' },
  { value: 'BD', label: 'Bangladesh' },
];

export const STATES = [
  'California',
  'New York',
  'Texas',
  'Florida',
  'Illinois',
  'Washington',
  'Massachusetts',
  'Nevada',
  'Oregon',
  'Arizona',
  'Colorado',
  'Georgia',
];

/** Mirrors the cart drawer's free-shipping progress bar. */
export const FREE_SHIPPING_THRESHOLD = 150;
export const FLAT_SHIPPING_RATE = 50;

export interface BillingValues {
  email: string;
  firstName: string;
  lastName: string;
  company: string;
  country: string;
  street: string;
  apartment: string;
  city: string;
  state: string;
  notes: string;
}

export type BillingField = keyof BillingValues;
export type BillingErrors = Partial<Record<BillingField | 'terms', string>>;

export const EMPTY_BILLING: BillingValues = {
  email: '',
  firstName: '',
  lastName: '',
  company: '',
  country: 'US',
  street: '',
  apartment: '',
  city: '',
  state: '',
  notes: '',
};

/** Top-to-bottom order used when focusing the first invalid control. */
export const FIELD_ORDER: BillingField[] = [
  'email',
  'firstName',
  'lastName',
  'company',
  'country',
  'street',
  'apartment',
  'city',
  'state',
  'notes',
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateBilling(values: BillingValues, agreed: boolean): BillingErrors {
  const errors: BillingErrors = {};

  if (!values.email.trim()) errors.email = 'Email address is required.';
  else if (!EMAIL_PATTERN.test(values.email.trim())) errors.email = 'Enter a valid email address.';

  if (!values.firstName.trim()) errors.firstName = 'First name is required.';
  if (!values.lastName.trim()) errors.lastName = 'Last name is required.';
  if (!values.street.trim()) errors.street = 'Street address is required.';
  if (!values.city.trim()) errors.city = 'Town / City is required.';
  if (!values.state) errors.state = 'State is required.';
  if (!agreed) errors.terms = 'Please accept the terms and conditions to continue.';

  return errors;
}
