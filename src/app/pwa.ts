import { create } from 'zustand';

/** Estado de actualización del service worker (S05: nunca interrumpir una lección). */
interface PwaState {
  updateReady: boolean;
  inLesson: boolean;
  offline: boolean;
  apply: (() => Promise<void>) | null;
  setInLesson: (v: boolean) => void;
}

export const usePwa = create<PwaState>((set) => ({
  updateReady: false,
  inLesson: false,
  offline: typeof navigator !== 'undefined' ? !navigator.onLine : false,
  apply: null,
  setInLesson: (inLesson) => set({ inLesson }),
}));

export async function registerServiceWorker(): Promise<void> {
  if (!('serviceWorker' in navigator) || import.meta.env.DEV) return;
  const { Workbox } = await import('workbox-window');
  const wb = new Workbox(`${import.meta.env.BASE_URL}sw.js`, { scope: import.meta.env.BASE_URL });
  wb.addEventListener('waiting', () => {
    usePwa.setState({
      updateReady: true,
      apply: async () => {
        wb.addEventListener('controlling', () => window.location.reload());
        wb.messageSkipWaiting();
      },
    });
  });
  await wb.register();
}

export function watchConnectivity(): void {
  window.addEventListener('online', () => usePwa.setState({ offline: false }));
  window.addEventListener('offline', () => usePwa.setState({ offline: true }));
}

/** Evento de instalación (Chromium). iOS usa instrucciones manuales (S05). */
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}
export const useInstall = create<{ event: BeforeInstallPromptEvent | null; installed: boolean }>(() => ({
  event: null,
  installed: typeof window !== 'undefined' && window.matchMedia?.('(display-mode: standalone)').matches,
}));
export function watchInstall(): void {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    useInstall.setState({ event: e as BeforeInstallPromptEvent });
  });
  window.addEventListener('appinstalled', () => useInstall.setState({ installed: true, event: null }));
}
