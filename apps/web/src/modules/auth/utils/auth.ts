// Cookie management helpers
const getCookie = (name: string): string | null => {
  if (typeof window === 'undefined') return null;
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()?.split(';').shift() || null;
  return null;
};

const setCookie = (name: string, value: string, days: number = 7): void => {
  if (typeof window === 'undefined') return;
  const expires = new Date();
  expires.setDate(expires.getDate() + days);
  document.cookie = `${name}=${value}; expires=${expires.toUTCString()}; path=/; SameSite=Strict${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`;
};

const deleteCookie = (name: string): void => {
  if (typeof window === 'undefined') return;
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
};

// Session-based auth management
export const getAuthToken = (): string | null => {
  // For session-based auth, we don't store tokens in client-side cookies
  // The backend manages HTTP-only session cookies
  return getCookie('auth-token'); // This might be null, which is fine
};

export const setAuth = ({
  token,
  user,
}: {
  token: string;
  refreshToken?: string;
  user: any;
}) => {
  // For session-based auth, we only store user data locally
  // The backend manages session cookies automatically

  // Store user data (7 days) for client-side access
  setCookie('auth_user', JSON.stringify(user), 7);

  // We can optionally store the token for reference, but it's not used for auth
  setCookie('auth-token', token, 7);
};

export const getAuthUser = (): any | null => {
  const userCookie = getCookie('auth_user');
  if (!userCookie) return null;

  try {
    return JSON.parse(userCookie);
  } catch {
    return null;
  }
};

export const clearAuth = (): void => {
  // Clear client-side cookies
  deleteCookie('auth-token');
  deleteCookie('auth_user');
  // Backend session cookies are cleared by the logout endpoint
};

export const isAuthenticated = (): boolean => {
  // For session-based auth, we check if user data exists
  // The actual authentication is verified by the backend session cookies
  return !!getAuthUser();
};
