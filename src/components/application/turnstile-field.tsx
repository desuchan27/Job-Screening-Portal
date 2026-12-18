"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import { clientEnv } from "@/env.client";

type TurnstileApi = {
  render: (container: HTMLElement, options: Record<string, unknown>) => string;
  reset: (widgetId: string) => void;
  remove: (widgetId: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

interface TurnstileFieldProps {
  onToken: (token: string | null) => void;
  resetKey: number;
}

const SITE_KEY = clientEnv.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

// Managed mode: usually invisible, shows a check only when Cloudflare is unsure about the visitor.
export function TurnstileField({ onToken, resetKey }: TurnstileFieldProps) {
  const container = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const [scriptReady, setScriptReady] = useState(false);

  useEffect(() => {
    if (!SITE_KEY || !scriptReady || !container.current || !window.turnstile) return;
    const turnstile = window.turnstile;
    widgetId.current = turnstile.render(container.current, {
      sitekey: SITE_KEY,
      callback: (token: string) => onToken(token),
      "expired-callback": () => onToken(null),
      "error-callback": () => onToken(null),
    });
    return () => {
      if (widgetId.current) turnstile.remove(widgetId.current);
      widgetId.current = null;
    };
  }, [scriptReady, onToken]);

  useEffect(() => {
    if (resetKey > 0 && widgetId.current) window.turnstile?.reset(widgetId.current);
  }, [resetKey]);

  if (!SITE_KEY) return null;

  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onReady={() => setScriptReady(true)}
      />
      <div ref={container} className="mt-4" />
    </>
  );
}
