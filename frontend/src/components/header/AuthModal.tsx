import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CloseIcon, EyeIcon, EyeOffIcon, FacebookIcon, GoogleIcon, PhoneIcon } from '../icons';
import './AuthModal.css';

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

type AuthTab = 'password' | 'phone';
type AuthMode = 'login' | 'register';

/** Dial codes offered on the SMS tab of the sign-in dialog. */
const COUNTRY_CODES = [
  { code: '+880', label: 'bd+880' },
  { code: '+1', label: 'us+1' },
  { code: '+44', label: 'uk+44' },
  { code: '+91', label: 'in+91' },
];

const EMPTY_FORM = { name: '', identifier: '', password: '', phone: '' };

export interface AuthModalProps {
  open: boolean;
  onClose: () => void;
}

export default function AuthModal({ open, onClose }: AuthModalProps) {
  const [tab, setTab] = useState<AuthTab>('password');
  const [mode, setMode] = useState<AuthMode>('login');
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

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // The store's account API (backend: /api/auth) is not wired into the
    // storefront yet, so the dialog only validates the entry for now.
    setNotice(
      tab === 'phone'
        ? 'One-time codes are not available yet. Please try again soon.'
        : `${mode === 'login' ? 'Sign in' : 'Sign up'} is not available yet. Please try again soon.`,
    );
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

              <button type="submit" className="auth__submit">
                {tab === 'phone' ? (
                  <>
                    <PhoneIcon size={17} />
                    <span>Send code via SMS</span>
                  </>
                ) : (
                  <span>{mode === 'login' ? 'LOGIN' : 'SIGN UP'}</span>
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
