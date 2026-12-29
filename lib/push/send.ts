import webPush from "web-push";
import { getPushSubscriptions, removePushSubscription } from "@/lib/push/store";
import {preferenceAllows} from "@/lib/push/job-state";
import { validPushSubscription, safeNotificationPath } from "@/lib/push/validation";
import type { PushPayload, StoredPushSubscription } from "@/lib/push/types";

const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
const privateKey = process.env.VAPID_PRIVATE_KEY;
const subject = process.env.VAPID_SUBJECT || "mailto:info@delmarjiujitsuclub.com";

export const hasPushKeys = Boolean(publicKey && privateKey);

if (hasPushKeys) {
  webPush.setVapidDetails(subject, publicKey as string, privateKey as string);
}

function toWebPushSubscription(subscription: StoredPushSubscription): webPush.PushSubscription {
  return {
    endpoint: subscription.endpoint,
    expirationTime: subscription.expirationTime,
    keys: subscription.keys
  };
}

export type PushResult = "accepted" | "retry" | "terminal" | "skipped";

export async function sendPushToOne(subscription: StoredPushSubscription, payload: PushPayload): Promise<PushResult> {
  if (!hasPushKeys) return "retry";
  if (!validPushSubscription(subscription)) return "terminal";
  if(!preferenceAllows(subscription.preferences,payload.category))return "skipped";
  try {
    await webPush.sendNotification(toWebPushSubscription(subscription), JSON.stringify({
      title: payload.title, body: payload.body,
      url: safeNotificationPath(payload.url), tag: payload.tag || "dmjjc-update"
    }), { timeout: 4000 });
    return "accepted";
  } catch (error) {
    const status = typeof error === "object" && error && "statusCode" in error ? Number(error.statusCode) : 0;
    if (status === 404 || status === 410) {
      await removePushSubscription(subscription.endpoint).catch(() => undefined);
      return "terminal";
    }
    return status === 400 || status === 413 ? "terminal" : "retry";
  }
}

export async function sendPushToAll(payload: PushPayload) {
  if (!hasPushKeys) return {sent:0,failed:0,skipped:true,reason:"Push VAPID keys are not configured."};
  const subscriptions = await getPushSubscriptions();
  let sent=0, failed=0;
  for(let start=0;start<subscriptions.length;start+=20) {
    const results=await Promise.all(subscriptions.slice(start,start+20).map(sub=>sendPushToOne(sub,payload)));
    sent+=results.filter(result=>result==="accepted").length;
    failed+=results.filter(result=>result==="retry"||result==="terminal").length;
  }
  return {sent,failed,skipped:false};
}
