import { apiUrl } from './nativeBridge';

export function isRunningInIframe(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.top !== window.self;
  } catch {
    return true;
  }
}

export function isAistudioPreviewHost(): boolean {
  if (typeof window === 'undefined') return false;
  return /^ais-(?:dev|pre)-/i.test(window.location.hostname || '');
}

export function isPreviewBlockError(message: string | null | undefined): boolean {
  if (!message) return false;
  return /accept essential cookies|preview window is blocking|redirected to a login or security check|session needs a quick refresh/i.test(
    message
  );
}

const COOKIE_ACCESS_EVENT = 'terra-daily:cookie-access-needed';
const COOKIE_PROMPT_SESSION_KEY = 'terra_daily_cookie_prompt_session_v1';

let sessionPromptResolved = false;
let sessionAccessGranted = false;

export function getCookiePromptSessionState(): 'accepted' | 'dismissed' | null {
  if (sessionAccessGranted) return 'accepted';
  if (sessionPromptResolved) return 'dismissed';
  if (typeof window === 'undefined') return null;
  try {
    const val = sessionStorage.getItem(COOKIE_PROMPT_SESSION_KEY);
    if (val === 'accepted') {
      sessionAccessGranted = true;
      sessionPromptResolved = true;
      return 'accepted';
    }
    if (val === 'dismissed') {
      sessionPromptResolved = true;
      return 'dismissed';
    }
  } catch {
    // Ignore storage restrictions inside strict iframes
  }
  return null;
}

export function markCookiePromptSessionState(state: 'accepted' | 'dismissed'): void {
  sessionPromptResolved = true;
  if (state === 'accepted') {
    sessionAccessGranted = true;
  }
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(COOKIE_PROMPT_SESSION_KEY, state);
  } catch {
    // Ignore storage restrictions inside strict iframes
  }
}

export function notifyCookieAccessNeeded(): void {
  if (typeof window === 'undefined' || !isRunningInIframe()) return;
  if (getCookiePromptSessionState() !== null) return;
  try {
    window.dispatchEvent(new CustomEvent(COOKIE_ACCESS_EVENT));
  } catch {
    // Ignore event dispatch errors on restricted environments
  }
}

export function subscribeCookieAccessNeeded(onNeeded: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => {
    if (getCookiePromptSessionState() === null) {
      onNeeded();
    }
  };
  window.addEventListener(COOKIE_ACCESS_EVENT, handler);
  return () => {
    window.removeEventListener(COOKIE_ACCESS_EVENT, handler);
  };
}

type StorageAccessDocument = Document & {
  hasStorageAccess?: () => Promise<boolean>;
  requestStorageAccess?: () => Promise<void>;
};

let storageAccessPromise: Promise<'granted' | 'denied' | 'unsupported' | 'not_iframe'> | null =
  null;

export function tryRequestIframeStorageAccess(
  directUserGesture = false
): Promise<'granted' | 'denied' | 'unsupported' | 'not_iframe'> {
  if (!isRunningInIframe() || typeof document === 'undefined') {
    return Promise.resolve('not_iframe');
  }
  if (!directUserGesture && sessionAccessGranted) {
    return Promise.resolve('granted');
  }
  const doc = document as StorageAccessDocument;
  if (typeof doc.requestStorageAccess !== 'function') {
    return Promise.resolve('unsupported');
  }
  if (!directUserGesture && storageAccessPromise) {
    return storageAccessPromise;
  }

  // Call requestStorageAccess synchronously inside an explicit user click gesture
  // so Safari/WebKit and Chromium preserve transient user activation.
  if (directUserGesture) {
    let requestPromise: Promise<void>;
    try {
      requestPromise = doc.requestStorageAccess();
    } catch {
      return Promise.resolve('denied');
    }
    return requestPromise
      .then(() => {
        sessionAccessGranted = true;
        return 'granted' as const;
      })
      .catch(() => 'denied' as const);
  }

  storageAccessPromise = (async () => {
    try {
      if (typeof doc.hasStorageAccess === 'function') {
        const alreadyHasAccess = await doc.hasStorageAccess().catch(() => false);
        if (alreadyHasAccess) {
          sessionAccessGranted = true;
          return 'granted' as const;
        }
      }
      await doc.requestStorageAccess();
      sessionAccessGranted = true;
      return 'granted' as const;
    } catch {
      return 'denied' as const;
    } finally {
      window.setTimeout(() => {
        storageAccessPromise = null;
      }, 4000);
    }
  })();
  return storageAccessPromise;
}

export async function tryRefreshAistudioPreviewSession(): Promise<boolean> {
  if (!isAistudioPreviewHost() || typeof window === 'undefined') {
    return false;
  }
  const controller = new AbortController();
  const timerId = window.setTimeout(() => controller.abort(), 4500);
  try {
    const res = await fetch(apiUrl('/api/health'), {
      method: 'GET',
      credentials: 'include',
      redirect: 'follow',
      cache: 'no-store',
      signal: controller.signal,
    });
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    return res.ok && contentType.includes('application/json');
  } catch {
    return false;
  } finally {
    window.clearTimeout(timerId);
  }
}

export async function checkApiHealthWithCookies(): Promise<boolean> {
  if (typeof window === 'undefined') return true;
  const controller = new AbortController();
  const timerId = window.setTimeout(() => controller.abort(), 4500);
  try {
    const res = await fetch(apiUrl('/api/health'), {
      method: 'GET',
      credentials: 'include',
      redirect: 'manual',
      cache: 'no-store',
      signal: controller.signal,
    });
    if (res.type === 'opaqueredirect' || (res.status >= 300 && res.status < 400)) {
      return false;
    }
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    return res.ok && contentType.includes('application/json');
  } catch {
    return false;
  } finally {
    window.clearTimeout(timerId);
  }
}

export async function needsCookieAccessPrompt(): Promise<boolean> {
  if (!isRunningInIframe() || typeof document === 'undefined') {
    return false;
  }
  const doc = document as StorageAccessDocument;
  if (typeof doc.hasStorageAccess === 'function') {
    const hasAccess = await doc.hasStorageAccess().catch(() => true);
    if (!hasAccess) {
      return true;
    }
  }
  if (isAistudioPreviewHost()) {
    const healthy = await checkApiHealthWithCookies();
    return !healthy;
  }
  return false;
}
