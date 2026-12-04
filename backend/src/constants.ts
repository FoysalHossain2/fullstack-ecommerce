/** Base path for every versioned API route. */
export const API_PREFIX = "/api/v1";

/** HttpOnly cookie that carries the rotating refresh token. */
export const REFRESH_TOKEN_COOKIE = "refresh_token";

/** The refresh cookie is only sent to the auth endpoints. */
export const REFRESH_TOKEN_COOKIE_PATH = `${API_PREFIX}/auth`;
