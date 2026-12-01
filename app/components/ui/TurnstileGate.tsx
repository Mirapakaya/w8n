import React, { useEffect, useRef, useState } from 'react';
import { ShieldCheck } from 'lucide-react';

interface TurnstileGateProps {
  enabled: boolean;
  siteKey: string;
  active: boolean;
  onToken: (token: string) => void;
}

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          theme?: 'dark' | 'light';
          callback?: (token: string) => void;
          'expired-callback'?: () => void;
        }
      ) => string;
      remove?: (widgetId: string) => void;
    };
  }
}

const TURNSTILE_SCRIPT_ID = 'w8n-turnstile-lazy-script';

export const TurnstileGate: React.FC<TurnstileGateProps> = ({
  enabled,
  siteKey,
  active,
  onToken,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<string | null>(null);
  const [scriptLoaded, setScriptLoaded] = useState(false);

  useEffect(() => {
    // Non-Negotiable #2: Make ZERO third-party requests unless Turnstile is enabled
    // AND the user is performing a create action.
    if (!enabled || !siteKey || !active) {
      return;
    }

    const existing = document.getElementById(
      TURNSTILE_SCRIPT_ID
    ) as HTMLScriptElement | null;
    if (existing) {
      if (window.turnstile) {
        setScriptLoaded(true);
      } else {
        existing.addEventListener('load', () => setScriptLoaded(true), {
          once: true,
        });
      }
      return;
    }

    const script = document.createElement('script');
    script.id = TURNSTILE_SCRIPT_ID;
    script.src =
      'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    script.defer = true;
    script.onload = () => setScriptLoaded(true);
    document.head.appendChild(script);
  }, [enabled, siteKey, active]);

  useEffect(() => {
    if (
      !enabled ||
      !siteKey ||
      !active ||
      !scriptLoaded ||
      !containerRef.current ||
      !window.turnstile
    ) {
      return;
    }

    if (widgetIdRef.current) return;

    widgetIdRef.current = window.turnstile.render(containerRef.current, {
      sitekey: siteKey,
      theme: 'dark',
      callback: (token: string) => onToken(token),
      'expired-callback': () => onToken(''),
    });

    return () => {
      if (widgetIdRef.current && window.turnstile?.remove) {
        window.turnstile.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }
    };
  }, [enabled, siteKey, active, scriptLoaded, onToken]);

  if (!enabled || !siteKey || !active) {
    return null;
  }

  return (
    <div
      className="p-3 rounded-lg bg-w8n-canvas border border-w8n-border flex flex-col gap-2"
      data-testid="turnstile-gate"
    >
      <div className="flex items-center justify-between text-[11px] font-mono text-w8n-muted">
        <span className="flex items-center gap-1.5">
          <ShieldCheck size={13} className="text-[#6EE7B7]" />
          Anti-abuse challenge (Cloudflare Turnstile · lazy-loaded)
        </span>
        <span>No IP forwarded</span>
      </div>
      <div ref={containerRef} className="min-h-[65px]" />
    </div>
  );
};
