/** The signed-in user persisted by the auth modal, restored on reload. */
export interface StoredUser {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

export const AUTH_USER_STORAGE_KEY = 'roiser_auth_user';

/** Window event other screens fire to ask the header to open the auth modal. */
export const OPEN_AUTH_EVENT = 'roiser:open-auth';

/** Fired after a successful sign-in so screens can refresh prefilled values. */
export const AUTH_CHANGED_EVENT = 'roiser:auth-changed';

/** Read the cached session user, ignoring malformed payloads. */
export function readStoredUser(): StoredUser | null {
  try {
    const raw = localStorage.getItem(AUTH_USER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredUser>;
    if (!parsed || typeof parsed.email !== 'string' || typeof parsed.name !== 'string') {
      return null;
    }
    return {
      id: typeof parsed.id === 'string' ? parsed.id : parsed.email,
      name: parsed.name,
      email: parsed.email,
      ...(typeof parsed.avatar === 'string' ? { avatar: parsed.avatar } : {}),
    };
  } catch {
    return null;
  }
}
