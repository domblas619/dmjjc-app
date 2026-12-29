import type { StoredPushSubscription, AlertPreferences } from "./types";

const knownPushHosts = [
  "fcm.googleapis.com", "android.googleapis.com", "web.push.apple.com", "push.apple.com",
  "push.services.mozilla.com", "notify.windows.com"
];

export function validPushEndpoint(value: unknown): value is string {
  if (typeof value !== "string" || value.length > 2048) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password && !url.port &&
      knownPushHosts.some(host => url.hostname === host || url.hostname.endsWith("." + host));
  } catch { return false; }
}
function validKey(value: unknown, bytes: number) {
  return typeof value === "string" && /^[A-Za-z0-9_-]+={0,2}$/.test(value) && Buffer.from(value, "base64url").length === bytes;
}
export function validPushSubscription(value: unknown): value is StoredPushSubscription {
  if (!value || typeof value !== "object") return false;
  const sub = value as StoredPushSubscription;
  return validPushEndpoint(sub.endpoint) && validKey(sub.keys?.p256dh, 65) && validKey(sub.keys?.auth, 16) &&
    (sub.expirationTime == null || (typeof sub.expirationTime === "number" && Number.isFinite(sub.expirationTime)));
}
export function safeNotificationPath(value: unknown): string {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return "/";
  try {
    const base = "https://app.delmarjiujitsuclub.com";
    const url = new URL(value, base);
    return url.origin === base ? url.pathname + url.search + url.hash : "/";
  } catch { return "/"; }
}


export function validAlertPreferences(value:unknown):value is AlertPreferences {
 if(!value||typeof value!=="object")return false;
 const p=value as AlertPreferences;
 return typeof p.urgent==="boolean"&&typeof p.general==="boolean"&&(p.urgent||p.general);
}
