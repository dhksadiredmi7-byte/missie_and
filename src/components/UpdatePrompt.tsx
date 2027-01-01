import React, { useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';

type AvailableUpdate = {
  build: number;
  version: string;
  downloadUrl: string;
};

const RELEASE_URL =
  'https://api.github.com/repos/dhksadiredmi7-byte/missie_and/releases/tags/latest';
const CHECK_INTERVAL_MS = 6 * 60 * 60 * 1000;
const LAST_NOTIFIED_KEY = 'amishghar_last_update_notification_v1';

async function notifyAndroid(update: AvailableUpdate) {
  if (!Capacitor.isNativePlatform() || Capacitor.getPlatform() !== 'android') return;

  try {
    let permission = await LocalNotifications.checkPermissions();
    if (permission.display !== 'granted') {
      permission = await LocalNotifications.requestPermissions();
    }
    if (permission.display !== 'granted') return;

    await LocalNotifications.createChannel({
      id: 'amishghar_updates',
      name: 'AmishGhar app updates',
      description: 'Notifications when a new AmishGhar version is available',
      importance: 4,
      visibility: 1,
    });

    const lastNotified = Number(localStorage.getItem(LAST_NOTIFIED_KEY) || 0);
    if (update.build <= lastNotified) return;

    await LocalNotifications.schedule({
      notifications: [{
        id: update.build,
        title: 'AmishGhar update available',
        body: `${update.version} is ready. Open AmishGhar to download the update.`,
        channelId: 'amishghar_updates',
        schedule: { at: new Date(Date.now() + 1000), allowWhileIdle: true },
        extra: { downloadUrl: update.downloadUrl, build: update.build },
      }],
    });
    localStorage.setItem(LAST_NOTIFIED_KEY, String(update.build));
  } catch {
    // The in-app update prompt remains available if OS notifications are unavailable.
  }
}

export const UpdatePrompt: React.FC = () => {
  const [update, setUpdate] = useState<AvailableUpdate | null>(null);
  const [dismissedBuild, setDismissedBuild] = useState<number | null>(null);

  useEffect(() => {
    let active = true;

    const checkForUpdate = async () => {
      try {
        const response = await fetch(RELEASE_URL, {
          cache: 'no-store',
          headers: { Accept: 'application/vnd.github+json' },
        });
        if (!response.ok) return;

        const release = await response.json();
        const match = String(release.body ?? '').match(/Build:\s*(\d+)/i);
        const latestBuild = match ? Number(match[1]) : 0;
        const currentBuild = Number(import.meta.env.VITE_BUILD_NUMBER ?? 0);
        const apk = Array.isArray(release.assets)
          ? release.assets.find((asset: { name?: string }) => asset.name === 'AmishGhar.apk')
          : null;

        if (!active || !latestBuild || latestBuild <= currentBuild || !apk?.browser_download_url) {
          return;
        }

        const available: AvailableUpdate = {
          build: latestBuild,
          version: String(release.name || `Build ${latestBuild}`),
          downloadUrl: apk.browser_download_url,
        };
        setUpdate(available);
        await notifyAndroid(available);
      } catch {
        // Update checks are optional; keep the app usable when offline.
      }
    };

    void checkForUpdate();
    const timer = window.setInterval(checkForUpdate, CHECK_INTERVAL_MS);

    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  if (!update || dismissedBuild === update.build) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-5 backdrop-blur-sm">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="amishghar-update-title"
        className="w-full max-w-sm rounded-[28px] border border-mg bg-mg-surface p-6 text-center shadow-2xl"
      >
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-mg-surface-alt text-2xl">
          ✨
        </div>
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-mg-accent">
          AmishGhar update
        </p>
        <h2 id="amishghar-update-title" className="mt-2 text-2xl font-bold text-mg-primary">
          Update available!
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-mg-secondary">
          A newer version of AmishGhar is ready. Download the latest version to get the newest changes.
        </p>
        <p className="mt-3 text-xs font-semibold text-mg-accent">{update.version}</p>
        <a
          href={update.downloadUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-6 flex min-h-12 w-full items-center justify-center rounded-full bg-mg-primary px-5 text-sm font-bold text-mg-on-primary"
        >
          Download update
        </a>
        <button
          type="button"
          onClick={() => setDismissedBuild(update.build)}
          className="mt-3 min-h-11 w-full rounded-full px-5 text-sm font-semibold text-mg-secondary"
        >
          Later
        </button>
        <p className="mt-2 text-[11px] leading-relaxed text-mg-secondary">
          After downloading, open the APK and confirm installation.
        </p>
      </section>
    </div>
  );
};
