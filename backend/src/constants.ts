/** Base path for every versioned API route. */
export const API_PREFIX = "/api/v1";

/**
 * Where product photography is served from. Seeded products store image
 * references as paths under this route; the DTO layer turns them into absolute
 * URLs so the frontend (different origin in production) can load them.
 */
export const STATIC_ROUTE = "/static";
export const PRODUCT_IMAGE_ROUTE = `${STATIC_ROUTE}/products`;

/** HttpOnly cookie that carries the short-lived access token. */
export const ACCESS_TOKEN_COOKIE = "accessToken";

/** HttpOnly cookie that carries the rotating refresh token. */
export const REFRESH_TOKEN_COOKIE = "refresh_token";

/** The refresh cookie is only sent to the auth endpoints. */
export const REFRESH_TOKEN_COOKIE_PATH = `${API_PREFIX}/auth`;
