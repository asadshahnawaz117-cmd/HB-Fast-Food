import { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

type Listener = () => void;

let globalDeferredPrompt: BeforeInstallPromptEvent | null = null;
let globalInstalled = false;
let initialized = false;
const listeners = new Set<Listener>();

function notify() {
  listeners.forEach((fn) => fn());
}

function checkIsInstalled(): boolean {
  if (typeof window === 'undefined') return false;
  const standaloneMedia =
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: window-controls-overlay)').matches;
  const iosStandalone = (window.navigator as unknown as { standalone?: boolean }).standalone === true;
  return standaloneMedia || iosStandalone;
}

/**
 * Call once at app boot (before React renders) so Chromium's early
 * `beforeinstallprompt` event is never missed.
 */
export function initPWAInstallListener() {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;
  globalInstalled = checkIsInstalled();

  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault();
    globalDeferredPrompt = e as BeforeInstallPromptEvent;
    notify();
  });

  window.addEventListener('appinstalled', () => {
    globalDeferredPrompt = null;
    // Only mark installed if we are actually inside the standalone window;
    // keep Install accessible in regular browser tabs so user can re-trigger anytime.
    globalInstalled = checkIsInstalled();
    notify();
  });

  // React to switching display modes
  const mq = window.matchMedia('(display-mode: standalone)');
  if ('addEventListener' in mq) {
    mq.addEventListener('change', (ev) => {
      globalInstalled = ev.matches || checkIsInstalled();
      if (globalInstalled) {
        globalDeferredPrompt = null;
      }
      notify();
    });
  }
}

export function getStandaloneInstallUrl(): string {
  if (typeof window === 'undefined') return '/?install=1';
  return `${window.location.origin}/?install=1`;
}

export function usePWAInstall() {
  const [, setTick] = useState(0);

  useEffect(() => {
    initPWAInstallListener();
    const bump = () => setTick((t) => t + 1);
    listeners.add(bump);
    // Sync immediately in case status changed before effect subscribed
    const currentInstalled = checkIsInstalled();
    if (currentInstalled !== globalInstalled) {
      globalInstalled = currentInstalled;
      bump();
    }
    return () => {
      listeners.delete(bump);
    };
  }, []);

  const ua = typeof window !== 'undefined' ? window.navigator.userAgent.toLowerCase() : '';
  const isIOS = /iphone|ipad|ipod/.test(ua);
  const isAndroid = /android/.test(ua);
  const isInIframe =
    typeof window !== 'undefined'
      ? (() => {
          try {
            return window.self !== window.top;
          } catch {
            return true;
          }
        })()
      : false;

  const wantsInstall =
    typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('install') === '1'
      : false;

  const install = async (): Promise<'accepted' | 'dismissed' | 'unavailable'> => {
    const promptEvent = globalDeferredPrompt;
    if (!promptEvent) return 'unavailable';
    try {
      await promptEvent.prompt();
      const { outcome } = await promptEvent.userChoice;
      globalDeferredPrompt = null;
      if (outcome === 'accepted') {
        globalInstalled = checkIsInstalled();
      }
      notify();
      return outcome;
    } catch {
      globalDeferredPrompt = null;
      notify();
      return 'unavailable';
    }
  };

  return {
    isInstallable: Boolean(globalDeferredPrompt),
    isInstalled: globalInstalled,
    isIOS,
    isAndroid,
    isInIframe,
    wantsInstall,
    installUrl: getStandaloneInstallUrl(),
    install,
  };
}
