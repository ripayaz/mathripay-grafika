import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { auth } from '../firebase';
import { useAuth } from '../lib/auth';

const SESSION_KEY = 'mathripay_visitor_sid';

export function getVisitorSessionId(): string {
  try {
    let sid = localStorage.getItem(SESSION_KEY);
    if (!sid) {
      sid = `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
      localStorage.setItem(SESSION_KEY, sid);
    }
    return sid;
  } catch {
    return `v_${Date.now().toString(36)}`;
  }
}

export default function VisitorTracker() {
  const { pathname, search } = useLocation();
  const { user } = useAuth();
  const lastLoggedRef = useRef<string>('');

  useEffect(() => {
    const fullPath = `${pathname}${search}`;
    const signature = `${fullPath}::${user?.id || 'anon'}::${user?.role || ''}`;
    if (lastLoggedRef.current === signature) return;
    lastLoggedRef.current = signature;

    const sessionId = getVisitorSessionId();
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    const screen = `${window.screen.width}×${window.screen.height}`;
    const referrer = document.referrer || 'Langsung';
    const language = navigator.language || 'id';
    const maxTouchPoints = navigator.maxTouchPoints || 0;

    let cancelled = false;
    (async () => {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      try {
        if (auth.currentUser) {
          headers['x-firebase-token'] = await auth.currentUser.getIdToken();
        }
      } catch {
        // ignore token fetch errors
      }
      if (cancelled) return;
      await fetch('/api/visits/track', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          sessionId,
          path: pathname,
          referrer,
          timezone,
          screen,
          language,
          maxTouchPoints,
          userId: user?.id || '',
          userName: user?.name || '',
          userEmail: user?.email || '',
          userRole: user?.role || '',
        }),
      });
    })().catch(() => {
      // silent telemetry failure should never interrupt learning experience
    });

    return () => {
      cancelled = true;
    };
  }, [pathname, search, user?.id, user?.name, user?.email, user?.role]);

  return null;
}
