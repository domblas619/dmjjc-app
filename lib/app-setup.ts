export type InstallPlatform = "ios" | "android" | "desktop";
export type InstallDevice = { platform: InstallPlatform; embedded: boolean };
export const SETUP_DISMISSED_KEY = "dmjjc-setup-dismissed-v1";
export const OPEN_ALERTS_EVENT = "dmjjc-open-alerts";

export function detectInstallDevice(userAgent: string, maxTouchPoints = 0): InstallDevice {
  const platform = /iPhone|iPad|iPod/i.test(userAgent) || (/Macintosh/i.test(userAgent) && maxTouchPoints > 1) ? "ios" : /Android/i.test(userAgent) ? "android" : "desktop";
  const embedded = /Instagram|FBAN|FBAV|FB_IAB|TikTok|BytedanceWebview|; wv\)/i.test(userAgent);
  return { platform, embedded };
}
export function showSetupCard(dismissed: boolean, standalone: boolean, hasSavedProgram: boolean) {
  return !dismissed && (!standalone || !hasSavedProgram);
}
