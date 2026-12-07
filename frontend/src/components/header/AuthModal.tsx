import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CloseIcon, EyeIcon, EyeOffIcon, FacebookIcon, GoogleIcon, PhoneIcon } from '../icons';
import './AuthModal.css';

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

type AuthTab = 'password' | 'phone';
type AuthMode = 'login' | 'register';
type AuthStep = 'credentials' | 'verify';

/** Dial codes offered on the SMS tab of the sign-in dialog. */
const COUNTRY_CODES = [
  { code: '+880', label: 'bd+880' },
  { code: '+1', label: 'us+1' },
  { code: '+44', label: 'uk+44' },
  { code: '+91', label: 'in+91' },
];

const EMPTY_FORM = { name: '', identifier: '', password: '', phone: '', code: '' };

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  roles?: string[];
  avatar?: string;
}

export interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onAuthSuccess?: (user: AuthUser) => void;
}

  export default function AuthModal({ open, onClose, onAuthSuccess }: AuthModalProps) {
    const [tab, setTab] = useState<AuthTab>('password');
    const [mode, setMode] = useState<AuthMode>('login');
    const [step, setStep] = useState<AuthStep>('credentials');
    const [verifyEmail, setVerifyEmail] = useState('');
    const [countdown, setCountdown] = useState(0);
    const [submitting, setSubmitting] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [dialCode, setDialCode] = useState(COUNTRY_CODES[0].code);
    const [form, setForm] = useState(EMPTY_FORM);
    const [notice, setNotice] = useState<string | null>(null);
    const firstFieldRef = useRef<HTMLInputElement>(null);

    // Every open starts from a clean form so a dismissed dialog never leaks entries.
    useEffect(() => {
      if (!open) return;
      setMode('login');
      setTab('password');
      setStep('credentials');
      setVerifyEmail('');
      setCountdown(0);
      setSubmitting(false);
      setShowPassword(false);
      setNotice(null);
      setForm(EMPTY_FORM);
    }, [open]);

    // Lock background scroll, close on Escape and focus the first field while open.
    useEffect(() => {
      if (!open) return undefined;
      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      const handleKey = (event: KeyboardEvent) => {
        if (event.key === 'Escape') onClose();
      };
      window.addEventListener('keydown', handleKey);
      const focusTimer = window.setTimeout(() => firstFieldRef.current?.focus(), 120);
      return () => {
        document.body.style.overflow = previousOverflow;
        window.removeEventListener('keydown', handleKey);
        window.clearTimeout(focusTimer);
      };
    }, [open, onClose]);

    // 30-second countdown timer while on the email verification step
    useEffect(() => {
      if (!open || step !== 'verify' || countdown <= 0) return undefined;
      const timer = window.setInterval(() => {
        setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
      return () => window.clearInterval(timer);
    }, [open, step, countdown]);

    const updateField = (key: keyof typeof form) => (event: ChangeEvent<HTMLInputElement>) => {
      setForm((current) => ({ ...current, [key]: event.target.value }));
      setNotice(null);
    };

    const switchMode = (next: AuthMode) => {
      setMode(next);
      setShowPassword(false);
      setNotice(null);
    };

    const switchTab = (next: AuthTab) => {
      setTab(next);
      setShowPassword(false);
      setNotice(null);
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (tab === 'phone') {
        setNotice('One-time SMS codes are not available yet. Please use email and password.');
        return;
      }

      setSubmitting(true);
      setNotice(null);

      try {
        if (step === 'verify') {
          const res = await fetch('/api/v1/auth/verify-email', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ email: verifyEmail, code: form.code.trim() }),
          });
          const json = await res.json().catch(() => ({}));
          if (!res.ok) {
            setNotice(json?.error?.message ?? 'Invalid or expired verification code.');
            return;
          }
          if (json?.data?.user) {
            localStorage.setItem('roiser_auth_user', JSON.stringify(json.data.user));
            onAuthSuccess?.(json.data.user as AuthUser);
          }
          onClose();
          return;
        }

        const identifier = form.identifier.trim();
        const isEmail = identifier.includes('@');
        const endpoint = mode === 'register' ? '/api/v1/auth/register' : '/api/v1/auth/login';
        const payload =
          mode === 'register'
            ? { name: form.name.trim(), email: identifier, password: form.password }
            : isEmail
              ? { email: identifier, password: form.password }
              : { username: identifier, password: form.password };

        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(payload),
        });
        const json = await res.json().catch(() => ({}));

        if (!res.ok) {
          setNotice(json?.error?.message ?? 'Authentication failed. Please check your details.');
          return;
        }

        if (json?.data?.requiresVerification) {
          setVerifyEmail(json.data.email ?? identifier);
          setCountdown(
            typeof json.data.expiresInSeconds === 'number' ? json.data.expiresInSeconds : 30,
          );
          setForm((current) => ({ ...current, code: '' }));
          setStep('verify');
          setNotice(null);
          return;
        }

        if (json?.data?.user) {
          localStorage.setItem('roiser_auth_user', JSON.stringify(json.data.user));
          onAuthSuccess?.(json.data.user as AuthUser);
        }
        onClose();
      } catch {
        setNotice('Network error. Please make sure the server is running.');
      } finally {
        setSubmitting(false);
      }
    };

    const handleResendCode = async () => {
      if (!verifyEmail || submitting) return;
      setSubmitting(true);
      setNotice(null);
      try {
        const res = await fetch('/api/v1/auth/resend-verification', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: verifyEmail }),
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
          setNotice(json?.error?.message ?? 'Could not resend verification code.');
          return;
        }
        setCountdown(
          typeof json?.data?.expiresInSeconds === 'number' ? json.data.expiresInSeconds : 30,
        );
        setForm((current) => ({ ...current, code: '' }));
        setNotice('A new 6-digit verification code has been sent to your email.');
      } catch {
        setNotice('Network error while resending code.');
      } finally {
        setSubmitting(false);
      }
    };

    return (
      <AnimatePresence>
        {open && (
          <div className="auth">
            <motion.div
              className="auth__backdrop"
              onClick={onClose}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="auth-title"
              className="auth__panel"
              initial={{ opacity: 0, y: 18, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.3, ease: EASE }}
            >
              <button type="button" className="auth__close" onClick={onClose} aria-label="Close sign in">
                <CloseIcon size={20} />
              </button>

              <h2 id="auth-title" className="visually-hidden">
                {mode === 'login' ? 'Sign in to your account' : 'Create your account'}
              </h2>

              <div className="auth__tabs" role="tablist" aria-label="Sign in method">
                <button
                  type="button"
                  role="tab"
                  id="auth-tab-password"
                  aria-selected={tab === 'password'}
                  aria-controls="auth-panel"
                  className={`auth__tab${tab === 'password' ? ' is-active' : ''}`}
                  onClick={() => switchTab('password')}
                >
                  Password
                </button>
                <span className="auth__tabs-divider" aria-hidden="true" />
                <button
                  type="button"
                  role="tab"
                  id="auth-tab-phone"
                  aria-selected={tab === 'phone'}
                  aria-controls="auth-panel"
                  className={`auth__tab${tab === 'phone' ? ' is-active' : ''}`}
                  onClick={() => switchTab('phone')}
                >
                  Phone Number
                </button>
              </div>

              {step === 'verify' ? (
                <form id="auth-panel" className="auth__form" onSubmit={handleSubmit} noValidate>
                  <p className="auth__socials-title" style={{ textAlign: 'left', marginBottom: 4 }}>
                    Step 2 of 2 — Verify Email
                  </p>
                  <p
                    className="auth__switch"
                    style={{
                      textAlign: 'left',
                      marginTop: 4,
                      color: countdown > 0 ? '#52525b' : '#dc2626',
                      fontWeight: 500,
                    }}
                  >
                    {countdown > 0
                      ? `Code expires in 00:${String(countdown).padStart(2, '0')}`
                      : 'Code expired. Please request a new code.'}
                  </p>

                  <input
                    ref={firstFieldRef}
                    className="auth__input"
                    type="text"
                    name="code"
                    inputMode="numeric"
                    maxLength={6}
                    autoComplete="one-time-code"
                    placeholder="Enter 6-digit verification code"
                    aria-label="Verification code"
                    value={form.code}
                    onChange={updateField('code')}
                  />

                  <button
                    type="submit"
                    className="auth__submit"
                    disabled={submitting || countdown === 0}
                  >
                    <span>{submitting ? 'VERIFYING...' : 'VERIFY & CONTINUE'}</span>
                  </button>

                  {notice && (
                    <p className="auth__notice" role="status">
                      {notice}
                    </p>
                  )}

                  <p className="auth__switch">
                    <button
                      type="button"
                      className="auth__switch-link"
                      onClick={handleResendCode}
                      disabled={submitting || countdown > 0}
                    >
                      {countdown > 0 ? `Resend code (${countdown}s)` : 'Resend code'}
                    </button>
                    {' · '}
                    <button
                      type="button"
                      className="auth__switch-link"
                      onClick={() => {
                        setStep('credentials');
                        setNotice(null);
                      }}
                    >
                      Back
                    </button>
                  </p>
                </form>
              ) : (
                <form
                  id="auth-panel"
                  className="auth__form"
                  role="tabpanel"
                  aria-labelledby={`auth-tab-${tab}`}
                  onSubmit={handleSubmit}
                  noValidate
                >
                  {mode === 'register' && (
                    <input
                      ref={firstFieldRef}
                      className="auth__input"
                      type="text"
                      name="name"
                      autoComplete="name"
                      placeholder="Please enter your full name"
                      aria-label="Full name"
                      value={form.name}
                      onChange={updateField('name')}
                    />
                  )}

                  {tab === 'password' ? (
                    <>
                      <input
                        ref={mode === 'register' ? undefined : firstFieldRef}
                        className="auth__input"
                        type="text"
                        name="identifier"
                        autoComplete="username"
                        placeholder="Please enter your Phone or Email"
                        aria-label="Phone or email"
                        value={form.identifier}
                        onChange={updateField('identifier')}
                      />

                      <div className="auth__field">
                        <input
                          className="auth__input auth__input--password"
                          type={showPassword ? 'text' : 'password'}
                          name="password"
                          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                          placeholder="Please enter your password"
                          aria-label="Password"
                          value={form.password}
                          onChange={updateField('password')}
                        />
                        <button
                          type="button"
                          className="auth__reveal"
                          onClick={() => setShowPassword((value) => !value)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          aria-pressed={showPassword}
                        >
                          {showPassword ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
                        </button>
                      </div>

                      {mode === 'login' && (
                        <a className="auth__forgot" href="#forgot-password" onClick={(event) => event.preventDefault()}>
                          Forgot password?
                        </a>
                      )}
                    </>
                  ) : (
                    <div className="auth__phone-row">
                      <label className="auth__dial">
                        <span className="visually-hidden">Country code</span>
                        <select
                          className="auth__dial-select"
                          value={dialCode}
                          onChange={(event) => setDialCode(event.target.value)}
                        >
                          {COUNTRY_CODES.map((country) => (
                            <option key={country.code} value={country.code}>
                              {country.label}
                            </option>
                          ))}
                        </select>
                      </label>

                      <input
                        className="auth__input"
                        type="tel"
                        name="phone"
                        inputMode="tel"
                        autoComplete="tel"
                        placeholder="Please enter your phone number"
                        aria-label="Phone number"
                        value={form.phone}
                        onChange={updateField('phone')}
                      />
                    </div>
                  )}

                  <button type="submit" className="auth__submit" disabled={submitting}>
                    {tab === 'phone' ? (
                      <>
                        <PhoneIcon size={17} />
                        <span>Send code via SMS</span>
                      </>
                    ) : (
                      <span>
                        {submitting
                          ? 'PLEASE WAIT...'
                          : mode === 'login'
                            ? 'LOGIN'
                            : 'SIGN UP'}
                      </span>
                    )}
                  </button>

                  {notice && (
                    <p className="auth__notice" role="status">
                      {notice}
                    </p>
                  )}

                  <p className="auth__switch">
                    {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
                    <button
                      type="button"
                      className="auth__switch-link"
                      onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}
                    >
                      {mode === 'login' ? 'Sign up' : 'Log in'}
                    </button>
                  </p>
                </form>
              )}

              <div className="auth__socials">
                <p className="auth__socials-title">
                  Or, {mode === 'login' ? 'login' : 'sign up'} with
                </p>
                <div className="auth__socials-row">
                  <button type="button" className="auth__social">
                    <GoogleIcon size={18} />
                    <span>Google</span>
                  </button>
                  <button type="button" className="auth__social">
                    <FacebookIcon size={18} />
                    <span>Facebook</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    );
  }
