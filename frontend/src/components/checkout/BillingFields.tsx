import type { ChangeEvent, ReactNode } from 'react';
import { ChevronDownIcon } from '../icons';
import {
  COUNTRIES,
  STATES,
  type BillingErrors,
  type BillingField,
  type BillingValues,
} from './checkoutData';

export interface BillingFieldsProps {
  values: BillingValues;
  errors: BillingErrors;
  onChange: (field: BillingField, value: string) => void;
}

interface FieldProps {
  field: BillingField;
  label: string;
  required?: boolean;
  error?: string;
  children: ReactNode;
}

/** Label + control + inline error, with the ids wired for screen readers. */
function Field({ field, label, required, error, children }: FieldProps) {
  const id = `checkout-${field}`;

  return (
    <div className="co-field">
      <label className="co-field__label" htmlFor={id}>
        {label}
        {required && (
          <span className="co-field__req" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {error && (
        <p className="co-field__error" id={`${id}-error`} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

/** Billing address form used by the checkout route. */
export default function BillingFields({ values, errors, onChange }: BillingFieldsProps) {
  const inputProps = (field: BillingField) => ({
    id: `checkout-${field}`,
    name: field,
    value: values[field],
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      onChange(field, event.target.value),
    'aria-invalid': Boolean(errors[field]),
    'aria-describedby': errors[field] ? `checkout-${field}-error` : undefined,
    className: `co-input${errors[field] ? ' is-invalid' : ''}`,
  });

  return (
    <div className="co-form">
      <p className="co-form__hint">
        Fields marked <span aria-hidden="true">*</span> are required for delivery.
      </p>

      <Field field="email" label="Email Address" required error={errors.email}>
        <input {...inputProps('email')} type="email" autoComplete="email" placeholder="you@example.com" />
      </Field>

      <div className="co-field-row">
        <Field field="firstName" label="First Name" required error={errors.firstName}>
          <input {...inputProps('firstName')} type="text" autoComplete="given-name" />
        </Field>
        <Field field="lastName" label="Last Name" required error={errors.lastName}>
          <input {...inputProps('lastName')} type="text" autoComplete="family-name" />
        </Field>
      </div>

      <Field field="company" label="Company Name (Optional)">
        <input {...inputProps('company')} type="text" autoComplete="organization" />
      </Field>

      <Field field="country" label="Country / Region" required error={errors.country}>
        <div className="co-select">
          <select {...inputProps('country')} autoComplete="country">
            {COUNTRIES.map((country) => (
              <option key={country.value} value={country.value}>
                {country.label}
              </option>
            ))}
          </select>
          <ChevronDownIcon size={13} className="co-select__chevron" />
        </div>
      </Field>

      <Field field="street" label="Street Address" required error={errors.street}>
        <input
          {...inputProps('street')}
          type="text"
          autoComplete="address-line1"
          placeholder="House number and street name"
        />
      </Field>

      <Field field="apartment" label="Apartment, suite, unit, etc. (optional)">
        <input
          {...inputProps('apartment')}
          type="text"
          autoComplete="address-line2"
          placeholder="Apartment, suite, unit, etc. (optional)"
        />
      </Field>

      <Field field="city" label="Town / City" required error={errors.city}>
        <input {...inputProps('city')} type="text" autoComplete="address-level2" />
      </Field>

      <Field field="state" label="State" required error={errors.state}>
        <div className="co-select">
          <select {...inputProps('state')} autoComplete="address-level1">
            <option value="">Select a state</option>
            {STATES.map((state) => (
              <option key={state} value={state}>
                {state}
              </option>
            ))}
          </select>
          <ChevronDownIcon size={13} className="co-select__chevron" />
        </div>
      </Field>

      <Field field="notes" label="Order Notes">
        <textarea
          {...inputProps('notes')}
          rows={4}
          placeholder="Notes about your order, e.g. special notes for delivery."
        />
      </Field>
    </div>
  );
}
