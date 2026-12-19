import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Cookie, Loader2, ShieldCheck, X } from 'lucide-react';
import {
  checkApiHealthWithCookies,
  getCookiePromptSessionState,
  isAistudioPreviewHost,
  markCookiePromptSessionState,
  needsCookieAccessPrompt,
  tryRefreshAistudioPreviewSession,
  tryRequestIframeStorageAccess,
} from '../lib/previewConnectivity';

type PromptState = 'prompt' | 'connecting' | 'connected' | 'blocked';

export function CookieAccessPrompt() {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<PromptState>('prompt');
  const closeTimerRef = useRef<number | null>(null);
  const shownOnceRef = useRef(false);

  // Check immediately on app launch (and only once per session).
  // Once accepted or dismissed, it will never pop up again during this session.
  useEffect(() => {
    let cancelled = false;
    if (shownOnceRef.current || getCookiePromptSessionState() !== null) {
      return;
    }

    void needsCookieAccessPrompt().then((needed) => {
      if (
        cancelled ||
        !needed ||
        shownOnceRef.current ||
        getCookiePromptSessionState() !== null
      ) {
        return;
      }
      shownOnceRef.current = true;
      setStatus('prompt');
      setOpen(true);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  const handleDismiss = () => {
    markCookiePromptSessionState('dismissed');
    setOpen(false);
  };

  const handleAcceptCookies = () => {
    // Call requestStorageAccess synchronously inside this tap handler
    // so Safari, Chrome, and Firefox grant access using the fresh user gesture.
    const accessPromise = tryRequestIframeStorageAccess(true);
    setStatus('connecting');

    void (async () => {
      const accessResult = await accessPromise;
      let connected = false;
      if (isAistudioPreviewHost()) {
        connected = await tryRefreshAistudioPreviewSession();
      }
      if (!connected) {
        connected = await checkApiHealthWithCookies();
      }

      if (connected || accessResult === 'granted') {
        markCookiePromptSessionState('accepted');
        setStatus('connected');
        closeTimerRef.current = window.setTimeout(() => {
          setOpen(false);
        }, 1100);
      } else {
        setStatus('blocked');
      }
    })();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="cookie-access-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center p-4 bg-[#07140D]/60 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="terra-cookie-title"
          aria-describedby="terra-cookie-desc"
        >
          <motion.div
            key="cookie-access-card"
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-md rounded-3xl border border-amber-400/35 dark:border-amber-400/25 bg-[#FAF8F3] dark:bg-[#0E2318] text-slate-900 dark:text-slate-100 shadow-2xl shadow-[#05150B]/40 overflow-hidden"
          >
            <div
              className="h-1.5 w-full bg-gradient-to-r from-emerald-700 via-amber-400 to-emerald-600"
              aria-hidden="true"
            />

            <div className="p-6">
              {status !== 'connecting' && status !== 'connected' && (
                <button
                  type="button"
                  onClick={handleDismiss}
                  aria-label="Close cookie permission prompt"
                  className="absolute top-4 right-4 p-1.5 rounded-full text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-200/70 dark:hover:bg-slate-800/70 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              )}

              <div className="flex items-start gap-4">
                <div
                  className={`w-12 h-12 shrink-0 rounded-2xl flex items-center justify-center border ${
                    status === 'connected'
                      ? 'bg-emerald-100 dark:bg-emerald-900/70 border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300'
                      : 'bg-emerald-50 dark:bg-emerald-900/50 border-amber-300/60 dark:border-amber-400/30 text-emerald-700 dark:text-amber-300'
                  }`}
                >
                  {status === 'connected' ? (
                    <CheckCircle2 className="w-6 h-6" />
                  ) : (
                    <Cookie className="w-6 h-6" />
                  )}
                </div>

                <div className="min-w-0 pr-5">
                  <h2
                    id="terra-cookie-title"
                    className="font-botanical text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-50"
                  >
                    {status === 'connected'
                      ? 'You’re Connected'
                      : status === 'blocked'
                      ? 'Cookies Still Blocked'
                      : 'Allow Cookies to Connect'}
                  </h2>
                  <p
                    id="terra-cookie-desc"
                    className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300"
                  >
                    {status === 'connected'
                      ? 'Cookie access is enabled for this session. Sage, Lamy, and maps are ready.'
                      : status === 'blocked'
                      ? 'Your browser or an ad blocker kept session cookies blocked for this window. Enable cookies for this site, then tap Try Again.'
                      : 'Accept once to keep Sage AI, Lamy guidance, and maps connected smoothly for your entire session.'}
                  </p>
                </div>
              </div>

              {status !== 'connected' && (
                <div className="mt-4 flex items-center gap-2 rounded-2xl bg-emerald-50/90 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800/60 px-3.5 py-2.5 text-xs text-emerald-900 dark:text-emerald-200">
                  <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-700 dark:text-amber-300" />
                  <span>One-time session cookie only — never used for ads or tracking.</span>
                </div>
              )}

              {status !== 'connected' && (
                <div className="mt-5 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={handleDismiss}
                    disabled={status === 'connecting'}
                    className="min-h-[42px] px-4 py-2 rounded-2xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800/80 disabled:opacity-50 transition-colors"
                  >
                    Not Now
                  </button>
                  <button
                    type="button"
                    onClick={handleAcceptCookies}
                    disabled={status === 'connecting'}
                    className="min-h-[42px] px-5 py-2 rounded-2xl text-sm font-semibold bg-emerald-700 hover:bg-emerald-600 active:bg-emerald-800 text-white shadow-sm disabled:opacity-70 inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    {status === 'connecting' ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Connecting…</span>
                      </>
                    ) : (
                      <span>
                        {status === 'blocked' ? 'Try Again' : 'Accept Cookies & Connect'}
                      </span>
                    )}
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
