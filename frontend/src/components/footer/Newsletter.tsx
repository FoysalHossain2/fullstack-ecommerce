import { useState } from 'react';
import { useForm } from 'react-hook-form';

interface NewsletterForm {
  email: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Newsletter() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<NewsletterForm>({ mode: 'onSubmit', defaultValues: { email: '' } });
  const [submitted, setSubmitted] = useState(false);

  const onSubmit = () => {
    // Placeholder for the newsletter endpoint — swap for the real request later.
    setSubmitted(true);
    reset({ email: '' });
  };

  const { onChange, ...emailField } = register('email', {
    required: 'Please enter a valid email address.',
    pattern: { value: EMAIL_PATTERN, message: 'Please enter a valid email address.' },
  });

  return (
    <>
      <p className="newsletter__lead">
        Subscribe to the mailing list to receive updates on the new arrivals and other discounts
      </p>

      <form className="newsletter__form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <label className="visually-hidden" htmlFor="newsletter-email">
          Email address
        </label>
        <input
          id="newsletter-email"
          className="newsletter__input"
          type="email"
          placeholder="Email address"
          aria-invalid={errors.email ? 'true' : 'false'}
          {...emailField}
          onChange={(event) => {
            setSubmitted(false);
            void onChange(event);
          }}
        />
        <button className="newsletter__button" type="submit">
          Subscribe
        </button>
      </form>

      <p className="newsletter__note">I would like to receive news and special offer</p>
      {submitted && (
        <p className="newsletter__note newsletter__note--success" role="status">
          Thanks for subscribing! Please check your inbox.
        </p>
      )}
      {errors.email && (
        <p className="newsletter__note newsletter__note--error" role="alert">
          {errors.email.message}
        </p>
      )}
    </>
  );
}
